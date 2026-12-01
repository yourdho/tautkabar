<?php

namespace App\Services;

use Illuminate\Support\Carbon;
use InvalidArgumentException;
use RuntimeException;

/**
 * Service untuk membaca, menyimpan, dan menghapus template undangan
 * dalam format JSON di storage/app/templates/{slug}.json (tanpa database).
 */
class TemplateStorageService
{
    /**
     * Pola slug yang diizinkan: huruf kecil, angka, dan tanda hubung.
     */
    public const SLUG_PATTERN = '/^[a-z0-9]+(?:-[a-z0-9]+)*$/';

    private string $directory;

    public function __construct(?string $directory = null)
    {
        $this->directory = rtrim($directory ?? storage_path('app/templates'), DIRECTORY_SEPARATOR);
    }

    /**
     * Memastikan direktori penyimpanan template tersedia.
     */
    public function ensureDirectory(): void
    {
        if (! is_dir($this->directory) && ! mkdir($this->directory, 0755, true) && ! is_dir($this->directory)) {
            throw new RuntimeException("Gagal membuat direktori template: {$this->directory}");
        }
    }

    /**
     * Validasi slug agar hanya huruf kecil, angka, dan tanda hubung (mencegah path traversal).
     */
    public function isValidSlug(string $slug): bool
    {
        return $slug !== ''
            && strlen($slug) <= 80
            && preg_match(self::SLUG_PATTERN, $slug) === 1;
    }

    /**
     * Mengambil semua template yang tersimpan, diurutkan dari pembaruan terbaru.
     *
     * @return array<int, array<string, mixed>>
     */
    public function all(): array
    {
        $this->ensureDirectory();

        $files = glob($this->directory.DIRECTORY_SEPARATOR.'*.json') ?: [];
        $templates = [];

        foreach ($files as $file) {
            $slug = pathinfo($file, PATHINFO_FILENAME);

            if (! $this->isValidSlug($slug)) {
                continue;
            }

            $data = $this->readFile($file, $slug);
            if ($data !== null) {
                $templates[] = $data;
            }
        }

        usort($templates, static function (array $a, array $b): int {
            return strcmp((string) ($b['updated_at'] ?? ''), (string) ($a['updated_at'] ?? ''));
        });

        return $templates;
    }

    /**
     * Mencari satu template berdasarkan slug.
     *
     * @return array<string, mixed>|null
     */
    public function find(string $slug): ?array
    {
        if (! $this->isValidSlug($slug)) {
            return null;
        }

        $path = $this->pathFor($slug);

        if (! is_file($path)) {
            return null;
        }

        return $this->readFile($path, $slug);
    }

    /**
     * Mengecek apakah template dengan slug tertentu sudah ada.
     */
    public function exists(string $slug): bool
    {
        return $this->isValidSlug($slug) && is_file($this->pathFor($slug));
    }

    /**
     * Menyimpan template baru atau memperbarui template yang sudah ada.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public function save(string $slug, array $data): array
    {
        if (! $this->isValidSlug($slug)) {
            throw new InvalidArgumentException('Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.');
        }

        $this->ensureDirectory();

        $existing = $this->find($slug);
        $now = Carbon::now((string) config('invitation.timezone', 'Asia/Jakarta'))->toIso8601String();

        $payload = [
            'slug' => $slug,
            'title' => trim((string) ($data['title'] ?? '')),
            'event_date' => trim((string) ($data['event_date'] ?? '')),
            'event_time' => trim((string) ($data['event_time'] ?? '')),
            'event_end_time' => trim((string) ($data['event_end_time'] ?? '')),
            'location' => trim((string) ($data['location'] ?? '')),
            'address' => trim((string) ($data['address'] ?? '')),
            'maps_url' => trim((string) ($data['maps_url'] ?? '')),
            'cover_image' => trim((string) ($data['cover_image'] ?? '')),
            'opening_message' => trim((string) ($data['opening_message'] ?? '')),
            'created_at' => (string) ($data['created_at'] ?? $existing['created_at'] ?? $now),
            'updated_at' => $now,
        ];

        $json = json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($json === false) {
            throw new RuntimeException('Gagal mengonversi template ke format JSON.');
        }

        $path = $this->pathFor($slug);
        if (file_put_contents($path, $json.PHP_EOL, LOCK_EX) === false) {
            throw new RuntimeException("Gagal menulis file template: {$slug}.json");
        }

        return $payload;
    }

    /**
     * Menghapus file template berdasarkan slug.
     */
    public function delete(string $slug): bool
    {
        if (! $this->isValidSlug($slug)) {
            return false;
        }

        $path = $this->pathFor($slug);

        return is_file($path) ? unlink($path) : false;
    }

    /**
     * Menyusun path file JSON secara aman di dalam direktori template.
     */
    private function pathFor(string $slug): string
    {
        return $this->directory.DIRECTORY_SEPARATOR.$slug.'.json';
    }

    /**
     * Membaca dan menormalisasi isi file JSON template.
     *
     * @return array<string, mixed>|null
     */
    private function readFile(string $path, string $slug): ?array
    {
        $raw = @file_get_contents($path);
        if ($raw === false) {
            return null;
        }

        $decoded = json_decode($raw, true);
        if (! is_array($decoded)) {
            return null;
        }

        $decoded['slug'] = $slug;

        return array_merge([
            'slug' => $slug,
            'title' => '',
            'event_date' => '',
            'event_time' => '',
            'event_end_time' => '',
            'location' => '',
            'address' => '',
            'maps_url' => '',
            'cover_image' => '',
            'opening_message' => '',
            'created_at' => '',
            'updated_at' => '',
        ], $decoded);
    }
}
