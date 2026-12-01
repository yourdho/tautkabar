@if ($errors->any())
    <div class="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
        <p class="font-semibold mb-1">Periksa kembali isian formulir:</p>
        <ul class="list-disc pl-5 space-y-0.5 text-xs">
            @foreach ($errors->all() as $error)
                <li>{{ $error }}</li>
            @endforeach
        </ul>
    </div>
@endif

<div class="grid gap-5 md:grid-cols-2">
    <div class="md:col-span-2">
        <label for="title" class="block text-sm font-semibold mb-1.5">Nama Pengantin / Judul Acara <span class="text-red-700">*</span></label>
        <input
            id="title"
            name="title"
            type="text"
            required
            maxlength="150"
            value="{{ old('title', $template['title'] ?? '') }}"
            placeholder="Contoh: Wahyu & Riski"
            class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
        >
    </div>

    <div class="md:col-span-2">
        <label for="slug" class="block text-sm font-semibold mb-1.5">Slug Unik URL <span class="text-red-700">*</span></label>
        <div class="flex items-center rounded-xl border border-keraton-gold/70 bg-white overflow-hidden focus-within:border-keraton-maroon focus-within:ring-2 focus-within:ring-keraton-maroon/20">
            <span class="px-3.5 py-2.5 bg-keraton-parchment/80 text-xs text-keraton-ink/70 border-r border-keraton-gold/40">{{ url('/u') }}/</span>
            <input
                id="slug"
                name="slug"
                type="text"
                required
                maxlength="80"
                pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*"
                value="{{ old('slug', $template['slug'] ?? '') }}"
                placeholder="wahyu-riski"
                class="w-full px-3.5 py-2.5 text-sm focus:outline-none"
            >
        </div>
        <p class="mt-1 text-xs text-keraton-ink/65">Hanya huruf, angka, dan tanda hubung (-). Dipakai untuk link undangan <code class="text-[11px]">/u/{slug}</code> dan dashboard tamu user <code class="text-[11px]">/dashboard/{slug}</code> (atau <code class="text-[11px]">/g/{slug}</code>).</p>
    </div>

    <div>
        <label for="event_date" class="block text-sm font-semibold mb-1.5">Tanggal Acara <span class="text-red-700">*</span></label>
        <input
            id="event_date"
            name="event_date"
            type="date"
            required
            value="{{ old('event_date', $template['event_date'] ?? '') }}"
            class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
        >
    </div>

    <div class="grid grid-cols-2 gap-3">
        <div>
            <label for="event_time" class="block text-sm font-semibold mb-1.5">Waktu Mulai <span class="text-red-700">*</span></label>
            <input
                id="event_time"
                name="event_time"
                type="time"
                required
                value="{{ old('event_time', $template['event_time'] ?? '10:00') }}"
                class="w-full rounded-xl border border-keraton-gold/70 bg-white px-3 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
            >
        </div>
        <div>
            <label for="event_end_time" class="block text-sm font-semibold mb-1.5">Waktu Selesai</label>
            <input
                id="event_end_time"
                name="event_end_time"
                type="time"
                value="{{ old('event_end_time', $template['event_end_time'] ?? '13:00') }}"
                class="w-full rounded-xl border border-keraton-gold/70 bg-white px-3 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
            >
        </div>
    </div>

    <div class="md:col-span-2">
        <label for="location" class="block text-sm font-semibold mb-1.5">Nama Lokasi / Gedung <span class="text-red-700">*</span></label>
        <input
            id="location"
            name="location"
            type="text"
            required
            maxlength="180"
            value="{{ old('location', $template['location'] ?? '') }}"
            placeholder="Contoh: Pendopo Keraton Banyumas"
            class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
        >
    </div>

    <div class="md:col-span-2">
        <label for="address" class="block text-sm font-semibold mb-1.5">Alamat Lengkap <span class="text-red-700">*</span></label>
        <textarea
            id="address"
            name="address"
            rows="2"
            required
            maxlength="500"
            placeholder="Contoh: RT 10 RW 02, Desa Pajerukan, Kec. Kalibagor, Kab. Banyumas, Jawa Tengah"
            class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
        >{{ old('address', $template['address'] ?? '') }}</textarea>
    </div>

    <div class="md:col-span-2">
        <label for="maps_url" class="block text-sm font-semibold mb-1.5">Link Google Maps <span class="text-red-700">*</span></label>
        <input
            id="maps_url"
            name="maps_url"
            type="url"
            required
            maxlength="500"
            value="{{ old('maps_url', $template['maps_url'] ?? '') }}"
            placeholder="https://maps.google.com/..."
            class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
        >
    </div>

    <div class="md:col-span-2">
        <label for="cover_image" class="block text-sm font-semibold mb-1.5">Foto Cover (URL atau Path Lokal)</label>
        <div class="flex flex-col sm:flex-row gap-3 items-start">
            <div class="flex-1 w-full">
                <input
                    id="cover_image"
                    name="cover_image"
                    type="text"
                    maxlength="500"
                    value="{{ old('cover_image', $template['cover_image'] ?? '/assets/images/couple-cover.jpg') }}"
                    placeholder="https://... atau /assets/images/couple-cover.jpg"
                    class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
                >
                @if (! empty($localCoverPresets))
                    <div class="mt-2 flex flex-wrap gap-1.5">
                        @foreach ($localCoverPresets as $preset)
                            <button
                                type="button"
                                onclick="setCoverPreset('{{ $preset['path'] }}')"
                                class="rounded-full border border-keraton-gold/60 bg-keraton-parchment px-2.5 py-1 text-[11px] font-medium text-keraton-maroon hover:bg-keraton-maroon hover:text-amber-50 transition"
                            >
                                {{ $preset['label'] }}
                            </button>
                        @endforeach
                    </div>
                @endif
            </div>
            <img
                id="cover-preview"
                src="{{ old('cover_image', $template['cover_image'] ?? '/assets/images/couple-cover.jpg') }}"
                alt="Pratinjau Cover"
                class="h-24 w-20 rounded-xl object-cover border-2 border-keraton-gold bg-keraton-parchment shrink-0"
                onerror="this.src='/assets/images/couple-cover.jpg'"
            >
        </div>
    </div>

    <div class="md:col-span-2">
        <label for="opening_message" class="block text-sm font-semibold mb-1.5">Pesan Pembuka <span class="text-red-700">*</span></label>
        <textarea
            id="opening_message"
            name="opening_message"
            rows="4"
            required
            maxlength="1200"
            placeholder="Tulis pesan pembuka undangan untuk tamu..."
            class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
        >{{ old('opening_message', $template['opening_message'] ?? '') }}</textarea>
    </div>
</div>

<div class="mt-7 flex items-center justify-end gap-3 border-t border-keraton-gold/40 pt-5">
    <a href="{{ route('admin.templates.index') }}" class="rounded-full border border-keraton-ink/25 bg-white px-5 py-2.5 text-sm font-semibold text-keraton-ink hover:bg-keraton-parchment transition">
        Batal
    </a>
    <button type="submit" class="rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-6 py-2.5 text-sm font-semibold text-amber-50 shadow hover:brightness-110 transition">
        {{ $submitLabel }}
    </button>
</div>

<script>
const titleInput = document.getElementById('title');
const slugInput = document.getElementById('slug');
const coverInput = document.getElementById('cover_image');
const coverPreview = document.getElementById('cover-preview');
let slugTouched = slugInput.value.trim() !== '';

slugInput.addEventListener('input', () => {
    slugTouched = slugInput.value.trim() !== '';
});

titleInput.addEventListener('input', () => {
    if (slugTouched) return;
    slugInput.value = titleInput.value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80);
});

function setCoverPreset(path) {
    coverInput.value = path;
    coverPreview.src = path;
}

coverInput.addEventListener('input', () => {
    const val = coverInput.value.trim();
    if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/assets/')) {
        coverPreview.src = val;
    }
});
</script>
