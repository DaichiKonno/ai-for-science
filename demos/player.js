(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const canAutoPlay = () => !reduce.matches && !navigator.connection?.saveData;
    const stamp = s => '0:' + String(Math.floor(s)).padStart(2, '0');
    const icons = {
        play: '<path d="M6 4l13 8-13 8Z" fill="currentColor"/>',
        pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>',
        expand: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
        collapse: '<path d="M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6"/>'
    };
    function label(button, icon, title) {
        button.setAttribute('aria-label', title);
        button.title = title;
        button.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">' + icons[icon] + '</svg>';
    }

    for (const card of document.querySelectorAll('.demo')) {
        const video = card.querySelector('video');
        const caption = card.querySelector('.demo-caption');
        const count = card.querySelector('.demo-count');
        const title = caption.textContent;
        const steps = JSON.parse(card.dataset.steps);
        const controls = document.createElement('div');
        controls.className = 'transport';
        controls.innerHTML = '<button type="button"></button><input type="range" min="0" value="0" step="0.1" aria-label="再生位置"><span class="clock"></span><button type="button"></button>';
        const [toggle, seek, clock, expand] = controls.children;
        let visible = false, manualPause = false, broken = false;
        let dialog = null;
        const isLarge = () => document.fullscreenElement === card || dialog?.open;
        const toggleIcon = () => video.paused
            ? label(toggle, 'play', '再生') : label(toggle, 'pause', '一時停止');
        function update() {
            const t = video.currentTime;
            const total = video.duration || Number(card.dataset.seconds);
            seek.max = total;
            seek.disabled = !video.duration;
            seek.value = t;
            seek.setAttribute('aria-valuetext', Math.floor(t) + '秒 / ' + Math.floor(total) + '秒');
            clock.textContent = stamp(t) + ' / ' + stamp(total);
            if (video.readyState < 2) return;
            const index = steps.filter(([start]) => t >= start).length - 1;
            if (index >= 0 && caption.textContent !== steps[index][1]) {
                caption.textContent = steps[index][1];
                count.textContent = (index + 1) + ' / ' + steps.length;
            }
        }
        function play() {
            if (!broken && video.paused) video.play().catch(toggleIcon);
        }
        function togglePlay() {
            manualPause = !video.paused;
            if (manualPause) video.pause();
            else play();
        }
        function sync() {
            if (broken) return;
            if ((!visible && !isLarge()) || document.hidden) video.pause();
            else if (canAutoPlay() && !manualPause) play();
        }
        function fallback() {
            broken = true;
            if (dialog?.open) dialog.close();
            const poster = new Image();
            poster.className = 'still';
            poster.src = video.poster;
            poster.alt = video.getAttribute('aria-label');
            video.replaceWith(poster);
            controls.remove();
            caption.textContent = title;
            count.textContent = '使用例';
        }
        function expandIcon() {
            if (isLarge()) label(expand, 'collapse', '拡大表示を終了');
            else label(expand, 'expand', '拡大表示');
        }
        // Embedded browsers and some phones do not allow element fullscreen.
        function openDialog() {
            const playing = !video.paused;
            const spacer = document.createElement('div');
            spacer.style.height = card.offsetHeight + 'px';
            dialog = document.createElement('dialog');
            dialog.className = 'demo-viewer';
            dialog.setAttribute('aria-label', title);
            card.before(spacer, dialog);
            dialog.append(card);
            dialog.addEventListener('close', () => {
                const resume = !video.paused;
                spacer.replaceWith(card);
                dialog.remove();
                dialog = null;
                expandIcon();
                expand.focus({preventScroll: true});
                if (resume && !document.hidden) play();
            }, {once: true});
            dialog.showModal();
            expandIcon();
            expand.focus();
            if (playing) play();
        }
        expand.hidden = !document.fullscreenEnabled && typeof HTMLDialogElement === 'undefined';
        expand.onclick = async () => {
            if (dialog?.open) return dialog.close();
            if (document.fullscreenElement === card) return document.exitFullscreen();
            if (document.fullscreenEnabled && card.requestFullscreen) {
                try {
                    await card.requestFullscreen();
                    if (document.fullscreenElement === card) return;
                } catch { /* Fall through to the in-page viewer. */ }
            }
            if (typeof HTMLDialogElement !== 'undefined') openDialog();
        };
        document.addEventListener('fullscreenchange', expandIcon);
        video.addEventListener('error', fallback, {once: true});
        for (const event of ['loadeddata','loadedmetadata','timeupdate','seeked']) video.addEventListener(event, update);
        for (const event of ['pause','play','playing']) video.addEventListener(event, toggleIcon);
        // Respect pauses from system media controls as well as the visible button.
        video.addEventListener('pause', () => {
            if (video.paused && (visible || isLarge()) && !document.hidden && reduce.matches === false) manualPause = true;
        });
        video.addEventListener('play', () => { manualPause = false; });
        video.onclick = toggle.onclick = togglePlay;
        seek.oninput = () => { video.currentTime = Number(seek.value); };
        card.append(controls);
        video.muted = true;
        video.controls = false;
        toggleIcon();
        expandIcon();
        update();
        if (video.error) { fallback(); continue; }
        if (!('IntersectionObserver' in window)) continue;
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting && entry.intersectionRatio >= .35;
            sync();
        }, {threshold: [0,.35]});
        observer.observe(video);
        document.addEventListener('visibilitychange', sync);
        reduce.addEventListener?.('change', () => {
            if (reduce.matches) video.pause();
            else sync();
        });
    }
})();
