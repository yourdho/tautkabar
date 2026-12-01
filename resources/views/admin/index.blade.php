@extends('admin.layout')

@section('title', 'Daftar Template Undangan')

@section('content')
<div class="flex flex-wrap items-end justify-between gap-4 mb-6">
    <div>
        <p class="text-xs font-semibold uppercase tracking-[0.22em] text-keraton-gold">Penyimpanan JSON Tanpa Database</p>
        <h1 class="font-serif text-3xl font-bold text-keraton-maroon">Template Undangan</h1>
        <p class="text-sm text-keraton-ink/75 mt-1">
            Owner cukup membuat template lalu membagikan <strong>Link Dashboard Tamu</strong> (<code class="px-1.5 py-0.5 rounded bg-white/80 text-xs">/dashboard/{slug}</code> atau <code class="px-1.5 py-0.5 rounded bg-white/80 text-xs">/g/{slug}</code>) agar user/pengantin bisa mengedit &amp; men-generate daftar tamu sendiri.
        </p>
    </div>
    <a href="{{ route('admin.templates.create') }}" class="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-5 py-2.5 text-sm font-semibold text-amber-50 shadow hover:brightness-110 transition">
        <span>+ Buat Template Baru</span>
    </a>
</div>

@if (count($templates) === 0)
    <div class="rounded-2xl border border-keraton-gold/60 bg-keraton-ivory p-10 text-center shadow-sm">
        <h2 class="font-serif text-2xl font-bold text-keraton-maroon">Belum Ada Template</h2>
        <p class="mt-2 text-sm text-keraton-ink/75 max-w-md mx-auto">
            Buat template undangan pertama Anda, lalu bagikan link generator <code class="text-xs bg-keraton-parchment px-1.5 py-0.5 rounded">/g/{slug}</code> ke customer agar mereka bisa membuat link unik per tamu.
        </p>
        <a href="{{ route('admin.templates.create') }}" class="mt-5 inline-flex items-center rounded-full bg-keraton-maroon border border-keraton-gold px-5 py-2.5 text-sm font-semibold text-amber-50 hover:bg-keraton-deep transition">
            + Buat Template Pertama
        </a>
    </div>
@else
    <div class="grid gap-5 md:grid-cols-2">
        @foreach ($templates as $item)
            @php
                $cover = trim((string) ($item['cover_image'] ?? '')) !== '' ? $item['cover_image'] : '/assets/images/couple-cover.jpg';
                $dashboardUrl = url('/dashboard/' . $item['slug']);
                $previewUrl = url('/u/' . $item['slug']);
                $shareOwnerText = rawurlencode("Halo, berikut link Dashboard Tamu Undangan {$item['title']} untuk menambah, mengedit, dan membagikan link tamu undangan:\n{$dashboardUrl}");
            @endphp
            <article class="rounded-2xl border border-keraton-gold/70 bg-keraton-ivory overflow-hidden shadow-sm flex flex-col">
                <div class="flex gap-4 p-4">
                    <img
                        src="{{ $cover }}"
                        alt="{{ $item['title'] }}"
                        class="h-24 w-20 shrink-0 rounded-xl object-cover border border-keraton-gold/70 bg-keraton-parchment"
                        onerror="this.src='/assets/images/couple-cover.jpg'"
                    >
                    <div class="min-w-0 flex-1">
                        <div class="flex items-center justify-between gap-2">
                            <span class="inline-block rounded-full bg-keraton-parchment border border-keraton-gold/60 px-2.5 py-0.5 text-[11px] font-semibold text-keraton-maroon">
                                /u/{{ $item['slug'] }}
                            </span>
                        </div>
                        <h2 class="mt-1.5 font-serif text-2xl font-bold text-keraton-maroon truncate">
                            {{ $item['title'] }}
                        </h2>
                        <p class="text-xs text-keraton-ink/80 mt-0.5">
                            {{ $item['event_date'] }} &middot; {{ $item['event_time'] }}{{ !empty($item['event_end_time']) ? ' - ' . $item['event_end_time'] : '' }} WIB
                        </p>
                        <p class="text-xs text-keraton-ink/70 truncate mt-0.5">
                            {{ $item['location'] }}
                        </p>
                    </div>
                </div>

                <div class="px-4 pb-3 space-y-2 text-xs">
                    <div class="rounded-xl bg-keraton-parchment/80 border border-keraton-gold/55 p-3">
                        <p class="text-[11px] font-semibold uppercase tracking-wider text-keraton-maroon mb-1">
                            Link Dashboard Tamu (Berikan ke User)
                        </p>
                        <div class="flex items-center justify-between gap-2">
                            <span class="truncate text-keraton-ink/90 font-medium">
                                {{ $dashboardUrl }}
                            </span>
                            <button
                                type="button"
                                data-copy="{{ $dashboardUrl }}"
                                onclick="copyAdminLink(this)"
                                class="shrink-0 rounded-full bg-keraton-maroon px-3 py-1 font-semibold text-amber-50 border border-keraton-gold hover:bg-keraton-deep transition"
                            >
                                Salin Link
                            </button>
                        </div>
                    </div>
                </div>

                <div class="mt-auto border-t border-keraton-gold/40 bg-keraton-parchment/45 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                    <div class="flex flex-wrap items-center gap-2">
                        <a href="{{ route('guest.dashboard', ['slug' => $item['slug']]) }}" target="_blank" class="rounded-full bg-keraton-maroon text-amber-50 px-3 py-1.5 hover:bg-keraton-deep transition">
                            Buka Dashboard Tamu
                        </a>
                        <a href="https://wa.me/?text={{ $shareOwnerText }}" target="_blank" rel="noopener noreferrer" class="rounded-full bg-emerald-600 text-white px-3 py-1.5 hover:bg-emerald-700 transition">
                            Kirim ke User
                        </a>
                        <a href="{{ $previewUrl }}?to=Bapak%20Budi%20Santoso" target="_blank" class="rounded-full border border-keraton-gold bg-white text-keraton-maroon px-3 py-1.5 hover:bg-keraton-parchment transition">
                            Pratinjau
                        </a>
                    </div>
                    <div class="flex items-center gap-2">
                        <a href="{{ route('admin.templates.edit', ['slug' => $item['slug']]) }}" class="rounded-full border border-keraton-ink/20 bg-white px-3 py-1.5 text-keraton-ink hover:bg-keraton-parchment transition">
                            Edit
                        </a>
                        <form method="POST" action="{{ route('admin.templates.destroy', ['slug' => $item['slug']]) }}" data-title="{{ $item['title'] }}" data-slug="{{ $item['slug'] }}" onsubmit="return confirmDeleteTemplate(this);">
                            @csrf
                            @method('DELETE')
                            <button type="submit" class="rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-red-700 hover:bg-red-600 hover:text-white transition">
                                Hapus
                            </button>
                        </form>
                    </div>
                </div>
            </article>
        @endforeach
    </div>
@endif

<script>
function confirmDeleteTemplate(form) {
    const title = form.getAttribute('data-title') || '';
    const slug = form.getAttribute('data-slug') || '';
    return confirm(`Hapus template "${title}"? Link undangan /u/${slug} akan menampilkan 404.`);
}

function copyAdminLink(button) {
    const text = button.getAttribute('data-copy') || '';
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        const original = button.textContent;
        button.textContent = 'Tersalin!';
        setTimeout(() => { button.textContent = original; }, 1600);
    });
}
</script>
@endsection
