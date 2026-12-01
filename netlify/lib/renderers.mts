import {
  formatIndonesianDate,
  LOCAL_COVER_PRESETS,
  type InvitationTemplate,
} from "./templates.mts";

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function resolveCoverImage(cover: string, origin: string): {
  url: string;
  isExternal: boolean;
} {
  const trimmed = String(cover || "").trim();
  if (!trimmed) {
    return { url: "/assets/images/couple-cover.jpg", isExternal: false };
  }
  if (trimmed.startsWith("/assets/") && !trimmed.includes("..")) {
    return { url: trimmed, isExternal: false };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      const originHost = origin ? new URL(origin).host : "";
      return {
        url: trimmed,
        isExternal: originHost !== "" && parsed.host !== originHost,
      };
    }
  } catch {
    // fallback below
  }
  return { url: "/assets/images/couple-cover.jpg", isExternal: false };
}

export function render404Html(message?: string): string {
  const msg = escapeHtml(
    message ||
      "Maaf, template undangan yang Anda cari tidak tersedia atau tautan yang digunakan sudah tidak berlaku."
  );

  return `<!doctype html>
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
        <p class="mt-3 text-sm leading-relaxed text-[#3b2019]/80">${msg}</p>
        <div class="mt-6 flex flex-wrap justify-center gap-2.5">
            <a href="/" class="rounded-full bg-[#7a121d] border border-[#c49a45] px-5 py-2.5 text-xs font-semibold text-amber-50 hover:bg-[#530a13] transition">
                Kembali ke Beranda
            </a>
        </div>
    </div>
</body>
</html>`;
}

export function renderInvitationHtml(
  tpl: InvitationTemplate,
  options: {
    guestName?: string | null;
    origin: string;
    canonicalPath: string;
    assetVersion?: string;
  }
): string {
  const couple = escapeHtml(tpl.title || "Wahyu & Riski");
  const dateLabel = escapeHtml(formatIndonesianDate(tpl.event_date) || "Minggu, 12 Desember 2027");
  const startTime = tpl.event_time || "10:00";
  const endTime = tpl.event_end_time || "13:00";
  const isoStart = `${tpl.event_date || "2027-12-12"}T${startTime}:00+07:00`;
  const isoEnd = `${tpl.event_date || "2027-12-12"}T${endTime}:00+07:00`;

  const timeLabel = escapeHtml(
    `Pukul ${startTime.replace(":", ".")} WIB` +
      (tpl.event_end_time ? ` - ${endTime.replace(":", ".")} WIB` : " - Selesai")
  );

  const locationName = escapeHtml(tpl.location);
  const address = escapeHtml(tpl.address);
  const mapsUrl = escapeHtml(tpl.maps_url || "https://goo.gl/maps/ALZR6FJZU3kxVwN86");
  const openingMessage = escapeHtml(
    tpl.opening_message ||
      "Tanpa mengurangi rasa hormat, kami mengundang Anda untuk berkenan menghadiri acara pernikahan kami:"
  );

  const mapsQuery = [tpl.location, tpl.address].filter(Boolean).join(", ").trim();
  const mapsEmbedUrl = escapeHtml(
    `https://maps.google.com/maps?q=${encodeURIComponent(mapsQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`
  );

  const { url: coverUrl, isExternal: coverIsExternal } = resolveCoverImage(
    tpl.cover_image,
    options.origin
  );
  const safeCoverUrl = escapeHtml(coverUrl);
  const canonicalUrl = escapeHtml(`${options.origin}${options.canonicalPath}`);
  const ver = escapeHtml(options.assetVersion || "20261201");

  const guestBlock =
    options.guestName !== null && options.guestName !== undefined
      ? `<div id="guest-name" data-message="Kepada Yth." data-rendered="true">
            <div class="m-2">
                <small class="mt-0 mb-1 mx-0 p-0 d-block">Kepada Yth.</small>
                <p class="m-0 p-0 fw-semibold" style="font-size: 1.25rem;">${escapeHtml(options.guestName)}</p>
            </div>
        </div>`
      : `<div id="guest-name" data-message="Kepada Yth."></div>`;

  const coverImgTag = coverIsExternal
    ? `<img src="${safeCoverUrl}" alt="Sampul foto pasangan" class="img-center-crop cover-photo-focus rounded-circle border border-3 border-light shadow mb-4 mx-auto">`
    : `<img src="/assets/images/placeholder.webp" data-src="${safeCoverUrl}" alt="Sampul foto pasangan" class="img-center-crop cover-photo-focus rounded-circle border border-3 border-light shadow mb-4 mx-auto">`;

  return `<!doctype html>
<html lang="id" data-bs-theme="auto" data-template="keraton">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Website Undangan Pernikahan ${couple} Secara Online</title>

    <meta name="language" content="id">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="title" content="Website Undangan Pernikahan ${couple} Secara Online">
    <meta name="description" content="Website Undangan Pernikahan ${couple} Secara Online">
    <meta property="og:title" content="Website Undangan Pernikahan ${couple} Secara Online">
    <meta property="og:description" content="Website Undangan Pernikahan ${couple} Secara Online">
    <meta property="og:image" content="${safeCoverUrl}">
    <meta property="og:image:alt" content="Website Undangan Pernikahan ${couple}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="id_ID">
    <meta property="og:url" content="${canonicalUrl}">
    <meta property="og:site_name" content="Website Undangan Pernikahan ${couple} Secara Online">

    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-title" content="Website Undangan Pernikahan ${couple}">
    <meta name="theme-color" content="#000000">
    <meta name="color-scheme" content="dark light">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <link rel="canonical" href="${canonicalUrl}">
    <link rel="icon" type="image/png" sizes="192x192" href="/assets/images/icon-192x192.png">
    <link rel="apple-touch-icon" sizes="192x192" href="/assets/images/icon-192x192.png">

    <link rel="dns-prefetch" href="https://cdn.jsdelivr.net">
    <link rel="dns-prefetch" href="https://fonts.googleapis.com">
    <link rel="dns-prefetch" href="https://fonts.gstatic.com">
    <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin="anonymous">
    <link rel="preconnect" href="https://fonts.googleapis.com" crossorigin="anonymous">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous">

    <link rel="preload" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Josefin+Sans:wght@400;500;600&display=swap" as="style">
    <link rel="preload" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" integrity="sha256-2FMn2Zx6PuH5tdBQDRNwrOo60ts5wWPC9R8jK67b3t4=" crossorigin="anonymous" as="style">
    <link rel="preload" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.1.0/css/all.min.css" integrity="sha256-4rTIfo5GQTi/7UJqoyUJQKzxW8VN/YBH31+Cy+vTZj4=" crossorigin="anonymous" as="style">
    <link rel="preload" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha256-5P1JGBOIxI7FBAvT/mb1fCnI5n/NhQKzNUuW7Hq0fMc=" crossorigin="anonymous" as="script">

    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Josefin+Sans:wght@400;500;600&display=swap">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" integrity="sha256-2FMn2Zx6PuH5tdBQDRNwrOo60ts5wWPC9R8jK67b3t4=" crossorigin="anonymous">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7.1.0/css/all.min.css" integrity="sha256-4rTIfo5GQTi/7UJqoyUJQKzxW8VN/YBH31+Cy+vTZj4=" crossorigin="anonymous">
    <link rel="stylesheet" href="/css/guest.css?v=${ver}">

    <script defer src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha256-5P1JGBOIxI7FBAvT/mb1fCnI5n/NhQKzNUuW7Hq0fMc=" crossorigin="anonymous"></script>
    <script type="module" src="/js/guest.js?v=${ver}"></script>
</head>

<body data-audio="/assets/music/pure-love-304010.mp3" data-confetti="true" data-time="${escapeHtml(isoStart)}" data-end-time="${escapeHtml(isoEnd)}">

    <div class="row m-0 p-0 opacity-0" id="root">

        <!-- Desktop mode -->
        <div class="sticky-top vh-100 d-none d-sm-block col-sm-5 col-md-6 col-lg-7 col-xl-8 col-xxl-9 overflow-y-hidden m-0 p-0">
            <div class="position-relative bg-white-black d-flex justify-content-center align-items-center vh-100">
                <div class="d-flex position-absolute w-100 h-100">
                    <div class="position-relative overflow-hidden vw-100">
                        <div class="position-absolute h-100 w-100 slide-desktop" style="opacity: 0;">
                            <img src="/assets/images/placeholder.webp" data-src="/assets/images/couple-outdoor.jpg" alt="Foto pasangan outdoor" class="bg-cover-home bg-focus-outdoor" style="mask-image: none; opacity: 35%;">
                        </div>
                        <div class="position-absolute h-100 w-100 slide-desktop" style="opacity: 0;">
                            <img src="/assets/images/placeholder.webp" data-src="/assets/images/couple-studio.jpg" alt="Foto pasangan studio" class="bg-cover-home bg-focus-studio" style="mask-image: none; opacity: 35%;">
                        </div>
                        <div class="position-absolute h-100 w-100 slide-desktop" style="opacity: 0;">
                            <img src="/assets/images/placeholder.webp" data-src="/assets/images/couple-pose.jpg" alt="Foto pose pasangan" class="bg-cover-home bg-focus-studio" style="mask-image: none; opacity: 35%;">
                        </div>
                        <div class="position-absolute h-100 w-100 slide-desktop" style="opacity: 0;">
                            <img src="/assets/images/placeholder.webp" data-src="/assets/images/groom.jpg" alt="Foto mempelai pria" class="bg-cover-home bg-focus-studio" style="mask-image: none; opacity: 35%;">
                        </div>
                        <div class="position-absolute h-100 w-100 slide-desktop" style="opacity: 0;">
                            <img src="/assets/images/placeholder.webp" data-src="/assets/images/bride.jpg" alt="Foto mempelai wanita" class="bg-cover-home bg-focus-studio" style="mask-image: none; opacity: 35%;">
                        </div>
                    </div>
                </div>

                <div class="text-center p-4 bg-overlay-auto rounded-5">
                    <h2 class="font-esthetic mb-4" style="font-size: 2rem;">${couple}</h2>
                    <p class="m-0" style="font-size: 1rem;">${dateLabel}</p>
                </div>
            </div>
        </div>

        <!-- Smartphone mode -->
        <div class="col-sm-7 col-md-6 col-lg-5 col-xl-4 col-xxl-3 m-0 p-0">
            <main data-bs-spy="scroll" data-bs-target="#navbar-menu" data-bs-root-margin="25% 0% 0% 0%" data-bs-smooth-scroll="true" tabindex="0">

                <!-- Home -->
                <section id="home" class="bg-light-dark position-relative overflow-hidden p-0 m-0">
                    <img src="/assets/images/placeholder.webp" data-src="/assets/images/couple-outdoor.jpg" alt="Latar foto pasangan" class="position-absolute opacity-25 top-50 start-50 translate-middle bg-cover-home bg-focus-outdoor">

                    <div class="position-relative text-center bg-overlay-auto" style="background-color: unset;">
                        <h1 class="font-esthetic pt-5 pb-4 fw-medium" style="font-size: 2.25rem;">Undangan Pernikahan</h1>

                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/couple-studio-avatar.jpg" data-modal-src="/assets/images/couple-studio.jpg" alt="Foto pasangan" onclick="undangan.guest.modal(this)" class="img-center-crop rounded-circle border border-3 border-light shadow my-4 mx-auto cursor-pointer">

                        <h2 id="couple-names" class="font-esthetic my-4" style="font-size: 2.25rem;">${couple}</h2>
                        <p class="my-2" style="font-size: 1.25rem;">${dateLabel}</p>

                        <div class="d-flex justify-content-center align-items-center mt-4 mb-2">
                            <div class="mouse-animation border border-secondary border-2 rounded-5 px-2 py-1 opacity-50">
                                <div class="scroll-animation rounded-4 bg-secondary"></div>
                            </div>
                        </div>

                        <p class="pb-4 m-0 text-secondary" style="font-size: 0.825rem;">Scroll Down</p>
                    </div>
                </section>

                <!-- Wave Separator -->
                <div class="svg-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" class="color-theme-svg no-gap-bottom">
                        <path fill="currentColor" fill-opacity="1" d="M0,160L48,144C96,128,192,96,288,106.7C384,117,480,171,576,165.3C672,160,768,96,864,96C960,96,1056,160,1152,154.7C1248,149,1344,75,1392,37.3L1440,0L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
                    </svg>
                </div>

                <!-- Bride -->
                <section class="bg-white-black text-center" id="bride">
                    <h2 class="font-arabic py-4 m-0" style="font-size: 2rem;">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</h2>
                    <h2 class="font-esthetic py-4 m-0" style="font-size: 2rem;">Assalamualaikum Warahmatullahi Wabarakatuh</h2>
                    <p class="pb-4 px-3 m-0" style="font-size: 0.95rem;">${openingMessage}</p>

                    <div class="overflow-x-hidden pb-4">
                        <div class="position-relative">
                            <div class="position-absolute" style="top: 0%; right: 5%;">
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" class="opacity-50" data-time="500" data-class="animate-love" viewBox="0 0 16 16">
                                    <path d="m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15" />
                                </svg>
                            </div>

                            <div data-aos="fade-right" data-aos-duration="2000" class="pb-1">
                                <img src="/assets/images/placeholder.webp" data-src="/assets/images/groom-avatar.jpg" data-modal-src="/assets/images/groom.jpg" alt="Foto mempelai pria" onclick="undangan.guest.modal(this)" class="img-center-crop rounded-circle border border-3 border-light shadow my-4 mx-auto cursor-pointer">
                                <h2 class="font-esthetic m-0" style="font-size: 2.125rem;">Nama Wahyu Siapa</h2>
                                <p class="mt-3 mb-1" style="font-size: 1.25rem;">Putra ke-1</p>
                                <p class="mb-0" style="font-size: 0.95rem;">Bapak lorem ipsum</p>
                                <p class="mb-0" style="font-size: 0.95rem;">dan</p>
                                <p class="mb-0" style="font-size: 0.95rem;">Ibu lorem ipsum</p>
                            </div>

                            <div class="position-absolute" style="top: 90%; left: 5%;">
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" class="opacity-50" data-time="2000" data-class="animate-love" viewBox="0 0 16 16">
                                    <path d="m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15" />
                                </svg>
                            </div>
                        </div>

                        <h2 class="font-esthetic mt-4" style="font-size: 4.5rem;">&amp;</h2>

                        <div class="position-relative">
                            <div class="position-absolute" style="top: 0%; right: 5%;">
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" class="opacity-50" data-time="3000" data-class="animate-love" viewBox="0 0 16 16">
                                    <path d="m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15" />
                                </svg>
                            </div>

                            <div data-aos="fade-left" data-aos-duration="2000" class="pb-1">
                                <img src="/assets/images/placeholder.webp" data-src="/assets/images/bride-avatar.jpg" data-modal-src="/assets/images/bride.jpg" alt="Foto mempelai wanita" onclick="undangan.guest.modal(this)" class="img-center-crop rounded-circle border border-3 border-light shadow my-4 mx-auto cursor-pointer">
                                <h2 class="font-esthetic m-0" style="font-size: 2.125rem;">Nama Riski Siapa</h2>
                                <p class="mt-3 mb-1" style="font-size: 1.25rem;">Putri ke-2</p>
                                <p class="mb-0" style="font-size: 0.95rem;">Bapak lorem ipsum</p>
                                <p class="mb-0" style="font-size: 0.95rem;">dan</p>
                                <p class="mb-0" style="font-size: 0.95rem;">Ibu lorem ipsum</p>
                            </div>

                            <div class="position-absolute" style="top: 90%; left: 5%;">
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" class="opacity-50" data-time="2500" data-class="animate-love" viewBox="0 0 16 16">
                                    <path d="m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Wave Separator -->
                <div class="svg-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" class="color-theme-svg no-gap-bottom">
                        <path fill="currentColor" fill-opacity="1" d="M0,192L40,181.3C80,171,160,149,240,149.3C320,149,400,171,480,165.3C560,160,640,128,720,128C800,128,880,160,960,186.7C1040,213,1120,235,1200,218.7C1280,203,1360,149,1400,122.7L1440,96L1440,0L1400,0C1360,0,1280,0,1200,0C1120,0,1040,0,960,0C880,0,800,0,720,0C640,0,560,0,480,0C400,0,320,0,240,0C160,0,80,0,40,0L0,0Z"></path>
                    </svg>
                </div>

                <!-- Firman Allah Subhanahu Wa Ta'ala -->
                <section class="bg-light-dark pt-2 pb-4">
                    <div class="container text-center">
                        <h2 class="font-esthetic pt-2 pb-1 m-0" style="font-size: 2rem;">Allah Subhanahu Wa Ta'ala berfirman</h2>

                        <div class="bg-theme-auto mt-4 p-3 shadow rounded-4" data-aos="fade-down" data-aos-duration="2000">
                            <p class="p-1 mb-2" style="font-size: 0.95rem;">Dan segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat (kebesaran Allah).</p>
                            <p class="m-0 p-0 text-theme-auto" style="font-size: 0.95rem;">QS. Adh-Dhariyat: 49</p>
                        </div>

                        <div class="bg-theme-auto mt-4 p-3 shadow rounded-4" data-aos="fade-down" data-aos-duration="2000">
                            <p class="p-1 mb-2" style="font-size: 0.95rem;">dan sesungguhnya Dialah yang menciptakan pasangan laki-laki dan perempuan,</p>
                            <p class="m-0 p-0 text-theme-auto" style="font-size: 0.95rem;">QS. An-Najm: 45</p>
                        </div>
                    </div>
                </section>

                <!-- Love Story -->
                <section class="bg-light-dark pt-2 pb-4">
                    <div class="container">
                        <div class="bg-theme-auto rounded-5 shadow p-3">
                            <h2 class="font-esthetic text-center py-2 mb-2" style="font-size: 2.125rem;">Kisah Cinta</h2>

                            <div id="video-love-stroy" class="position-relative rounded-4 mb-2 pb-0 overflow-hidden bg-black" data-src="/assets/video/love-story.mp4" data-vid-class="w-100 d-block rounded-4 shadow-sm m-0 p-0 love-story-video"></div>

                            <div class="position-relative">
                                <div class="position-absolute d-flex justify-content-center align-items-center top-50 start-50 translate-middle w-100 h-100 bg-overlay-auto z-3" style="opacity: 100%; background-color: unset;">
                                    <button class="btn btn-outline-auto btn-sm rounded-4 shadow-sm" onclick="undangan.guest.showStory(this.parentNode)"><i class="fa-solid fa-heart fa-bounce me-2"></i>Lihat Story</button>
                                </div>

                                <div class="overflow-y-scroll overflow-x-hidden p-2 with-scrollbar" style="height: 15rem;">
                                    <div class="row">
                                        <div class="col-auto position-relative">
                                            <p class="position-relative d-flex justify-content-center align-items-center bg-theme-auto border border-secondary border-2 opacity-100 rounded-circle m-0 p-0 z-1" style="width: 2rem; height: 2rem;">1</p>
                                            <hr class="position-absolute top-0 start-50 translate-middle-x border border-secondary h-100 z-0 opacity-100 m-0 rounded-4 shadow-none">
                                        </div>
                                        <div class="col mt-1 mb-3 ps-0">
                                            <p class="fw-bold mb-2">💼 Awal Pertemuan Sederhana</p>
                                            <p class="small mb-0">Pada Januari 2025, pertemuan profesional yang penuh adab menjadi awal kisah kami. Tanpa disangka, kekaguman diam-diam itu tumbuh seiring waktu dengan menjaga batas dan niat yang baik.</p>
                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-auto position-relative">
                                            <p class="position-relative d-flex justify-content-center align-items-center bg-theme-auto border border-secondary border-2 opacity-100 rounded-circle m-0 p-0 z-1" style="width: 2rem; height: 2rem;">2</p>
                                            <hr class="position-absolute top-0 start-50 translate-middle-x border border-secondary h-100 z-0 opacity-100 m-0 rounded-4 shadow-none">
                                        </div>
                                        <div class="col mt-1 mb-3 ps-0">
                                            <p class="fw-bold mb-2">💞 Benih Cinta dalam Ujian</p>
                                            <p class="small mb-0">Ketika ujian datang, ketenangan dan kesamaan visi keimanan membuat kami yakin untuk melangkah dengan niat yang jelas dan doa istikharah.</p>
                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col-auto position-relative">
                                            <p class="position-relative d-flex justify-content-center align-items-center bg-theme-auto border border-secondary border-2 opacity-100 rounded-circle m-0 p-0 z-1" style="width: 2rem; height: 2rem;">3</p>
                                            <hr class="position-absolute top-0 start-50 translate-middle-x border border-secondary h-100 z-0 opacity-100 m-0 rounded-4 shadow-none">
                                        </div>
                                        <div class="col mt-1 mb-3 ps-0">
                                            <p class="fw-bold mb-2">💍 Langkah Menuju Ridha Allah</p>
                                            <p class="small mb-0">Dengan restu kedua keluarga dan niat tulus, ${couple} melangkah menuju pernikahan yang diridhai Allah SWT.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Wave Separator -->
                <div class="svg-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" class="color-theme-svg no-gap-bottom">
                        <path fill="currentColor" fill-opacity="1" d="M0,96L30,106.7C60,117,120,139,180,154.7C240,171,300,181,360,186.7C420,192,480,192,540,181.3C600,171,660,149,720,154.7C780,160,840,192,900,208C960,224,1020,224,1080,208C1140,192,1200,160,1260,138.7C1320,117,1380,107,1410,101.3L1440,96L1440,320L1410,320C1380,320,1320,320,1260,320C1200,320,1140,320,1080,320C1020,320,960,320,900,320C840,320,780,320,720,320C660,320,600,320,540,320C480,320,420,320,360,320C300,320,240,320,180,320C120,320,60,320,30,320L0,320Z"></path>
                    </svg>
                </div>

                <!-- Wedding Date -->
                <section class="bg-white-black pb-2" id="wedding-date">
                    <div class="container text-center">
                        <h2 class="font-esthetic py-4 m-0" style="font-size: 2.25rem;">Moment Bahagia</h2>

                        <div class="border rounded-pill shadow py-2 px-4 mt-2 mb-4">
                            <div class="row justify-content-center">
                                <div class="col-3 p-1"><p class="d-inline m-0 p-0" style="font-size: 1.25rem;" id="day">0</p><small class="ms-1 me-0 my-0 p-0 d-inline">Hari</small></div>
                                <div class="col-3 p-1"><p class="d-inline m-0 p-0" style="font-size: 1.25rem;" id="hour">0</p><small class="ms-1 me-0 my-0 p-0 d-inline">Jam</small></div>
                                <div class="col-3 p-1"><p class="d-inline m-0 p-0" style="font-size: 1.25rem;" id="minute">0</p><small class="ms-1 me-0 my-0 p-0 d-inline">Menit</small></div>
                                <div class="col-3 p-1"><p class="d-inline m-0 p-0" style="font-size: 1.25rem;" id="second">0</p><small class="ms-1 me-0 my-0 p-0 d-inline">Detik</small></div>
                            </div>
                        </div>

                        <p class="py-2 m-0" style="font-size: 0.95rem;">Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta'ala, insyaAllah kami akan menyelenggarakan acara:</p>

                        <div class="position-relative">
                            <div class="position-absolute" style="top: 0%; right: 5%;">
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" class="opacity-50" data-time="3000" data-class="animate-love" viewBox="0 0 16 16">
                                    <path d="m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15" />
                                </svg>
                            </div>
                        </div>

                        <div class="overflow-x-hidden">
                            <div class="py-2" data-aos="fade-right" data-aos-duration="1500">
                                <h2 class="font-esthetic m-0 py-2" style="font-size: 2rem;">Akad</h2>
                                <p style="font-size: 0.95rem;">${timeLabel}</p>
                            </div>

                            <div class="py-2" data-aos="fade-left" data-aos-duration="1500">
                                <h2 class="font-esthetic m-0 py-2" style="font-size: 2rem;">Resepsi</h2>
                                <p style="font-size: 0.95rem;">Pukul 13.00 WIB - Selesai</p>
                            </div>
                        </div>

                        <p class="py-2 m-0" style="font-size: 0.95rem;">Demi kehangatan bersama, kami memohon kesediaan Anda untuk mengenakan dress code berikut:</p>

                        <div class="position-relative">
                            <div class="position-absolute" style="top: 0%; left: 5%;">
                                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" class="opacity-50" data-time="2000" data-class="animate-love" viewBox="0 0 16 16">
                                    <path d="m8 2.748-.717-.737C5.6.281 2.514.878 1.4 3.053c-.523 1.023-.641 2.5.314 4.385.92 1.815 2.834 3.989 6.286 6.357 3.452-2.368 5.365-4.542 6.286-6.357.955-1.886.838-3.362.314-4.385C13.486.878 10.4.28 8.717 2.01zM8 15C-7.333 4.868 3.279-3.04 7.824 1.143q.09.083.176.171a3 3 0 0 1 .176-.17C12.72-3.042 23.333 4.867 8 15" />
                                </svg>
                            </div>
                        </div>

                        <div class="py-2" data-aos="fade-down" data-aos-duration="1500">
                            <div class="d-flex justify-content-center align-items-center mb-3">
                                <div class="shadow rounded-circle border border-secondary" style="width: 3rem; height: 3rem; background-color: white;"></div>
                                <div class="shadow rounded-circle border border-secondary" style="width: 3rem; height: 3rem; background-color: aquamarine; margin-left: -1rem;"></div>
                                <div class="shadow rounded-circle border border-secondary" style="width: 3rem; height: 3rem; background-color: limegreen; margin-left: -1rem;"></div>
                            </div>
                            <p style="font-size: 0.95rem;">Busana batik dan bersepatu.</p>
                        </div>

                        <div class="py-2 mt-2" data-aos="fade-down" data-aos-duration="1500">
                            <div class="bg-theme-auto rounded-4 shadow p-3 mx-1 maps-location-card">
                                <p class="text-uppercase fw-semibold mb-1 maps-kicker" style="font-size: 0.72rem; letter-spacing: 0.18em;">
                                    <i class="fa-solid fa-location-dot me-1"></i>Lokasi Acara
                                </p>
                                ${locationName ? `<h3 class="font-esthetic mb-1 mt-1" style="font-size: 1.85rem;">${locationName}</h3>` : ""}
                                <p id="venue-address" class="mb-3 px-1" style="font-size: 0.88rem; line-height: 1.55;">${address}</p>

                                ${
                                  mapsQuery
                                    ? `<div class="maps-embed-frame rounded-4 overflow-hidden mb-3">
                                        <iframe src="${mapsEmbedUrl}" title="Peta Lokasi ${locationName || couple}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
                                    </div>`
                                    : ""
                                }

                                <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-maps-primary w-100 rounded-pill shadow py-2 px-4 fw-semibold">
                                    <i class="fa-solid fa-map-location-dot me-2"></i>Buka Lokasi di Google Maps
                                    <i class="fa-solid fa-arrow-up-right-from-square ms-2" style="font-size: 0.8em;"></i>
                                </a>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Gallery -->
                <section class="bg-white-black pb-5 pt-3" id="gallery">
                    <div class="container">
                        <div class="border rounded-5 shadow p-3">
                            <h2 class="font-esthetic text-center py-2 m-0" style="font-size: 2.25rem;">Galeri</h2>

                            <div id="carousel-image-one" data-aos="fade-up" data-aos-duration="1500" class="carousel slide mt-4" data-bs-ride="carousel">
                                <div class="carousel-indicators">
                                    <button type="button" data-bs-target="#carousel-image-one" data-bs-slide-to="0" class="active" aria-current="true" aria-label="Slide 1"></button>
                                    <button type="button" data-bs-target="#carousel-image-one" data-bs-slide-to="1" aria-label="Slide 2"></button>
                                    <button type="button" data-bs-target="#carousel-image-one" data-bs-slide-to="2" aria-label="Slide 3"></button>
                                    <button type="button" data-bs-target="#carousel-image-one" data-bs-slide-to="3" aria-label="Slide 4"></button>
                                    <button type="button" data-bs-target="#carousel-image-one" data-bs-slide-to="4" aria-label="Slide 5"></button>
                                </div>
                                <div class="carousel-inner rounded-4">
                                    <div class="carousel-item active">
                                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/couple-outdoor.jpg" alt="Momen pasangan outdoor" class="d-block img-fluid cursor-pointer gallery-focus-outdoor" onclick="undangan.guest.modal(this)">
                                    </div>
                                    <div class="carousel-item">
                                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/couple-studio.jpg" alt="Momen pasangan di studio" class="d-block img-fluid cursor-pointer gallery-focus-studio" onclick="undangan.guest.modal(this)">
                                    </div>
                                    <div class="carousel-item">
                                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/couple-pose.jpg" alt="Pose ceria pasangan" class="d-block img-fluid cursor-pointer gallery-focus-studio" onclick="undangan.guest.modal(this)">
                                    </div>
                                    <div class="carousel-item">
                                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/groom.jpg" alt="Potret mempelai pria" class="d-block img-fluid cursor-pointer gallery-focus-studio" onclick="undangan.guest.modal(this)">
                                    </div>
                                    <div class="carousel-item">
                                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/bride.jpg" alt="Potret mempelai wanita" class="d-block img-fluid cursor-pointer gallery-focus-studio" onclick="undangan.guest.modal(this)">
                                    </div>
                                </div>
                                <button class="carousel-control-prev" type="button" data-bs-target="#carousel-image-one" data-bs-slide="prev">
                                    <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                                    <span class="visually-hidden">Previous</span>
                                </button>
                                <button class="carousel-control-next" type="button" data-bs-target="#carousel-image-one" data-bs-slide="next">
                                    <span class="carousel-control-next-icon" aria-hidden="true"></span>
                                    <span class="visually-hidden">Next</span>
                                </button>
                            </div>

                            <div id="carousel-image-two" data-aos="fade-up" data-aos-duration="1500" class="carousel slide mt-4" data-bs-ride="carousel">
                                <div class="carousel-indicators">
                                    <button type="button" data-bs-target="#carousel-image-two" data-bs-slide-to="0" class="active" aria-current="true" aria-label="Slide 1"></button>
                                    <button type="button" data-bs-target="#carousel-image-two" data-bs-slide-to="1" aria-label="Slide 2"></button>
                                    <button type="button" data-bs-target="#carousel-image-two" data-bs-slide-to="2" aria-label="Slide 3"></button>
                                    <button type="button" data-bs-target="#carousel-image-two" data-bs-slide-to="3" aria-label="Slide 4"></button>
                                </div>
                                <div class="carousel-inner rounded-4">
                                    <div class="carousel-item active">
                                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/photobooth-news.jpg" alt="Photobooth edisi Breaking News" class="d-block img-fluid cursor-pointer" onclick="undangan.guest.modal(this)">
                                    </div>
                                    <div class="carousel-item">
                                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/photobooth-cinema.jpg" alt="Photobooth edisi 90s Cinema" class="d-block img-fluid cursor-pointer" onclick="undangan.guest.modal(this)">
                                    </div>
                                    <div class="carousel-item">
                                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/photobooth-baseball.jpg" alt="Photobooth edisi Blue Star" class="d-block img-fluid cursor-pointer" onclick="undangan.guest.modal(this)">
                                    </div>
                                    <div class="carousel-item">
                                        <img src="/assets/images/placeholder.webp" data-src="/assets/images/photobooth-collage.jpg" alt="Kolase momen photobooth" class="d-block img-fluid cursor-pointer gallery-focus-center" onclick="undangan.guest.modal(this)">
                                    </div>
                                </div>
                                <button class="carousel-control-prev" type="button" data-bs-target="#carousel-image-two" data-bs-slide="prev">
                                    <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                                    <span class="visually-hidden">Previous</span>
                                </button>
                                <button class="carousel-control-next" type="button" data-bs-target="#carousel-image-two" data-bs-slide="next">
                                    <span class="carousel-control-next-icon" aria-hidden="true"></span>
                                    <span class="visually-hidden">Next</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Wave Separator -->
                <div class="svg-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" class="color-theme-svg no-gap-bottom">
                        <path fill="currentColor" fill-opacity="1" d="M0,96L30,106.7C60,117,120,139,180,154.7C240,171,300,181,360,186.7C420,192,480,192,540,181.3C600,171,660,149,720,154.7C780,160,840,192,900,208C960,224,1020,224,1080,208C1140,192,1200,160,1260,138.7C1320,117,1380,107,1410,101.3L1440,96L1440,0L1410,0C1380,0,1320,0,1260,0C1200,0,1140,0,1080,0C1020,0,960,0,900,0C840,0,780,0,720,0C660,0,600,0,540,0C480,0,420,0,360,0C300,0,240,0,180,0C120,0,60,0,30,0L0,0Z"></path>
                    </svg>
                </div>

                <!-- Love Gift -->
                <section class="bg-light-dark pb-3">
                    <div class="container text-center">
                        <h2 class="font-esthetic pt-3 mb-4" style="font-size: 2.25rem;">Love Gift</h2>
                        <p class="mb-1" style="font-size: 0.95rem;">Dengan hormat, bagi Anda yang ingin memberikan tanda kasih kepada kami, dapat melalui:</p>

                        <div class="bg-theme-auto rounded-4 shadow p-3 mx-4 mt-4 text-start" data-aos="fade-up" data-aos-duration="2500">
                            <i class="fa-solid fa-money-bill-transfer"></i>
                            <p class="d-inline">Transfer</p>
                            <div class="d-flex justify-content-between align-items-center mt-2">
                                <p class="m-0 p-0" style="font-size: 0.95rem;"><i class="fa-regular fa-user fa-sm me-1"></i>Riski Siapa?</p>
                                <button class="btn btn-outline-auto btn-sm shadow-sm rounded-4 py-0" style="font-size: 0.75rem;" data-bs-toggle="collapse" data-bs-target="#collapseTf"><i class="fa-solid fa-circle-info fa-sm me-1"></i>Info</button>
                            </div>
                            <div class="collapse" id="collapseTf">
                                <hr class="my-2 py-1">
                                <p class="m-0" style="font-size: 0.9rem;"><i class="fa-solid fa-building-columns me-1"></i>Bank Central Asia</p>
                                <div class="d-flex justify-content-between align-items-center mt-2">
                                    <p class="m-0 p-0" style="font-size: 0.85rem;"><i class="fa-solid fa-credit-card me-1"></i>1234567891234</p>
                                    <button class="btn btn-outline-auto btn-sm shadow-sm rounded-4 py-0" style="font-size: 0.75rem;" data-copy="1234567891234" onclick="undangan.util.copy(this)"><i class="fa-solid fa-copy"></i></button>
                                </div>
                            </div>
                        </div>

                        <div class="bg-theme-auto rounded-4 shadow p-3 mx-4 mt-4 text-start" data-aos="fade-up" data-aos-duration="2500">
                            <i class="fa-solid fa-qrcode fa-lg"></i>
                            <p class="d-inline">Qris</p>
                            <div class="d-flex justify-content-between align-items-center mt-2">
                                <p class="m-0 p-0" style="font-size: 0.95rem;"><i class="fa-regular fa-user fa-sm me-1"></i>Wahyu Siapa?</p>
                                <button class="btn btn-outline-auto btn-sm shadow-sm rounded-4 py-0" style="font-size: 0.75rem;" data-bs-toggle="collapse" data-bs-target="#collapseQris"><i class="fa-solid fa-circle-info fa-sm me-1"></i>Info</button>
                            </div>
                            <div class="collapse" id="collapseQris">
                                <hr class="my-2 py-1">
                                <div class="d-flex justify-content-center align-items-center">
                                    <img src="/assets/images/placeholder.webp" data-src="/assets/images/donate.png" alt="donate" class="img-fluid rounded-3 mx-auto bg-white">
                                </div>
                            </div>
                        </div>

                        <div class="bg-theme-auto rounded-4 shadow p-3 mx-4 mt-4 text-start" data-aos="fade-up" data-aos-duration="2500">
                            <i class="fa-solid fa-gift fa-lg"></i>
                            <p class="d-inline">Gift</p>
                            <div class="d-flex justify-content-between align-items-center mt-2">
                                <p class="m-0 p-0" style="font-size: 0.95rem;"><i class="fa-regular fa-user fa-sm me-1"></i>Wahyu Siapa?</p>
                                <button class="btn btn-outline-auto btn-sm shadow-sm rounded-4 py-0" style="font-size: 0.75rem;" data-bs-toggle="collapse" data-bs-target="#collapseGift"><i class="fa-solid fa-circle-info fa-sm me-1"></i>Info</button>
                            </div>
                            <div class="collapse" id="collapseGift">
                                <hr class="my-2 py-1">
                                <div class="d-flex justify-content-between align-items-center mb-2">
                                    <p class="m-0 p-0" style="font-size: 0.85rem;"><i class="fa-solid fa-phone-volume me-1"></i>0812345678</p>
                                    <button class="btn btn-outline-auto btn-sm shadow-sm rounded-4 py-0" style="font-size: 0.75rem;" data-copy="0812345678" onclick="undangan.util.copy(this)"><i class="fa-solid fa-copy"></i></button>
                                </div>
                                <div class="d-flex justify-content-between align-items-center">
                                    <p class="my-0 p-0 text-truncate me-2" style="font-size: 0.85rem;"><i class="fa-solid fa-location-dot me-1"></i>${address}</p>
                                    <button class="btn btn-outline-auto btn-sm shadow-sm rounded-4 py-0" style="font-size: 0.75rem;" data-copy="${address}" onclick="undangan.util.copy(this)"><i class="fa-solid fa-copy"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- Wave Separator -->
                <div class="svg-wrapper">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320" class="color-theme-svg no-gap-bottom">
                        <path fill="currentColor" fill-opacity="1" d="M0,224L34.3,234.7C68.6,245,137,267,206,266.7C274.3,267,343,245,411,234.7C480,224,549,224,617,213.3C685.7,203,754,181,823,197.3C891.4,213,960,267,1029,266.7C1097.1,267,1166,213,1234,192C1302.9,171,1371,181,1406,186.7L1440,192L1440,320L1405.7,320C1371.4,320,1303,320,1234,320C1165.7,320,1097,320,1029,320C960,320,891,320,823,320C754.3,320,686,320,617,320C548.6,320,480,320,411,320C342.9,320,274,320,206,320C137.1,320,69,320,34,320L0,320Z"></path>
                    </svg>
                </div>

                <!-- End Of Invitation -->
                <section class="bg-white-black py-2 no-gap-bottom end-of-invitation">
                    <div class="container text-center">
                        <p class="pb-2 pt-4" style="font-size: 0.95rem;">Terima kasih atas perhatian dan doa restu Anda, yang menjadi kebahagiaan serta kehormatan besar bagi kami.</p>
                        <h2 class="font-esthetic" style="font-size: 2rem;">Wassalamualaikum Warahmatullahi Wabarakatuh</h2>
                        <h2 class="font-arabic pt-4" style="font-size: 2rem;">اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَۙ</h2>
                    </div>
                </section>
            </main>

            <!-- Navbar Bottom -->
            <nav class="navbar navbar-expand sticky-bottom rounded-top-4 border-top p-0" id="navbar-menu">
                <ul class="navbar-nav nav-justified w-100 align-items-center">
                    <li class="nav-item"><a class="nav-link" href="#home"><i class="fa-solid fa-house"></i><span class="d-block" style="font-size: 0.7rem;">Home</span></a></li>
                    <li class="nav-item"><a class="nav-link" href="#bride"><i class="fa-solid fa-user-group"></i><span class="d-block" style="font-size: 0.7rem;">Mempelai</span></a></li>
                    <li class="nav-item"><a class="nav-link" href="#wedding-date"><i class="fa-solid fa-calendar-check"></i><span class="d-block" style="font-size: 0.7rem;">Tanggal</span></a></li>
                    <li class="nav-item"><a class="nav-link" href="#gallery"><i class="fa-solid fa-images"></i><span class="d-block" style="font-size: 0.7rem;">Galeri</span></a></li>
                </ul>
            </nav>
        </div>
    </div>

    <!-- Welcome Page -->
    <div class="loading-page bg-white-black" id="welcome" style="opacity: 0;">
        <div class="d-flex justify-content-center align-items-center vh-100 overflow-y-auto">
            <div class="invitation-cover d-flex flex-column text-center">
                <h2 class="font-esthetic mb-4" style="font-size: 2.25rem;">Undangan Pernikahan</h2>
                ${coverImgTag}
                <h2 class="font-esthetic mb-4" style="font-size: 2.25rem;">${couple}</h2>
                ${guestBlock}
                <button type="button" class="btn btn-light shadow rounded-4 mt-3 mx-auto" onclick="undangan.guest.open(this)"><i class="fa-solid fa-envelope-open fa-bounce me-2"></i>Buka Undangan</button>
            </div>
        </div>
    </div>

    <!-- Button Group -->
    <div class="d-flex position-fixed flex-column" style="bottom: 10vh; right: 2vh; z-index: 1030;">
        <button type="button" id="button-music" class="btn bg-light-dark border btn-sm rounded-circle d-none btn-transparent shadow-sm mt-3" aria-label="Change audio" data-offline-disabled="false">
            <i class="fa-solid fa-circle-pause spin-button"></i>
        </button>
    </div>

    <!-- Loading Page -->
    <div class="loading-page bg-white-black" id="loading" style="opacity: 1;">
        <div class="d-flex justify-content-center align-items-center vh-100 overflow-y-auto">
            <div class="d-flex flex-column width-loading text-center">
                <img src="/assets/images/placeholder.webp" data-src="/assets/images/icon-192x192.png" fetchpriority="high" class="img-fluid mb-3 mx-auto object-fit-cover opacity-0" alt="icon" style="width: 3.5rem; height: 3.5rem;">
                <div class="progress" role="progressbar" style="height: 0.5rem;" aria-label="progress bar">
                    <div class="progress-bar" id="progress-bar" style="width: 0%"></div>
                </div>
                <small class="d-none mt-1 text-theme-auto" id="progress-info" style="font-size: 0.8rem;">Booting application...</small>
                <noscript><small class="mt-1 text-danger">Sorry, this invitation requires javascript to work</small></noscript>
            </div>
        </div>
    </div>

    <!-- Modal Image -->
    <div class="modal fade" id="modal-image" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content rounded-4 border border-0">
                <div class="modal-body p-0">
                    <div class="d-flex position-absolute top-0 end-0">
                        <a class="btn d-flex justify-content-center align-items-center bg-overlay-auto p-2 m-1 rounded-circle border shadow-sm z-1" role="button" target="_blank" href="/assets/images/placeholder.webp" id="button-modal-click">
                            <i class="fa-solid fa-arrow-up-right-from-square" style="width: 1em !important;"></i>
                        </a>
                        <button class="btn d-flex justify-content-center align-items-center bg-overlay-auto p-2 m-1 rounded-circle border shadow-sm z-1" id="button-modal-download">
                            <i class="fa-solid fa-download" style="width: 1em !important;"></i>
                        </button>
                        <button class="btn d-flex justify-content-center align-items-center bg-overlay-auto p-2 m-1 rounded-circle border shadow-sm z-1" data-bs-dismiss="modal">
                            <i class="fa-solid fa-circle-xmark" style="width: 1em !important;"></i>
                        </button>
                    </div>
                    <img src="/assets/images/placeholder.webp" class="img-fluid w-100 rounded-4 cursor-pointer" alt="image" id="show-modal-image">
                </div>
            </div>
        </div>
    </div>
</body>

</html>`;
}

export function renderGuestDashboardHtml(
  tpl: InvitationTemplate,
  origin: string
): string {
  const title = escapeHtml(tpl.title);
  const formattedDate = escapeHtml(formatIndonesianDate(tpl.event_date));
  const location = escapeHtml(tpl.location);
  const { url: coverUrl } = resolveCoverImage(tpl.cover_image, origin);
  const safeCover = escapeHtml(coverUrl);
  const invitationBaseUrl = `${origin}/u/${tpl.slug}`;
  const maxRows = 500;

  return `<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Dashboard Tamu Undangan &mdash; ${title}</title>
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
    <header class="bg-gradient-to-r from-keraton-deep via-keraton-maroon to-keraton-deep text-amber-50 border-b-2 border-keraton-gold shadow-md">
        <div class="max-w-5xl mx-auto px-4 py-5 flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-3.5">
                <img src="${safeCover}" alt="${title}" class="h-14 w-14 rounded-full object-cover border-2 border-keraton-gold shadow" onerror="this.src='/assets/images/couple-cover.jpg'">
                <div>
                    <p class="text-[11px] uppercase tracking-[0.22em] text-amber-200/90">Dashboard Tamu Undangan</p>
                    <h1 class="font-script text-3xl sm:text-4xl leading-none text-amber-100 mt-0.5">${title}</h1>
                    <p class="text-xs text-amber-100/80 mt-1">${formattedDate} &middot; ${location}</p>
                </div>
            </div>
            <a href="${escapeHtml(invitationBaseUrl)}" target="_blank" rel="noopener noreferrer" class="rounded-full border border-keraton-gold/80 bg-keraton-deep/60 px-4 py-2 text-xs font-semibold text-amber-100 hover:bg-keraton-gold hover:text-keraton-deep transition">
                Lihat Undangan
            </a>
        </div>
    </header>

    <main class="max-w-5xl mx-auto px-4 py-6 space-y-6">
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

        <section class="rounded-2xl border border-keraton-gold/75 bg-keraton-ivory p-5 sm:p-6 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                    <h2 class="font-serif text-2xl font-bold text-keraton-maroon">Kelola &amp; Generate Tamu</h2>
                    <p class="text-xs text-keraton-ink/75 mt-0.5">Tambahkan tamu satu per satu atau tempel banyak nama sekaligus. Link undangan otomatis siap dibagikan.</p>
                </div>
                <div class="inline-flex rounded-full border border-keraton-gold/70 bg-keraton-parchment p-1 text-xs font-semibold">
                    <button type="button" id="tab-single" class="rounded-full bg-keraton-maroon text-amber-50 px-3.5 py-1.5 transition">Tambah Satuan</button>
                    <button type="button" id="tab-bulk" class="rounded-full text-keraton-maroon px-3.5 py-1.5 hover:bg-white/60 transition">Tambah Massal</button>
                </div>
            </div>

            <form id="single-form" class="space-y-3">
                <div class="grid gap-3 sm:grid-cols-12 items-end">
                    <div class="sm:col-span-5">
                        <label for="single-name" class="block text-xs font-semibold mb-1">Nama Tamu <span class="text-red-700">*</span></label>
                        <input id="single-name" type="text" maxlength="120" placeholder="Contoh: Bapak Budi Santoso &amp; Keluarga" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-3.5 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20">
                    </div>
                    <div class="sm:col-span-4">
                        <label for="single-phone" class="block text-xs font-semibold mb-1">No. WhatsApp (Opsional)</label>
                        <input id="single-phone" type="tel" maxlength="25" placeholder="081234567890 atau 62812..." class="w-full rounded-xl border border-keraton-gold/70 bg-white px-3.5 py-2.5 text-sm focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20">
                    </div>
                    <div class="sm:col-span-3">
                        <button type="submit" class="w-full rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-4 py-2.5 text-sm font-semibold text-amber-50 shadow hover:brightness-110 transition">+ Simpan &amp; Generate</button>
                    </div>
                </div>
                <div id="instant-preview" class="hidden rounded-xl border border-keraton-gold/60 bg-keraton-parchment/80 p-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div class="min-w-0 flex-1">
                        <p class="text-[11px] font-semibold uppercase tracking-wider text-keraton-maroon">Link Undangan Siap Pakai</p>
                        <a id="instant-link" href="#" target="_blank" rel="noopener noreferrer" class="block text-xs text-keraton-ink font-medium hover:underline break-all mt-0.5"></a>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button type="button" id="btn-instant-copy" class="rounded-full bg-keraton-maroon border border-keraton-gold px-3 py-1.5 text-xs font-semibold text-amber-50 hover:bg-keraton-deep transition">Salin Link</button>
                        <a id="btn-instant-wa" href="#" target="_blank" rel="noopener noreferrer" class="rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition">Kirim WA</a>
                    </div>
                </div>
            </form>

            <div id="bulk-panel" class="hidden space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-keraton-ink/80">
                    <p>Tulis <strong>satu tamu per baris</strong>. Format nomor WA opsional: <code class="px-1.5 py-0.5 rounded bg-keraton-parchment">Nama | 628xxx</code></p>
                    <span id="line-counter" class="rounded-full bg-keraton-parchment border border-keraton-gold/60 px-2.5 py-0.5 font-semibold text-keraton-maroon">0 / ${maxRows} baris</span>
                </div>
                <textarea id="guest-list" rows="5" placeholder="Bapak Budi Santoso | 6281234567890&#10;Ibu Siti Aminah &amp; Keluarga | 085712345678&#10;Rina &amp; Partner" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-3 text-sm leading-relaxed focus:border-keraton-maroon focus:outline-none focus:ring-2 focus:ring-keraton-maroon/20"></textarea>
                <div class="flex flex-wrap items-center gap-2.5">
                    <button type="button" id="btn-generate" class="rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-5 py-2 text-xs sm:text-sm font-semibold text-amber-50 shadow hover:brightness-110 transition">+ Tambahkan &amp; Generate Link</button>
                    <button type="button" id="btn-clear-input" class="rounded-full border border-keraton-ink/25 bg-white px-4 py-2 text-xs font-semibold text-keraton-ink hover:bg-keraton-parchment transition">Kosongkan Kotak Teks</button>
                </div>
            </div>

            <details class="mt-4 rounded-xl border border-keraton-gold/50 bg-white/80 px-4 py-3">
                <summary class="cursor-pointer text-xs font-semibold text-keraton-maroon select-none">Atur Template Pesan WhatsApp (Tersimpan Otomatis)</summary>
                <div class="mt-3">
                    <label for="wa-template" class="block text-xs text-keraton-ink/75 mb-1.5">Gunakan <code>{nama}</code> untuk nama tamu dan <code>{link}</code> untuk link undangan unik.</label>
                    <textarea id="wa-template" rows="5" class="w-full rounded-lg border border-keraton-gold/60 bg-white px-3 py-2 text-xs leading-relaxed focus:border-keraton-maroon focus:outline-none">Assalamualaikum Warahmatullahi Wabarakatuh.

Kepada Yth. {nama},
Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara ${title}.

Silakan buka undangan digital kami melalui tautan berikut:
{link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu. Terima kasih.</textarea>
                </div>
            </details>

            <div id="generator-error" class="hidden mt-3 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-800"></div>
        </section>

        <section class="rounded-2xl border border-keraton-gold/75 bg-keraton-ivory p-5 sm:p-6 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-keraton-gold/40">
                <div>
                    <h2 class="font-serif text-2xl font-bold text-keraton-maroon">Daftar Tamu Undangan</h2>
                    <p id="result-summary" class="text-xs text-keraton-ink/75 mt-0.5">Belum ada tamu ditambahkan.</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <button type="button" id="btn-copy-all" class="rounded-full bg-keraton-maroon border border-keraton-gold px-3.5 py-1.5 text-xs font-semibold text-amber-50 hover:bg-keraton-deep transition disabled:opacity-40">Salin Semua Link</button>
                    <button type="button" id="btn-export-text" class="rounded-full border border-keraton-gold bg-white px-3.5 py-1.5 text-xs font-semibold text-keraton-maroon hover:bg-keraton-parchment transition disabled:opacity-40">Salin Backup Daftar</button>
                    <button type="button" id="btn-clear-all" class="rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white transition disabled:opacity-40">Hapus Semua</button>
                </div>
            </div>

            <div class="mt-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                <input id="search-guest" type="search" placeholder="Cari nama tamu atau nomor WA..." class="w-full sm:max-w-xs rounded-full border border-keraton-gold/65 bg-white px-4 py-2 text-xs focus:border-keraton-maroon focus:outline-none">
                <div class="inline-flex rounded-full border border-keraton-gold/60 bg-keraton-parchment p-1 text-xs font-semibold self-start">
                    <button type="button" data-filter="all" class="filter-btn rounded-full bg-keraton-maroon text-amber-50 px-3 py-1 transition">Semua</button>
                    <button type="button" data-filter="pending" class="filter-btn rounded-full text-keraton-maroon px-3 py-1 transition">Belum Dikirim</button>
                    <button type="button" data-filter="sent" class="filter-btn rounded-full text-keraton-maroon px-3 py-1 transition">Sudah Dikirim</button>
                </div>
            </div>

            <div id="empty-state" class="py-10 text-center text-sm text-keraton-ink/65">Daftar tamu masih kosong. Silakan tambahkan nama tamu di atas untuk langsung membuat link undangan.</div>
            <div id="result-list" class="mt-4 space-y-3"></div>
        </section>
    </main>

    <script>
        (() => {
            const SLUG = ${JSON.stringify(tpl.slug)};
            const BASE_URL = ${JSON.stringify(invitationBaseUrl)};
            const MAX_ROWS = ${maxRows};
            const STORAGE_KEY = 'undangan_guests_' + SLUG;
            const WA_TEMPLATE_KEY = 'undangan_wa_template_' + SLUG;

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
                let digits = String(raw).replace(/\\D/g, '');
                if (digits.startsWith('0')) digits = '62' + digits.slice(1);
                return digits;
            }
            function parseLines(rawText) {
                return rawText.split(/\\r?\\n/).map((l) => l.trim()).filter((l) => l.length > 0);
            }
            function buildGuestLink(name) {
                return BASE_URL + '?to=' + encodeURIComponent(name);
            }
            function buildWhatsappUrl(name, link, phone) {
                const template = waTemplateInput.value.trim() || 'Kepada Yth. {nama}, silakan buka undangan kami di: {link}';
                const msg = encodeURIComponent(template.replace(/\\{nama\\}/g, name).replace(/\\{link\\}/g, link));
                return phone ? 'https://wa.me/' + phone + '?text=' + msg : 'https://wa.me/?text=' + msg;
            }
            function createId() {
                return Date.now() + '_' + Math.random().toString(36).slice(2, 8);
            }
            function saveState() {
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(guests)); } catch {}
            }
            function loadState() {
                try {
                    const savedTemplate = localStorage.getItem(WA_TEMPLATE_KEY);
                    if (savedTemplate && savedTemplate.trim() !== '') waTemplateInput.value = savedTemplate;
                    const raw = localStorage.getItem(STORAGE_KEY);
                    if (!raw) return;
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        guests = parsed.filter((i) => i && typeof i.name === 'string' && i.name.trim() !== '').slice(0, MAX_ROWS)
                            .map((i) => ({ id: String(i.id || createId()), name: i.name.trim().slice(0, 120), phone: sanitizePhone(i.phone || ''), sent: Boolean(i.sent) }));
                    }
                } catch { guests = []; }
            }
            function showError(m) { errorEl.textContent = m; errorEl.classList.remove('hidden'); }
            function hideError() { errorEl.textContent = ''; errorEl.classList.add('hidden'); }
            function updateCounter() {
                const count = parseLines(textarea.value).length;
                counterEl.textContent = count + ' / ' + MAX_ROWS + ' baris';
            }
            async function copyText(text, button, doneLabel = 'Tersalin!') {
                try { await navigator.clipboard.writeText(text); } catch {
                    const h = document.createElement('textarea'); h.value = text; h.style.position = 'fixed'; h.style.opacity = '0';
                    document.body.appendChild(h); h.select(); document.execCommand('copy'); h.remove();
                }
                const orig = button.textContent; button.textContent = doneLabel; button.disabled = true;
                setTimeout(() => { button.textContent = orig; button.disabled = false; }, 1500);
            }
            function updateInstantPreview() {
                const name = singleNameInput.value.trim().slice(0, 120);
                if (!name) { instantPreview.classList.add('hidden'); return; }
                const phone = sanitizePhone(singlePhoneInput.value);
                const link = buildGuestLink(name);
                instantLink.href = link;
                instantLink.textContent = link;
                btnInstantWa.href = buildWhatsappUrl(name, link, phone);
                instantPreview.classList.remove('hidden');
            }
            function updateStats() {
                const total = guests.length;
                const sent = guests.filter((g) => g.sent).length;
                statTotal.textContent = String(total);
                statSent.textContent = String(sent);
                statPending.textContent = String(total - sent);
                btnCopyAll.disabled = total === 0;
                btnExportText.disabled = total === 0;
                btnClearAll.disabled = total === 0;
            }
            function renderGuests() {
                updateStats();
                resultList.replaceChildren();
                const q = searchInput.value.trim().toLowerCase();
                const filtered = guests.filter((g) => {
                    if (currentFilter === 'sent' && !g.sent) return false;
                    if (currentFilter === 'pending' && g.sent) return false;
                    if (q && !g.name.toLowerCase().includes(q) && !g.phone.includes(q)) return false;
                    return true;
                });
                if (guests.length === 0) {
                    resultSummary.textContent = 'Belum ada tamu ditambahkan.';
                    emptyState.classList.remove('hidden');
                    return;
                }
                resultSummary.textContent = 'Menampilkan ' + filtered.length + ' dari ' + guests.length + ' tamu.';
                if (filtered.length === 0) { emptyState.classList.remove('hidden'); return; }
                emptyState.classList.add('hidden');

                filtered.forEach((guest, index) => {
                    const card = document.createElement('div');
                    card.className = 'rounded-xl border border-keraton-gold/55 bg-white p-3.5 shadow-xs';
                    if (editingId === guest.id) {
                        const editWrap = document.createElement('div');
                        editWrap.className = 'grid gap-2.5 sm:grid-cols-12 items-end';
                        const nameCol = document.createElement('div'); nameCol.className = 'sm:col-span-5';
                        const nameField = document.createElement('input'); nameField.type = 'text'; nameField.maxLength = 120; nameField.value = guest.name;
                        nameField.className = 'w-full rounded-lg border border-keraton-gold bg-keraton-ivory/40 px-3 py-1.5 text-sm';
                        nameCol.append(nameField);
                        const phoneCol = document.createElement('div'); phoneCol.className = 'sm:col-span-4';
                        const phoneField = document.createElement('input'); phoneField.type = 'tel'; phoneField.maxLength = 25; phoneField.value = guest.phone;
                        phoneField.className = 'w-full rounded-lg border border-keraton-gold bg-keraton-ivory/40 px-3 py-1.5 text-sm';
                        phoneCol.append(phoneField);
                        const btnCol = document.createElement('div'); btnCol.className = 'sm:col-span-3 flex gap-2';
                        const saveBtn = document.createElement('button'); saveBtn.type = 'button';
                        saveBtn.className = 'flex-1 rounded-full bg-keraton-maroon px-3 py-1.5 text-xs font-semibold text-amber-50'; saveBtn.textContent = 'Simpan';
                        saveBtn.addEventListener('click', () => {
                            const updated = nameField.value.trim().slice(0, 120);
                            if (!updated) return showError('Nama tamu tidak boleh kosong.');
                            hideError(); guest.name = updated; guest.phone = sanitizePhone(phoneField.value); editingId = null; saveState(); renderGuests();
                        });
                        const cancelBtn = document.createElement('button'); cancelBtn.type = 'button';
                        cancelBtn.className = 'rounded-full border border-keraton-ink/25 bg-white px-3 py-1.5 text-xs font-semibold'; cancelBtn.textContent = 'Batal';
                        cancelBtn.addEventListener('click', () => { editingId = null; renderGuests(); });
                        btnCol.append(saveBtn, cancelBtn);
                        editWrap.append(nameCol, phoneCol, btnCol);
                        card.appendChild(editWrap);
                        resultList.appendChild(card);
                        return;
                    }
                    const link = buildGuestLink(guest.name);
                    const waUrl = buildWhatsappUrl(guest.name, link, guest.phone);
                    const row = document.createElement('div'); row.className = 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between';
                    const info = document.createElement('div'); info.className = 'min-w-0 flex-1';
                    const header = document.createElement('div'); header.className = 'flex flex-wrap items-center gap-2';
                    const badge = document.createElement('span'); badge.className = 'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-keraton-maroon px-1.5 text-[11px] font-semibold text-amber-50'; badge.textContent = String(index + 1);
                    const nameEl = document.createElement('p'); nameEl.className = 'text-sm font-semibold text-keraton-ink break-words'; nameEl.textContent = guest.name;
                    header.append(badge, nameEl);
                    if (guest.phone) {
                        const pb = document.createElement('span'); pb.className = 'rounded-full bg-keraton-parchment border border-keraton-gold/50 px-2 py-0.5 text-[11px]'; pb.textContent = 'WA: ' + guest.phone;
                        header.appendChild(pb);
                    }
                    const statusBtn = document.createElement('button'); statusBtn.type = 'button';
                    statusBtn.className = guest.sent ? 'rounded-full bg-emerald-50 border border-emerald-400 px-2 py-0.5 text-[11px] font-semibold text-emerald-800' : 'rounded-full bg-amber-50 border border-amber-300 px-2 py-0.5 text-[11px] font-semibold text-amber-800';
                    statusBtn.textContent = guest.sent ? 'Sudah Dikirim' : 'Belum Dikirim';
                    statusBtn.addEventListener('click', () => { guest.sent = !guest.sent; saveState(); renderGuests(); });
                    header.appendChild(statusBtn);
                    const linkEl = document.createElement('a'); linkEl.href = link; linkEl.target = '_blank'; linkEl.rel = 'noopener noreferrer';
                    linkEl.className = 'mt-1 block text-xs text-keraton-maroon hover:underline break-all'; linkEl.textContent = link;
                    info.append(header, linkEl);

                    const actions = document.createElement('div'); actions.className = 'flex flex-wrap items-center gap-1.5 shrink-0';
                    const copyBtn = document.createElement('button'); copyBtn.type = 'button';
                    copyBtn.className = 'rounded-full border border-keraton-gold bg-keraton-parchment px-3 py-1.5 text-xs font-semibold text-keraton-maroon hover:bg-keraton-maroon hover:text-amber-50 transition';
                    copyBtn.textContent = 'Salin Link'; copyBtn.addEventListener('click', () => copyText(link, copyBtn));
                    const waLink = document.createElement('a'); waLink.href = waUrl; waLink.target = '_blank'; waLink.rel = 'noopener noreferrer';
                    waLink.className = 'rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition'; waLink.textContent = 'Kirim WA';
                    waLink.addEventListener('click', () => { if (!guest.sent) { guest.sent = true; saveState(); setTimeout(renderGuests, 250); } });
                    const editBtn = document.createElement('button'); editBtn.type = 'button';
                    editBtn.className = 'rounded-full border border-keraton-ink/20 bg-white px-2.5 py-1.5 text-xs font-semibold'; editBtn.textContent = 'Edit';
                    editBtn.addEventListener('click', () => { editingId = guest.id; renderGuests(); });
                    const delBtn = document.createElement('button'); delBtn.type = 'button';
                    delBtn.className = 'rounded-full border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700'; delBtn.textContent = 'Hapus';
                    delBtn.addEventListener('click', () => { guests = guests.filter((g) => g.id !== guest.id); saveState(); renderGuests(); });
                    actions.append(copyBtn, waLink, editBtn, delBtn);
                    row.append(info, actions);
                    card.appendChild(row);
                    resultList.appendChild(card);
                });
            }

            tabSingle.addEventListener('click', () => {
                singleForm.classList.remove('hidden'); bulkPanel.classList.add('hidden');
                tabSingle.className = 'rounded-full bg-keraton-maroon text-amber-50 px-3.5 py-1.5 transition';
                tabBulk.className = 'rounded-full text-keraton-maroon px-3.5 py-1.5 hover:bg-white/60 transition';
            });
            tabBulk.addEventListener('click', () => {
                singleForm.classList.add('hidden'); bulkPanel.classList.remove('hidden');
                tabBulk.className = 'rounded-full bg-keraton-maroon text-amber-50 px-3.5 py-1.5 transition';
                tabSingle.className = 'rounded-full text-keraton-maroon px-3.5 py-1.5 hover:bg-white/60 transition';
            });
            singleNameInput.addEventListener('input', updateInstantPreview);
            singlePhoneInput.addEventListener('input', updateInstantPreview);
            btnInstantCopy.addEventListener('click', () => {
                const name = singleNameInput.value.trim().slice(0, 120);
                if (name) copyText(buildGuestLink(name), btnInstantCopy);
            });
            singleForm.addEventListener('submit', (e) => {
                e.preventDefault(); hideError();
                const name = singleNameInput.value.trim().slice(0, 120);
                if (!name) return showError('Masukkan nama tamu terlebih dahulu.');
                if (guests.length >= MAX_ROWS) return showError('Batas maksimal ' + MAX_ROWS + ' tamu tercapai.');
                guests.unshift({ id: createId(), name, phone: sanitizePhone(singlePhoneInput.value), sent: false });
                singleNameInput.value = ''; singlePhoneInput.value = ''; updateInstantPreview(); saveState(); renderGuests();
            });
            btnGenerate.addEventListener('click', () => {
                hideError();
                const lines = parseLines(textarea.value);
                if (lines.length === 0) return showError('Masukkan minimal satu nama tamu.');
                if (lines.length > MAX_ROWS || guests.length + lines.length > MAX_ROWS) return showError('Melebihi batas maksimal ' + MAX_ROWS + ' tamu.');
                const adds = [];
                for (const line of lines) {
                    const parts = line.split('|');
                    const name = (parts[0] || '').trim().slice(0, 120);
                    if (!name) continue;
                    adds.push({ id: createId(), name, phone: sanitizePhone(parts.slice(1).join('')), sent: false });
                }
                guests = [...adds, ...guests]; textarea.value = ''; updateCounter(); saveState(); renderGuests();
            });
            btnClearInput.addEventListener('click', () => { textarea.value = ''; updateCounter(); hideError(); });
            btnCopyAll.addEventListener('click', () => { if (guests.length) copyText(guests.map((g) => buildGuestLink(g.name)).join('\\n'), btnCopyAll, 'Semua Link Tersalin!'); });
            btnExportText.addEventListener('click', () => { if (guests.length) copyText(guests.map((g) => (g.phone ? g.name + ' | ' + g.phone : g.name)).join('\\n'), btnExportText, 'Backup Tersalin!'); });
            btnClearAll.addEventListener('click', () => { if (guests.length && confirm('Hapus semua tamu dari daftar?')) { guests = []; saveState(); renderGuests(); } });
            searchInput.addEventListener('input', renderGuests);
            filterButtons.forEach((b) => b.addEventListener('click', () => {
                currentFilter = b.dataset.filter || 'all';
                filterButtons.forEach((x) => x.className = x === b ? 'filter-btn rounded-full bg-keraton-maroon text-amber-50 px-3 py-1 transition' : 'filter-btn rounded-full text-keraton-maroon px-3 py-1 transition');
                renderGuests();
            }));
            waTemplateInput.addEventListener('input', () => { try { localStorage.setItem(WA_TEMPLATE_KEY, waTemplateInput.value); } catch {} updateInstantPreview(); renderGuests(); });
            textarea.addEventListener('input', updateCounter);

            loadState(); updateCounter(); renderGuests();
        })();
    </script>
</body>
</html>`;
}

export function renderAdminLayout(
  title: string,
  body: string,
  authenticated: boolean
): string {
  return `<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        keraton: { maroon: '#7a121d', deep: '#530a13', gold: '#c49a45', parchment: '#f5ecd9', ivory: '#fcf8ef', ink: '#3b2019' }
                    },
                    fontFamily: { serif: ['"Cormorant Garamond"', 'Georgia', 'serif'], sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] }
                }
            }
        };
    </script>
</head>
<body class="min-h-screen bg-keraton-parchment text-keraton-ink font-sans antialiased">
    ${
      authenticated
        ? `<header class="bg-gradient-to-r from-keraton-deep via-keraton-maroon to-keraton-deep text-keraton-ivory border-b-2 border-keraton-gold shadow-md">
            <div class="max-w-5xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <a href="/admin" class="flex items-center gap-2.5">
                    <span class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-keraton-gold/70 bg-keraton-deep/60 font-serif text-lg font-bold text-amber-200">K</span>
                    <div>
                        <p class="font-serif text-xl font-bold leading-tight text-amber-100">Admin Undangan</p>
                        <p class="text-[11px] uppercase tracking-[0.2em] text-amber-200/80">Keraton Joglo &middot; Netlify Blobs</p>
                    </div>
                </a>
                <div class="flex items-center gap-2 text-sm">
                    <a href="/" target="_blank" class="px-3 py-1.5 rounded-full border border-keraton-gold/50 text-amber-100 hover:bg-white/10 transition">Undangan Utama</a>
                    <a href="/admin/templates/create" class="px-3.5 py-1.5 rounded-full bg-keraton-gold text-keraton-deep font-semibold hover:bg-amber-300 transition">+ Template Baru</a>
                    <form method="POST" action="/admin/logout"><button type="submit" class="px-3 py-1.5 rounded-full border border-amber-200/40 text-amber-100 hover:bg-black/20 transition">Keluar</button></form>
                </div>
            </div>
        </header>`
        : ""
    }
    <main class="max-w-5xl mx-auto px-4 py-8">${body}</main>
</body>
</html>`;
}

export function renderAdminFormHtml(
  tpl: Partial<InvitationTemplate>,
  options: {
    action: string;
    heading: string;
    submitLabel: string;
    error?: string;
    origin: string;
  }
): string {
  const { url: coverPreview } = resolveCoverImage(
    tpl.cover_image || "/assets/images/couple-cover.jpg",
    options.origin
  );

  const presetsHtml = LOCAL_COVER_PRESETS.map(
    (p) =>
      `<button type="button" onclick="setCoverPreset('${escapeHtml(p.path)}')" class="rounded-full border border-keraton-gold/60 bg-keraton-parchment px-2.5 py-1 text-[11px] font-medium text-keraton-maroon hover:bg-keraton-maroon hover:text-amber-50 transition">${escapeHtml(p.label)}</button>`
  ).join("");

  const body = `
    <div class="mb-6">
        <a href="/admin" class="text-xs font-semibold text-keraton-maroon hover:underline">&larr; Kembali ke Daftar Template</a>
        <h1 class="mt-1 font-serif text-3xl font-bold text-keraton-maroon">${escapeHtml(options.heading)}</h1>
    </div>
    <div class="rounded-2xl border border-keraton-gold/75 bg-keraton-ivory p-6 sm:p-8 shadow-sm">
        ${
          options.error
            ? `<div class="mb-5 rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-800">${escapeHtml(options.error)}</div>`
            : ""
        }
        <form method="POST" action="${escapeHtml(options.action)}">
            <div class="grid gap-5 md:grid-cols-2">
                <div class="md:col-span-2">
                    <label for="title" class="block text-sm font-semibold mb-1.5">Nama Pengantin / Judul Acara *</label>
                    <input id="title" name="title" type="text" required maxlength="150" value="${escapeHtml(tpl.title || "")}" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm">
                </div>
                <div class="md:col-span-2">
                    <label for="slug" class="block text-sm font-semibold mb-1.5">Slug Unik URL *</label>
                    <input id="slug" name="slug" type="text" required maxlength="80" pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*" value="${escapeHtml(tpl.slug || "")}" placeholder="wahyu-riski" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm">
                </div>
                <div>
                    <label for="event_date" class="block text-sm font-semibold mb-1.5">Tanggal Acara *</label>
                    <input id="event_date" name="event_date" type="date" required value="${escapeHtml(tpl.event_date || "")}" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm">
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label for="event_time" class="block text-sm font-semibold mb-1.5">Waktu Mulai *</label>
                        <input id="event_time" name="event_time" type="time" required value="${escapeHtml(tpl.event_time || "10:00")}" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-3 py-2.5 text-sm">
                    </div>
                    <div>
                        <label for="event_end_time" class="block text-sm font-semibold mb-1.5">Waktu Selesai</label>
                        <input id="event_end_time" name="event_end_time" type="time" value="${escapeHtml(tpl.event_end_time || "13:00")}" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-3 py-2.5 text-sm">
                    </div>
                </div>
                <div class="md:col-span-2">
                    <label for="location" class="block text-sm font-semibold mb-1.5">Nama Lokasi / Gedung *</label>
                    <input id="location" name="location" type="text" required maxlength="180" value="${escapeHtml(tpl.location || "")}" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm">
                </div>
                <div class="md:col-span-2">
                    <label for="address" class="block text-sm font-semibold mb-1.5">Alamat Lengkap *</label>
                    <textarea id="address" name="address" rows="2" required maxlength="500" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm">${escapeHtml(tpl.address || "")}</textarea>
                </div>
                <div class="md:col-span-2">
                    <label for="maps_url" class="block text-sm font-semibold mb-1.5">Link Google Maps *</label>
                    <input id="maps_url" name="maps_url" type="url" required maxlength="500" value="${escapeHtml(tpl.maps_url || "")}" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm">
                </div>
                <div class="md:col-span-2">
                    <label for="cover_image" class="block text-sm font-semibold mb-1.5">Foto Cover (URL atau Path Lokal)</label>
                    <div class="flex flex-col sm:flex-row gap-3 items-start">
                        <div class="flex-1 w-full">
                            <input id="cover_image" name="cover_image" type="text" maxlength="500" value="${escapeHtml(tpl.cover_image || "/assets/images/couple-cover.jpg")}" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm">
                            <div class="mt-2 flex flex-wrap gap-1.5">${presetsHtml}</div>
                        </div>
                        <img id="cover-preview" src="${escapeHtml(coverPreview)}" alt="Pratinjau" class="h-24 w-20 rounded-xl object-cover border-2 border-keraton-gold shrink-0" onerror="this.src='/assets/images/couple-cover.jpg'">
                    </div>
                </div>
                <div class="md:col-span-2">
                    <label for="opening_message" class="block text-sm font-semibold mb-1.5">Pesan Pembuka *</label>
                    <textarea id="opening_message" name="opening_message" rows="4" required maxlength="1200" class="w-full rounded-xl border border-keraton-gold/70 bg-white px-4 py-2.5 text-sm">${escapeHtml(tpl.opening_message || "")}</textarea>
                </div>
            </div>
            <div class="mt-7 flex items-center justify-end gap-3 border-t border-keraton-gold/40 pt-5">
                <a href="/admin" class="rounded-full border border-keraton-ink/25 bg-white px-5 py-2.5 text-sm font-semibold">Batal</a>
                <button type="submit" class="rounded-full bg-gradient-to-r from-keraton-maroon to-keraton-deep border border-keraton-gold px-6 py-2.5 text-sm font-semibold text-amber-50 shadow">${escapeHtml(options.submitLabel)}</button>
            </div>
        </form>
    </div>
    <script>
        const titleInput = document.getElementById('title');
        const slugInput = document.getElementById('slug');
        const coverInput = document.getElementById('cover_image');
        const coverPreview = document.getElementById('cover-preview');
        let slugTouched = slugInput.value.trim() !== '';
        slugInput.addEventListener('input', () => { slugTouched = slugInput.value.trim() !== ''; });
        titleInput.addEventListener('input', () => {
            if (slugTouched) return;
            slugInput.value = titleInput.value.toLowerCase().replace(/[^a-z0-9\\s-]/g, '').trim().replace(/[\\s_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
        });
        function setCoverPreset(path) { coverInput.value = path; coverPreview.src = path; }
    </script>`;

  return renderAdminLayout(options.heading, body, true);
}
