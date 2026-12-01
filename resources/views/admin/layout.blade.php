<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title', 'Admin Template Undangan')</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        keraton: {
                            maroon: '#7a121d',
                            deep: '#530a13',
                            gold: '#c49a45',
                            parchment: '#f5ecd9',
                            ivory: '#fcf8ef',
                            ink: '#3b2019',
                        }
                    },
                    fontFamily: {
                        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
                        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
                    }
                }
            }
        };
    </script>
</head>
<body class="min-h-screen bg-keraton-parchment text-keraton-ink font-sans antialiased">
    @if (session('admin_authenticated') === true)
        <header class="bg-gradient-to-r from-keraton-deep via-keraton-maroon to-keraton-deep text-keraton-ivory border-b-2 border-keraton-gold shadow-md">
            <div class="max-w-5xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <a href="{{ route('admin.templates.index') }}" class="flex items-center gap-2.5">
                    <span class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-keraton-gold/70 bg-keraton-deep/60 font-serif text-lg font-bold text-amber-200">K</span>
                    <div>
                        <p class="font-serif text-xl font-bold leading-tight tracking-wide text-amber-100">Admin Undangan</p>
                        <p class="text-[11px] uppercase tracking-[0.2em] text-amber-200/80">Keraton Joglo &middot; JSON Storage</p>
                    </div>
                </a>
                <div class="flex items-center gap-2 text-sm">
                    <a href="{{ route('invitation') }}" target="_blank" class="px-3 py-1.5 rounded-full border border-keraton-gold/50 text-amber-100 hover:bg-white/10 transition">
                        Undangan Utama
                    </a>
                    <a href="{{ route('admin.templates.create') }}" class="px-3.5 py-1.5 rounded-full bg-keraton-gold text-keraton-deep font-semibold hover:bg-amber-300 transition">
                        + Template Baru
                    </a>
                    <form method="POST" action="{{ route('admin.logout') }}">
                        @csrf
                        <button type="submit" class="px-3 py-1.5 rounded-full border border-amber-200/40 text-amber-100 hover:bg-black/20 transition">
                            Keluar
                        </button>
                    </form>
                </div>
            </div>
        </header>
    @endif

    <main class="max-w-5xl mx-auto px-4 py-8">
        @if (session('success'))
            <div class="mb-6 rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 shadow-sm">
                {{ session('success') }}
            </div>
        @endif

        @if (session('error'))
            <div class="mb-6 rounded-xl border border-keraton-maroon/30 bg-red-50 px-4 py-3 text-sm text-keraton-maroon shadow-sm">
                {{ session('error') }}
            </div>
        @endif

        @yield('content')
    </main>
</body>
</html>
