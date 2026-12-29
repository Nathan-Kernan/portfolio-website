// Project clips play on their own while on screen. Reduced motion keeps the still poster.
(() => {
    const clips = document.querySelectorAll('video[data-loop]');
    if (!clips.length || !('IntersectionObserver' in window)) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const visible = new Set();
    const update = clip => {
        if (visible.has(clip) && !still.matches) clip.play().catch(() => {});
        else clip.pause();
    };
    const watcher = new IntersectionObserver(entries => entries.forEach(entry => {
        visible[entry.isIntersecting ? 'add' : 'delete'](entry.target);
        update(entry.target);
    }), { threshold: 0.25 });
    clips.forEach(clip => watcher.observe(clip));
    still.addEventListener?.('change', () => clips.forEach(update));
})();
