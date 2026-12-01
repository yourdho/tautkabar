@extends('admin.layout')

@section('title', 'Buat Template Undangan')

@section('content')
<div class="mb-6">
    <a href="{{ route('admin.templates.index') }}" class="text-xs font-semibold text-keraton-maroon hover:underline">&larr; Kembali ke Daftar Template</a>
    <h1 class="mt-1 font-serif text-3xl font-bold text-keraton-maroon">Buat Template Undangan Baru</h1>
</div>

<div class="rounded-2xl border border-keraton-gold/75 bg-keraton-ivory p-6 sm:p-8 shadow-sm">
    <form method="POST" action="{{ route('admin.templates.store') }}">
        @csrf
        @include('admin._form', ['submitLabel' => 'Simpan Template'])
    </form>
</div>
@endsection
