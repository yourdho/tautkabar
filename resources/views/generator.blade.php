<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Dashboard Tamu Undangan &mdash; {{ $template['title'] }}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Sacramento&display=swap" rel="stylesheet">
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
                        script: ['Sacramento', 'cursive'],
                        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
                    }
                }
            }
        };
    </script>
</head>
<body class="min-h-screen bg-keraton-parchment text-keraton-ink font-sans antialiased">
    @php
        $coverSrc = trim((string) ($template['cover_image'] ?? '')) !== ''
            ? $template['cover_image']
            : '/assets/images/couple-cover.jpg';
    @endphp

    <!-- Header Dashboard Tamu -->
    <header class="bg-gradient-to-r from-keraton-deep via-keraton-maroon to-keraton-deep text-amber-50 border-b-2 border-keraton-gold shadow-md">
        <div class="max-w-5xl mx-auto px-4 py-5 flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
                <img
                    src="{{ $coverSrc }}"
                    alt="{{ $template['title'] }}"
                    class="h-14 w-14 rounded-full object-cover border-2 border-keraton-gold shadow"
                    onerror="this.src='/assets/images/couple-cover.jpg'"
                >
                <div>
                    <p class="text-[11px] uppercase tracking-[0.22em] text-amber-200/90">Dashboard Tamu Undangan</p>
                    <h1 class="font-script text-3xl sm:text-4xl leading-none text-amber-100 mt-0.5">{{ $template['title'] }}</h1>
                    <p class="text-xs text-amber-100/80 mt-1">
                        {{ $formattedDate }} &middot; {{ $template['location'] }}
                    </p>
                </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                <a
                    href="{{ $invitationBaseUrl }}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="rounded-full border border-keraton-gold/80 bg-keraton-deep/60 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-keraton-gold hover:text-keraton-deep transition"
                >
                    Lihat Undangan
                </a>
            </div>
        </div>
    </header>

    <main class="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <!-- Ringkasan Statistik Tamu -->
        <section class="grid grid-cols-3 gap-3">
            <div class="rounded-2xl border border-keraton-gold/70 bg-keraton-ivory p-4 text-center shadow-xs">
                <p class="text-[11px] uppercase tracking-wider text-keraton-ink/65 font-semibold">Total Tamu</p>
                <p id="stat-total" class="mt-1 font-serif text-3xl font-bold text-keraton-maroon">0</p>
            </div>
            <div class="rounded-2xl border border-keraton-gold/70 bg-keraton-ivory p-4 text-center shadow-xs">
                <p class="text-[11px] uppercase tracking-wider text-keraton-ink/65 font-semibold">Sudah Dikirim</p>
                <p id="stat-sent" class="mt-1 font-serif text-3xl font-bold text-emerald-700">0</p>
            </div>
            <div class="rounded-2xl border border-keraton-gold/70 bg-keraton-ivory p-4 text-center shadow-xs">
                <p class="text-[11px] uppercase tracking-wider text-keraton-ink/65 font-semibold">Belum Dikirim</p>
                <p id="stat-pending" class="mt-1 font-serif text-3xl font-bold text-amber-700">0</p>
            </div>
        </section>

        <!-- Panel Tambah Tamu (Satuan & Massal) -->
        <section class="rounded-2xl border border-keraton-gold/75 bg-keraton-ivory p-5 sm:p-6 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                    <h2 class="font-serif text-2xl font-bold text-keraton-maroon">Kelola &amp; Generate Tamu</h2>
                    <p class="text-xs text-keraton-ink/75 mt-0.5">
                        Tambahkan tamu satu per satu atau tempel banyak nama sekaligus. Link undangan otomatis siap dibagikan.
                    </p>
                </div>
                <div class="inline-flex rounded-full border border-keraton-gold/70 bg-keraton-parchment p-1 text-xs font-semibold">
                    <button type="button" id="tab-single" class="rounded-full bg-keraton-maroon text-amber-50 px-3.5 py-1.5 transition">
                        Tambah Satuan
                    </button>
                    <button type="button" id="tab-bulk" class="rounded-full text-keraton-maroon px-3.5 py-1.5 hover:bg-white/60 transition">
                        Tambah Massal
                    </button>
                </div>
            </div>

            <!-- Form Tambah Satuan -->
            <form id="single-form" class="space-y-3">
                <div class="grid gap-3 sm:grid-cols-12 items-end">
                    <div class="sm:col-span-5">
                        <label for="single-name" class="block text-xs font-semibold mb-1">Nama Tamu <span class="text-red-700">*</span></label>
                        <input
                            id="single-name"
                            type="text"
                            maxlength="120"
                            placeholder="Contoh: Bapak Budi Santoso &amp; Keluarga"
                            class="w-full rounded-xl border border-keraton-gold/70 bg-white px-3.5 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
                        >
                    </div>
                    <div class="sm:col-span-4">
                        <label for="single-phone" class="block text-xs font-semibold mb-1">No. WhatsApp (Opsional)</label>
                        <input
                            id="single-phone"
                            type="tel"
                            maxlength="25"
                            placeholder="081234567890 atau 62812..."
                            class="w-full rounded-xl border border-keraton-gold/70 bg-white px-3.5 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
                        >
                    </div>
                    <div class="sm:col-span-3">
                        <button
                            type="submit"
                            class="w-full rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-4 py-2.5 text-sm font-semibold text-amber-50 shadow hover:brightness-110 transition"
                        >
                            + Simpan &amp; Generate
                        </button>
                    </div>
                </div>

                <!-- Pratinjau Link Langsung saat Mengetik -->
                <div id="instant-preview" class="hidden rounded-xl border border-keraton-gold/60 bg-keraton-parchment/80 p-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div class="min-w-0 flex-1">
                        <p class="text-[11px] font-semibold uppercase tracking-wider text-keraton-maroon">Link Undangan Siap Pakai</p>
                        <a id="instant-link" href="#" target="_blank" rel="noopener noreferrer" class="block text-xs text-keraton-ink font-medium hover:underline break-all mt-0.5"></a>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button type="button" id="btn-instant-copy" class="rounded-full bg-keraton-maroon border border-keraton-gold px-3 py-1.5 text-xs font-semibold text-amber-50 hover:bg-keraton-deep transition">
                            Salin Link
                        </button>
                        <a id="btn-instant-wa" href="#" target="_blank" rel="noopener noreferrer" class="rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition">
                            Kirim WA
                        </a>
                    </div>
                </div>
            </form>

            <!-- Form Tambah Massal -->
            <div id="bulk-panel" class="hidden space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-keraton-ink/80">
                    <p>Tulis <strong>satu tamu per baris</strong>. Format nomor WA opsional: <code class="px-1.5 py-0.5 rounded bg-keraton-parchment">Nama | 628xxx</code></p>
                    <span id="line-counter" class="rounded-full bg-keraton-parchment border border-keraton-gold/60 px-2.5 py-0.5 font-semibold text-keraton-maroon">
                        0 / {{ $maxRows }} baris
                    </span>
                </div>
                <textarea
                    id="guest-list"
                    rows="5"
                    placeholder="Bapak Budi Santoso | 6281234567890&#10;Ibu Siti Aminah &amp; Keluarga | 085712345678&#10;Rina &amp; Partner"
                    class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-3 text-sm leading-relaxed focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"
                ></textarea>
                <div class="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        id="btn-generate"
                        class="rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-5 py-2 text-xs sm:text-sm font-semibold text-amber-50 shadow hover:brightness-110 transition"
                    >
                        + Tambahkan &amp; Generate Link
                    </button>
                    <button
                        type="button"
                        id="btn-clear-input"
                        class="rounded-full border border-keraton-ink/25 bg-white px-4 py-2 text-xs font-semibold text-keraton-ink hover:bg-keraton-parchment transition"
                    >
                        Kosongkan Kotak Teks
                    </button>
                </div>
            </div>

            <!-- Template Pesan WhatsApp -->
            <details class="mt-4 rounded-xl border border-keraton-gold/50 bg-white/80 px-4 py-3">
                <summary class="cursor-pointer text-xs font-semibold text-keraton-maroon select-none">
                    Atur Template Pesan WhatsApp (Tersimpan Otomatis)
                </summary>
                <div class="mt-3">
                    <label for="wa-template" class="block text-xs text-keraton-ink/75 mb-1.5">
                        Gunakan <code>{nama}</code> untuk nama tamu dan <code>{link}</code> untuk link undangan unik.
                    </label>
                    <textarea
                        id="wa-template"
                        rows="5"
                        class="w-full rounded-lg border border-keraton-gold/60 bg-white px-3 py-2 text-xs leading-relaxed focus:border-keraton-maroon focus:outline-none"
                    >Assalamualaikum Warahmatullahi Wabarakatuh.

Kepada Yth. {nama},
Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara {{ $template['title'] }}.

Silakan buka undangan digital kami melalui tautan berikut:
{link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Terima kasih.</textarea>
                </div>
            </details>

            <div id="generator-error" class="hidden mt-3 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-800"></div>
        </section>

        <!-- Daftar Tamu & Aksi Edit / Kirim -->
        <section class="rounded-2xl border border-keraton-gold/75 bg-keraton-ivory p-5 sm:p-6 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-keraton-gold/40">
                <div>
                    <h2 class="font-serif text-2xl font-bold text-keraton-maroon">Daftar Tamu Undangan</h2>
                    <p id="result-summary" class="text-xs text-keraton-ink/75 mt-0.5">Belum ada tamu ditambahkan.</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        id="btn-copy-all"
                        class="rounded-full bg-keraton-maroon border border-keraton-gold px-3.5 py-1.5 text-xs font-semibold text-amber-50 hover:bg-keraton-deep transition disabled:opacity-40"
                    >
                        Salin Semua Link
                    </button>
                    <button
                        type="button"
                        id="btn-export-text"
                        class="rounded-full border border-keraton-gold bg-white px-3.5 py-1.5 text-xs font-semibold text-keraton-maroon hover:bg-keraton-parchment transition disabled:opacity-40"
                    >
                        Salin Backup Daftar
                    </button>
                    <button
                        type="button"
                        id="btn-clear-all"
                        class="rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white transition disabled:opacity-40"
                    >
                        Hapus Semua
                    </button>
                </div>
            </div>

            <!-- Pencarian & Filter -->
            <div class="mt-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                <input
                    id="search-guest"
                    type="search"
                    placeholder="Cari nama tamu atau nomor WA..."
                    class="w-full sm:max-w-xs rounded-full border border-keraton-gold/65 bg-white px-4 py-2 text-xs focus:border-keraton-maroon focus:outline-none"
                >
                <div class="inline-flex rounded-full border border-keraton-gold/60 bg-keraton-parchment p-1 text-xs font-semibold self-start">
                    <button type="button" data-filter="all" class="filter-btn rounded-full bg-keraton-maroon text-amber-50 px-3 py-1 transition">Semua</button>
                    <button type="button" data-filter="pending" class="filter-btn rounded-full text-keraton-maroon px-3 py-1 transition">Belum Dikirim</button>
                    <button type="button" data-filter="sent" class="filter-btn rounded-full text-keraton-maroon px-3 py-1 transition">Sudah Dikirim</button>
                </div>
            </div>

            <!-- Container Daftar -->
            <div id="empty-state" class="py-10 text-center text-sm text-keraton-ink/65">
                Daftar tamu masih kosong. Silakan tambahkan nama tamu di atas untuk langsung membuat link undangan.
            </div>
            <div id="result-list" class="mt-4 space-y-3"></div>
        </section>
    </main>

    <footer class="max-w-5xl mx-auto px-4 pb-8 text-center text-xs text-keraton-ink/65">
        Daftar tamu tersimpan otomatis di browser perangkat ini (tanpa database). Gunakan tombol <strong>Salin Backup Daftar</strong> jika ingin memindahkan ke perangkat lain.
    </footer>

    <script>
        (() => {
            const SLUG = @json($template['slug']);
            const BASE_URL = @json($invitationBaseUrl);
            const MAX_ROWS = {{ (int) $maxRows }};
            const STORAGE_KEY = `undangan_guests_${SLUG}`;
            const WA_TEMPLATE_KEY = `undangan_wa_template_${SLUG}`;

            const tabSingle = document.getElementById('tab-single');
            const tabBulk = document.getElementById('tab-bulk');
            const singleForm = document.getElementById('single-form');
            const singleNameInput = document.getElementById('single-name');
            const singlePhoneInput = document.getElementById('single-phone');
            const instantPreview = document.getElementById('instant-preview');
            const instantLink = document.getElementById('instant-link');
            const btnInstantCopy = document.getElementById('btn-instant-copy');
            const btnInstantWa = document.getElementById('btn-instant-wa');
            const bulkPanel = document.getElementById('bulk-panel');
            const textarea = document.getElementById('guest-list');
            const waTemplateInput = document.getElementById('wa-template');
            const counterEl = document.getElementById('line-counter');
            const errorEl = document.getElementById('generator-error');
            const resultSummary = document.getElementById('result-summary');
            const resultList = document.getElementById('result-list');
            const emptyState = document.getElementById('empty-state');
            const searchInput = document.getElementById('search-guest');
            const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
            const statTotal = document.getElementById('stat-total');
            const statSent = document.getElementById('stat-sent');
            const statPending = document.getElementById('stat-pending');

            const btnGenerate = document.getElementById('btn-generate');
            const btnClearInput = document.getElementById('btn-clear-input');
            const btnCopyAll = document.getElementById('btn-copy-all');
            const btnExportText = document.getElementById('btn-export-text');
            const btnClearAll = document.getElementById('btn-clear-all');

            let guests = [];
            let editingId = null;
            let currentFilter = 'all';

            function sanitizePhone(raw) {
                if (!raw) return '';
                let digits = String(raw).replace(/\D/g, '');
                if (digits.startsWith('0')) {
                    digits = '62' + digits.slice(1);
                }
                return digits;
            }

            function parseLines(rawText) {
                return rawText
                    .split(/\r?\n/)
                    .map((line) => line.trim())
                    .filter((line) => line.length > 0);
            }

            function buildGuestLink(name) {
                return `${BASE_URL}?to=${encodeURIComponent(name)}`;
            }

            function buildWhatsappUrl(name, link, phone) {
                const template = waTemplateInput.value.trim()
                    || 'Kepada Yth. {nama}, silakan buka undangan kami di: {link}';
                const message = template
                    .replace(/\{nama\}/g, name)
                    .replace(/\{link\}/g, link);
                const encodedMessage = encodeURIComponent(message);

                return phone
                    ? `https://wa.me/${phone}?text=${encodedMessage}`
                    : `https://wa.me/?text=${encodedMessage}`;
            }

            function createId() {
                return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
            }

            function saveState() {
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(guests));
                } catch {
                    // Abaikan jika browser memblokir localStorage (mode privat)
                }
            }

            function loadState() {
                try {
                    const savedTemplate = localStorage.getItem(WA_TEMPLATE_KEY);
                    if (savedTemplate && savedTemplate.trim() !== '') {
                        waTemplateInput.value = savedTemplate;
                    }
                    const raw = localStorage.getItem(STORAGE_KEY);
                    if (!raw) return;
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        guests = parsed
                            .filter((item) => item && typeof item.name === 'string' && item.name.trim() !== '')
                            .slice(0, MAX_ROWS)
                            .map((item) => ({
                                id: String(item.id || createId()),
                                name: item.name.trim().slice(0, 120),
                                phone: sanitizePhone(item.phone || ''),
                                sent: Boolean(item.sent),
                            }));
                    }
                } catch {
                    guests = [];
                }
            }

            function showError(message) {
                errorEl.textContent = message;
                errorEl.classList.remove('hidden');
            }

            function hideError() {
                errorEl.textContent = '';
                errorEl.classList.add('hidden');
            }

            function updateCounter() {
                const count = parseLines(textarea.value).length;
                counterEl.textContent = `${count} / ${MAX_ROWS} baris`;
                counterEl.classList.toggle('text-red-700', count > MAX_ROWS);
                counterEl.classList.toggle('border-red-400', count > MAX_ROWS);
            }

            async function copyText(text, button, doneLabel = 'Tersalin!') {
                try {
                    await navigator.clipboard.writeText(text);
                } catch {
                    const helper = document.createElement('textarea');
                    helper.value = text;
                    helper.style.position = 'fixed';
                    helper.style.opacity = '0';
                    document.body.appendChild(helper);
                    helper.select();
                    document.execCommand('copy');
                    helper.remove();
                }

                const original = button.textContent;
                button.textContent = doneLabel;
                button.disabled = true;
                setTimeout(() => {
                    button.textContent = original;
                    button.disabled = false;
                }, 1500);
            }

            function updateStats() {
                const total = guests.length;
                const sent = guests.filter((g) => g.sent).length;
                const pending = total - sent;

                statTotal.textContent = String(total);
                statSent.textContent = String(sent);
                statPending.textContent = String(pending);

                btnCopyAll.disabled = total === 0;
                btnExportText.disabled = total === 0;
                btnClearAll.disabled = total === 0;
            }

            function renderGuests() {
                updateStats();
                resultList.replaceChildren();

                const query = searchInput.value.trim().toLowerCase();
                const filtered = guests.filter((g) => {
                    if (currentFilter === 'sent' && !g.sent) return false;
                    if (currentFilter === 'pending' && g.sent) return false;
                    if (query && !g.name.toLowerCase().includes(query) && !g.phone.includes(query)) return false;
                    return true;
                });

                if (guests.length === 0) {
                    resultSummary.textContent = 'Belum ada tamu ditambahkan.';
                    emptyState.textContent = 'Daftar tamu masih kosong. Silakan tambahkan nama tamu di atas untuk langsung membuat link undangan.';
                    emptyState.classList.remove('hidden');
                    return;
                }

                resultSummary.textContent = `Menampilkan ${filtered.length} dari ${guests.length} tamu (maksimal ${MAX_ROWS} tamu).`;

                if (filtered.length === 0) {
                    emptyState.textContent = 'Tidak ada tamu yang cocok dengan pencarian atau filter.';
                    emptyState.classList.remove('hidden');
                    return;
                }

                emptyState.classList.add('hidden');

                filtered.forEach((guest, index) => {
                    const card = document.createElement('div');
                    card.className = 'rounded-xl border border-keraton-gold/55 bg-white p-3.5 shadow-xs';

                    if (editingId === guest.id) {
                        const editWrap = document.createElement('div');
                        editWrap.className = 'grid gap-2.5 sm:grid-cols-12 items-end';

                        const nameCol = document.createElement('div');
                        nameCol.className = 'sm:col-span-5';
                        const nameLbl = document.createElement('label');
                        nameLbl.className = 'block text-[11px] font-semibold text-keraton-maroon mb-1';
                        nameLbl.textContent = 'Edit Nama Tamu';
                        const nameField = document.createElement('input');
                        nameField.type = 'text';
                        nameField.maxLength = 120;
                        nameField.value = guest.name;
                        nameField.className = 'w-full rounded-lg border border-keraton-gold bg-keraton-ivory/40 px-3 py-1.5 text-sm focus:border-keraton-maroon focus:outline-none';
                        nameCol.append(nameLbl, nameField);

                        const phoneCol = document.createElement('div');
                        phoneCol.className = 'sm:col-span-4';
                        const phoneLbl = document.createElement('label');
                        phoneLbl.className = 'block text-[11px] font-semibold text-keraton-maroon mb-1';
                        phoneLbl.textContent = 'Edit No. WhatsApp';
                        const phoneField = document.createElement('input');
                        phoneField.type = 'tel';
                        phoneField.maxLength = 25;
                        phoneField.value = guest.phone;
                        phoneField.placeholder = '628xxx (opsional)';
                        phoneField.className = 'w-full rounded-lg border border-keraton-gold bg-keraton-ivory/40 px-3 py-1.5 text-sm focus:border-keraton-maroon focus:outline-none';
                        phoneCol.append(phoneLbl, phoneField);

                        const btnCol = document.createElement('div');
                        btnCol.className = 'sm:col-span-3 flex gap-2';

                        const saveBtn = document.createElement('button');
                        saveBtn.type = 'button';
                        saveBtn.className = 'flex-1 rounded-full bg-keraton-maroon px-3 py-1.5 text-xs font-semibold text-amber-50 hover:bg-keraton-deep transition';
                        saveBtn.textContent = 'Simpan';
                        saveBtn.addEventListener('click', () => {
                            const updatedName = nameField.value.trim().slice(0, 120);
                            if (!updatedName) {
                                showError('Nama tamu tidak boleh kosong.');
                                return;
                            }
                            hideError();
                            guest.name = updatedName;
                            guest.phone = sanitizePhone(phoneField.value);
                            editingId = null;
                            saveState();
                            renderGuests();
                        });

                        const cancelBtn = document.createElement('button');
                        cancelBtn.type = 'button';
                        cancelBtn.className = 'rounded-full border border-keraton-ink/25 bg-white px-3 py-1.5 text-xs font-semibold text-keraton-ink hover:bg-keraton-parchment transition';
                        cancelBtn.textContent = 'Batal';
                        cancelBtn.addEventListener('click', () => {
                            editingId = null;
                            hideError();
                            renderGuests();
                        });

                        btnCol.append(saveBtn, cancelBtn);
                        editWrap.append(nameCol, phoneCol, btnCol);
                        card.appendChild(editWrap);
                        resultList.appendChild(card);
                        return;
                    }

                    const link = buildGuestLink(guest.name);
                    const waUrl = buildWhatsappUrl(guest.name, link, guest.phone);

                    const row = document.createElement('div');
                    row.className = 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between';

                    const info = document.createElement('div');
                    info.className = 'min-w-0 flex-1';

                    const header = document.createElement('div');
                    header.className = 'flex flex-wrap items-center gap-2';

                    const badge = document.createElement('span');
                    badge.className = 'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-keraton-maroon px-1.5 text-[11px] font-semibold text-amber-50';
                    badge.textContent = String(index + 1);

                    const nameEl = document.createElement('p');
                    nameEl.className = 'text-sm font-semibold text-keraton-ink break-words';
                    nameEl.textContent = guest.name;

                    header.append(badge, nameEl);

                    if (guest.phone) {
                        const phoneBadge = document.createElement('span');
                        phoneBadge.className = 'rounded-full bg-keraton-parchment border border-keraton-gold/50 px-2 py-0.5 text-[11px] font-medium text-keraton-ink';
                        phoneBadge.textContent = `WA: ${guest.phone}`;
                        header.appendChild(phoneBadge);
                    }

                    const statusBtn = document.createElement('button');
                    statusBtn.type = 'button';
                    statusBtn.className = guest.sent
                        ? 'rounded-full bg-emerald-50 border border-emerald-400 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100 transition'
                        : 'rounded-full bg-amber-50 border border-amber-300 px-2 py-0.5 text-[11px] font-semibold text-amber-800 hover:bg-amber-100 transition';
                    statusBtn.textContent = guest.sent ? 'Sudah Dikirim' : 'Belum Dikirim';
                    statusBtn.title = 'Klik untuk ubah status pengiriman';
                    statusBtn.addEventListener('click', () => {
                        guest.sent = !guest.sent;
                        saveState();
                        renderGuests();
                    });
                    header.appendChild(statusBtn);

                    const linkEl = document.createElement('a');
                    linkEl.href = link;
                    linkEl.target = '_blank';
                    linkEl.rel = 'noopener noreferrer';
                    linkEl.className = 'mt-1 block text-xs text-keraton-maroon hover:underline break-all';
                    linkEl.textContent = link;

                    info.append(header, linkEl);

                    const actions = document.createElement('div');
                    actions.className = 'flex flex-wrap items-center gap-1.5 shrink-0';

                    const copyBtn = document.createElement('button');
                    copyBtn.type = 'button';
                    copyBtn.className = 'rounded-full border border-keraton-gold bg-keraton-parchment px-3 py-1.5 text-xs font-semibold text-keraton-maroon hover:bg-keraton-maroon hover:text-amber-50 transition';
                    copyBtn.textContent = 'Salin Link';
                    copyBtn.addEventListener('click', () => copyText(link, copyBtn));

                    const waLink = document.createElement('a');
                    waLink.href = waUrl;
                    waLink.target = '_blank';
                    waLink.rel = 'noopener noreferrer';
                    waLink.className = 'rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition';
                    waLink.textContent = 'Kirim WA';
                    waLink.addEventListener('click', () => {
                        if (!guest.sent) {
                            guest.sent = true;
                            saveState();
                            setTimeout(renderGuests, 250);
                        }
                    });

                    const editBtn = document.createElement('button');
                    editBtn.type = 'button';
                    editBtn.className = 'rounded-full border border-keraton-ink/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-keraton-ink hover:bg-keraton-parchment transition';
                    editBtn.textContent = 'Edit';
                    editBtn.addEventListener('click', () => {
                        editingId = guest.id;
                        renderGuests();
                    });

                    const delBtn = document.createElement('button');
                    delBtn.type = 'button';
                    delBtn.className = 'rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white transition';
                    delBtn.textContent = 'Hapus';
                    delBtn.addEventListener('click', () => {
                        guests = guests.filter((g) => g.id !== guest.id);
                        if (editingId === guest.id) editingId = null;
                        saveState();
                        renderGuests();
                    });

                    actions.append(copyBtn, waLink, editBtn, delBtn);
                    row.append(info, actions);
                    card.appendChild(row);
                    resultList.appendChild(card);
                });
            }

            // Tab switching
            function setMode(mode) {
                const isSingle = mode === 'single';
                singleForm.classList.toggle('hidden', !isSingle);
                bulkPanel.classList.toggle('hidden', isSingle);
                tabSingle.className = isSingle
                    ? 'rounded-full bg-keraton-maroon text-amber-50 px-3.5 py-1.5 transition'
                    : 'rounded-full text-keraton-maroon px-3.5 py-1.5 hover:bg-white/60 transition';
                tabBulk.className = !isSingle
                    ? 'rounded-full bg-keraton-maroon text-amber-50 px-3.5 py-1.5 transition'
                    : 'rounded-full text-keraton-maroon px-3.5 py-1.5 hover:bg-white/60 transition';
                hideError();
            }

            tabSingle.addEventListener('click', () => setMode('single'));
            tabBulk.addEventListener('click', () => setMode('bulk'));

            function updateInstantPreview() {
                const name = singleNameInput.value.trim().slice(0, 120);
                if (!name) {
                    instantPreview.classList.add('hidden');
                    return;
                }
                const phone = sanitizePhone(singlePhoneInput.value);
                const link = buildGuestLink(name);
                instantLink.href = link;
                instantLink.textContent = link;
                btnInstantWa.href = buildWhatsappUrl(name, link, phone);
                instantPreview.classList.remove('hidden');
            }

            singleNameInput.addEventListener('input', updateInstantPreview);
            singlePhoneInput.addEventListener('input', updateInstantPreview);
            btnInstantCopy.addEventListener('click', () => {
                const name = singleNameInput.value.trim().slice(0, 120);
                if (!name) return;
                copyText(buildGuestLink(name), btnInstantCopy);
            });

            // Tambah satuan
            singleForm.addEventListener('submit', (e) => {
                e.preventDefault();
                hideError();
                const name = singleNameInput.value.trim().slice(0, 120);
                if (!name) {
                    showError('Masukkan nama tamu terlebih dahulu.');
                    return;
                }
                if (guests.length >= MAX_ROWS) {
                    showError(`Batas maksimal ${MAX_ROWS} tamu sudah tercapai.`);
                    return;
                }

                guests.unshift({
                    id: createId(),
                    name,
                    phone: sanitizePhone(singlePhoneInput.value),
                    sent: false,
                });

                singleNameInput.value = '';
                singlePhoneInput.value = '';
                updateInstantPreview();
                singleNameInput.focus();
                saveState();
                renderGuests();
            });

            // Tambah massal
            btnGenerate.addEventListener('click', () => {
                hideError();
                const lines = parseLines(textarea.value);
                if (lines.length === 0) {
                    showError('Masukkan minimal satu nama tamu terlebih dahulu.');
                    return;
                }
                if (lines.length > MAX_ROWS) {
                    showError(`Jumlah baris (${lines.length}) melebihi batas maksimal ${MAX_ROWS} baris.`);
                    return;
                }
                if (guests.length + lines.length > MAX_ROWS) {
                    showError(`Total tamu melebihi batas maksimal ${MAX_ROWS} (tersisa ${MAX_ROWS - guests.length} slot).`);
                    return;
                }

                const additions = [];
                for (const line of lines) {
                    const parts = line.split('|');
                    const name = (parts[0] || '').trim().slice(0, 120);
                    const rawPhone = parts.length > 1 ? parts.slice(1).join('') : '';
                    if (!name) continue;
                    additions.push({
                        id: createId(),
                        name,
                        phone: sanitizePhone(rawPhone),
                        sent: false,
                    });
                }

                if (additions.length === 0) {
                    showError('Tidak ada nama tamu valid yang dapat ditambahkan.');
                    return;
                }

                guests = [...additions, ...guests];
                textarea.value = '';
                updateCounter();
                saveState();
                renderGuests();
            });

            btnClearInput.addEventListener('click', () => {
                textarea.value = '';
                hideError();
                updateCounter();
                textarea.focus();
            });

            btnCopyAll.addEventListener('click', () => {
                if (guests.length === 0) return;
                const allLinks = guests.map((g) => buildGuestLink(g.name)).join('\n');
                copyText(allLinks, btnCopyAll, 'Semua Link Tersalin!');
            });

            btnExportText.addEventListener('click', () => {
                if (guests.length === 0) return;
                const backup = guests
                    .map((g) => (g.phone ? `${g.name} | ${g.phone}` : g.name))
                    .join('\n');
                copyText(backup, btnExportText, 'Backup Tersalin!');
            });

            btnClearAll.addEventListener('click', () => {
                if (guests.length === 0) return;
                if (!confirm(`Hapus seluruh ${guests.length} tamu dari daftar di perangkat ini?`)) return;
                guests = [];
                editingId = null;
                saveState();
                renderGuests();
            });

            searchInput.addEventListener('input', renderGuests);

            filterButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    currentFilter = btn.dataset.filter || 'all';
                    filterButtons.forEach((b) => {
                        const active = b === btn;
                        b.className = active
                            ? 'filter-btn rounded-full bg-keraton-maroon text-amber-50 px-3 py-1 transition'
                            : 'filter-btn rounded-full text-keraton-maroon px-3 py-1 transition';
                    });
                    renderGuests();
                });
            });

            waTemplateInput.addEventListener('input', () => {
                try {
                    localStorage.setItem(WA_TEMPLATE_KEY, waTemplateInput.value);
                } catch {}
                updateInstantPreview();
                renderGuests();
            });

            textarea.addEventListener('input', updateCounter);

            loadState();
            updateCounter();
            renderGuests();
        })();
    </script>
</body>
</html>
