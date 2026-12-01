export const video = {
    load: () => {
        const wrap = document.getElementById('video-love-stroy');
        const src = wrap?.dataset.src;
        if (!src) {
            wrap?.remove();
            return;
        }

        const player = document.createElement('video');
        player.className = wrap.dataset.vidClass ?? '';
        player.src = src;
        player.preload = 'metadata';
        player.loop = true;
        player.muted = true;
        player.playsInline = true;
        player.controls = true;
        player.disablePictureInPicture = true;
        player.disableRemotePlayback = true;
        player.controlsList = 'noremoteplayback nodownload noplaybackrate';
        wrap.replaceChildren(player);

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                player.play().catch(() => {});
            } else {
                player.pause();
            }
        });
        observer.observe(player);
    },
};
