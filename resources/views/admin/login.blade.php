@extends('admin.layout')

@section('title', 'Masuk Admin Undangan')

@section('content')
<div class="min-h-[75vh] flex items-center justify-center">
    <div class="w-full max-w-md rounded-2xl border-2 border-keraton-gold/80 bg-keraton-ivory p-7 shadow-xl">
        <div class="text-center mb-6">
            <p class="text-xs font-semibold uppercase tracking-[0.25em] text-keraton-gold">Panel Pengelola</p>
            <h1 class="mt-1 font-serif text-3xl font-bold text-keraton-maroon">Admin Undangan</h1>
            <p class="mt-1 text-sm text-keraton-ink/75">Masukkan password admin dari konfigurasi <code class="px-1.5 py-0.5 rounded bg-keraton-parchment text-xs">.env</code>.</p>
        </div>

        @if (! $passwordConfigured)
            <div class="mb-5 rounded-xl border border-amber-600/40 bg-amber-50 p-3.5 text-xs text-amber-950">
                <strong>Perhatian:</strong> Variabel <code>ADMIN_PASSWORD</code> belum diatur di file <code>.env</code>. Tambahkan <code>ADMIN_PASSWORD=...</code> terlebih dahulu agar dapat masuk.
            </div>
        @endif

        <form method="POST" action="{{ route('admin.login.submit') }}" class="space-y-4">
            @csrf
            <div>
                <label for="password" class="block text-sm font-semibold text-keraton-ink mb-1.5">Password Admin</label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    autofocus
                    placeholder="Masukkan password admin"
                    class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm text-keraton-ink focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
                >
                @error('password')
                    <p class="mt-1.5 text-xs text-red-700">{{ $message }}</p>
                @enderror
            </div>

            <button
                type="submit"
                class="w-full rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-5 py-2.5 text-sm font-semibold text-amber-50 shadow-md hover:brightness-110 transition"
            >
                Masuk ke Panel Admin
            </button>
        </form>

        <div class="mt-6 text-center">
            <a href="{{ route('invitation') }}" class="text-xs text-keraton-maroon hover:underline">
                &larr; Kembali ke Undangan Utama
            </a>
        </div>
    </div>
</div>
@endsection
