<?php

namespace App\Http\Controllers;

use App\Services\TemplateStorageService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\View\View;

/**
 * Controller untuk halaman admin (/admin):
 * login password sederhana dan CRUD template undangan berbasis JSON.
 */
class AdminTemplateController
{
    public function __construct(
        private readonly TemplateStorageService $storage
    ) {}

    /**
     * Menampilkan form login admin.
     */
    public function showLogin(Request $request): View|RedirectResponse
    {
        if ($request->session()->get('admin_authenticated') === true) {
            return redirect()->route('admin.templates.index');
        }

        return view('admin.login', [
            'passwordConfigured' => (string) config('invitation.admin_password', '') !== '',
        ]);
    }

    /**
     * Memproses login admin berdasarkan ADMIN_PASSWORD di .env.
     */
    public function login(Request $request): RedirectResponse
    {
        $configuredPassword = (string) config('invitation.admin_password', '');

        if ($configuredPassword === '') {
            return back()->with('error', 'ADMIN_PASSWORD belum diatur di file .env.');
        }

        $validated = $request->validate([
            'password' => ['required', 'string'],
        ], [
            'password.required' => 'Password admin wajib diisi.',
        ]);

        // Gunakan hash_equals untuk mencegah timing attack
        if (! hash_equals($configuredPassword, $validated['password'])) {
            return back()->withErrors([
                'password' => 'Password admin tidak sesuai.',
            ]);
        }

        $request->session()->regenerate();
        $request->session()->put('admin_authenticated', true);

        return redirect()
            ->route('admin.templates.index')
            ->with('success', 'Berhasil masuk ke panel admin.');
    }

    /**
     * Keluar dari sesi admin.
     */
    public function logout(Request $request): RedirectResponse
    {
        $request->session()->forget('admin_authenticated');
        $request->session()->regenerateToken();

        return redirect()
            ->route('admin.login')
            ->with('success', 'Anda telah keluar dari panel admin.');
    }

    /**
     * Menampilkan daftar seluruh template undangan.
     */
    public function index(): View
    {
        return view('admin.index', [
            'templates' => $this->storage->all(),
        ]);
    }

    /**
     * Menampilkan form pembuatan template baru.
     */
    public function create(): View
    {
        return view('admin.create', [
            'template' => [
                'slug' => '',
                'title' => '',
                'event_date' => '',
                'event_time' => '10:00',
                'event_end_time' => '13:00',
                'location' => '',
                'address' => '',
                'maps_url' => '',
                'cover_image' => '/assets/images/couple-cover.jpg',
                'opening_message' => 'Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk berkenan hadir dan memberikan doa restu pada hari bahagia kami.',
            ],
            'localCoverPresets' => $this->localCoverPresets(),
        ]);
    }

    /**
     * Menyimpan template baru ke storage/app/templates/{slug}.json.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $this->validateTemplate($request);
        $slug = strtolower($data['slug']);

        if ($this->storage->exists($slug)) {
            return back()
                ->withInput()
                ->withErrors(['slug' => 'Slug sudah digunakan oleh template lain. Pilih slug yang berbeda.']);
        }

        $this->storage->save($slug, $data);

        return redirect()
            ->route('admin.templates.index')
            ->with('success', "Template \"{$data['title']}\" berhasil dibuat.");
    }

    /**
     * Menampilkan form edit template berdasarkan slug.
     */
    public function edit(string $slug): View|Response
    {
        $template = $this->storage->find($slug);

        if ($template === null) {
            return response()->view('404', [
                'message' => 'Template yang ingin diedit tidak ditemukan.',
            ], 404);
        }

        return view('admin.edit', [
            'template' => $template,
            'localCoverPresets' => $this->localCoverPresets(),
        ]);
    }

    /**
     * Memperbarui data template (mendukung perubahan slug secara aman).
     */
    public function update(Request $request, string $slug): RedirectResponse|Response
    {
        $existing = $this->storage->find($slug);

        if ($existing === null) {
            return response()->view('404', [
                'message' => 'Template yang ingin diperbarui tidak ditemukan.',
            ], 404);
        }

        $data = $this->validateTemplate($request);
        $newSlug = strtolower($data['slug']);

        if ($newSlug !== $slug && $this->storage->exists($newSlug)) {
            return back()
                ->withInput()
                ->withErrors(['slug' => 'Slug baru sudah dipakai template lain.']);
        }

        // Pertahankan waktu pembuatan asli saat memperbarui atau mengganti slug
        $data['created_at'] = $existing['created_at'] ?? null;
        $this->storage->save($newSlug, $data);

        if ($newSlug !== $slug) {
            $this->storage->delete($slug);
        }

        return redirect()
            ->route('admin.templates.index')
            ->with('success', "Template \"{$data['title']}\" berhasil diperbarui.");
    }

    /**
     * Menghapus file JSON template berdasarkan slug.
     */
    public function destroy(string $slug): RedirectResponse
    {
        $existing = $this->storage->find($slug);

        if ($existing === null) {
            return redirect()
                ->route('admin.templates.index')
                ->with('error', 'Template tidak ditemukan atau sudah dihapus.');
        }

        $this->storage->delete($slug);

        return redirect()
            ->route('admin.templates.index')
            ->with('success', "Template \"{$existing['title']}\" berhasil dihapus.");
    }

    /**
     * Validasi seluruh input form template undangan.
     *
     * @return array<string, mixed>
     */
    private function validateTemplate(Request $request): array
    {
        $request->merge([
            'slug' => strtolower(trim((string) $request->input('slug', ''))),
        ]);

        return $request->validate([
            'slug' => [
                'required',
                'string',
                'max:80',
                'regex:'.TemplateStorageService::SLUG_PATTERN,
            ],
            'title' => ['required', 'string', 'max:150'],
            'event_date' => ['required', 'date_format:Y-m-d'],
            'event_time' => ['required', 'date_format:H:i'],
            'event_end_time' => ['nullable', 'date_format:H:i'],
            'location' => ['required', 'string', 'max:180'],
            'address' => ['required', 'string', 'max:500'],
            'maps_url' => [
                'required',
                'string',
                'max:500',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    $url = trim((string) $value);
                    $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
                    if (! filter_var($url, FILTER_VALIDATE_URL) || ! in_array($scheme, ['http', 'https'], true)) {
                        $fail('Link Google Maps harus berupa URL http:// atau https:// yang valid.');
                    }
                },
            ],
            'cover_image' => [
                'nullable',
                'string',
                'max:500',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    $src = trim((string) $value);
                    if ($src === '') {
                        return;
                    }

                    // Izinkan path aset lokal /assets/... tanpa path traversal
                    if (str_starts_with($src, '/assets/') && ! str_contains($src, '..')) {
                        return;
                    }

                    $scheme = strtolower((string) parse_url($src, PHP_URL_SCHEME));
                    if (! filter_var($src, FILTER_VALIDATE_URL) || ! in_array($scheme, ['http', 'https'], true)) {
                        $fail('Foto cover harus berupa URL http(s):// yang valid atau path lokal /assets/...');
                    }
                },
            ],
            'opening_message' => ['required', 'string', 'max:1200'],
        ], [
            'slug.required' => 'Slug URL wajib diisi.',
            'slug.regex' => 'Slug hanya boleh berisi huruf, angka, dan tanda hubung (contoh: wahyu-riski).',
            'title.required' => 'Nama pengantin atau judul acara wajib diisi.',
            'event_date.required' => 'Tanggal acara wajib diisi.',
            'event_time.required' => 'Waktu mulai acara wajib diisi.',
            'location.required' => 'Nama lokasi/gedung wajib diisi.',
            'address.required' => 'Alamat lengkap wajib diisi.',
            'maps_url.required' => 'Link Google Maps wajib diisi.',
            'opening_message.required' => 'Pesan pembuka wajib diisi.',
        ]);
    }

    /**
     * Daftar preset foto lokal yang sudah tersedia di folder public/assets/images.
     *
     * @return array<int, array{label: string, path: string}>
     */
    private function localCoverPresets(): array
    {
        return [
            ['label' => 'Cover Outdoor (Default)', 'path' => '/assets/images/couple-cover.jpg'],
            ['label' => 'Pasangan Studio', 'path' => '/assets/images/couple-studio-avatar.jpg'],
            ['label' => 'Pasangan Outdoor Penuh', 'path' => '/assets/images/couple-outdoor.jpg'],
            ['label' => 'Pasangan Pose Studio', 'path' => '/assets/images/couple-pose.jpg'],
        ];
    }
}
