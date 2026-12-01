<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Undangan Tidak Ditemukan (404)</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen flex items-center justify-center p-4 antialiased" style="background: radial-gradient(circle at 50% 25%, #6e101c 0%, #3d070f 65%, #240409 100%); font-family: 'Plus Jakarta Sans', system-ui, sans-serif;">
    <div class="w-full max-w-md rounded-2xl border-2 border-[#c49a45] bg-[#fcf7ec] p-8 text-center shadow-2xl text-[#3b2019]">
        <p class="text-xs font-semibold uppercase tracking-[0.28em] text-[#c49a45]">Halaman 404</p>
        <h1 class="mt-2 text-4xl font-bold text-[#7a121d]" style="font-family: 'Cormorant Garamond', Georgia, serif;">
            Undangan Tidak Ditemukan
        </h1>
        <p class="mt-3 text-sm leading-relaxed text-[#3b2019]/80">
            {{ $message ?? 'Maaf, template undangan yang Anda cari tidak tersedia atau tautan yang digunakan sudah tidak berlaku.' }}
        </p>
        <div class="mt-6 flex flex-wrap justify-center gap-2.5">
            <a href="{{ url('/') }}" class="rounded-full bg-[#7a121d] border border-[#c49a45] px-5 py-2.5 text-xs font-semibold text-amber-50 hover:bg-[#530a13] transition">
                Kembali ke Beranda
            </a>
        </div>
    </div>
</body>
</html>
