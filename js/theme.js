// 在样式表加载前恢复所选插画与配色，避免夜间模式先闪过白色页面。
(() => {
    const root = document.documentElement;
    const key = 'atmluck-theme';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');

    function setTheme(night) {
        root.dataset.theme = night ? 'night' : 'day';
        const toggle = document.querySelector('.theme-toggle');
        if (toggle) {
            toggle.title = night ? '切换日间模式' : '切换夜间模式';
            toggle.setAttribute('aria-label', toggle.title);
        }
    }

    try {
        setTheme(localStorage.getItem(key) === 'night');
    } catch {
        setTheme(false);
    }

    document.addEventListener('DOMContentLoaded', () => {
        const toggle = document.querySelector('.theme-toggle');
        const scene = document.querySelector('.seascape');
        const canSweep = document.startViewTransition && CSS.registerProperty &&
            CSS.supports('mask-image', 'radial-gradient(black, transparent)');
        let night = root.dataset.theme === 'night';
        let switching = false;
        setTheme(night);
        if (!toggle) return;

        // 只在首页预备另一张插画，切换时等它解码，避免海岸短暂变成纯色。
        const artwork = scene && new Image();
        function prepareArt(toNight) {
            const src = toNight ? 'img/coast-night.webp' : 'img/coast-day.webp';
            if (artwork.getAttribute('src') !== src) artwork.src = src;
        }
        if (artwork) {
            artwork.fetchPriority = 'low';
            prepareArt(!night);
        }

        function motionAllowed() {
            return !reduced.matches && !root.classList.contains('motion-off') && !document.hidden;
        }

        async function transitionTo(toNight) {
            if (!canSweep) {
                // 旧浏览器仍可渐变配色，原画在新画面上淡出。
                if (scene) scene.style.setProperty('--previous-art', getComputedStyle(scene).backgroundImage);
                root.classList.add('theme-fade');
                setTheme(toNight);
                await new Promise(resolve => setTimeout(resolve, 420));
                root.classList.remove('theme-fade');
                scene?.style.removeProperty('--previous-art');
                return;
            }

            // 从按钮中心向屏幕最远的角扩散，键盘触发时也使用相同的起点。
            const { left, top, width, height } = toggle.getBoundingClientRect();
            root.style.setProperty('--theme-origin', `${left + width / 2}px ${top + height / 2}px`);
            try {
                const transition = document.startViewTransition(() => {
                    root.classList.add('theme-wipe');
                    setTheme(toNight);
                });
                await transition.finished;
            } finally {
                root.classList.remove('theme-wipe');
                root.style.removeProperty('--theme-origin');
            }
        }

        // 连续点击只保留最终选择，避免多层过渡叠加。
        async function syncTheme() {
            if (switching) return;
            switching = true;
            try {
                while (night !== (root.dataset.theme === 'night')) {
                    if (artwork && motionAllowed()) {
                        prepareArt(night);
                        await artwork.decode().catch(() => {});
                        if (night === (root.dataset.theme === 'night')) break;
                    }
                    if (motionAllowed()) await transitionTo(night);
                    else setTheme(night);
                }
            } catch {
                // 动画被浏览器中断时也要保留用户选中的主题。
                setTheme(night);
            } finally {
                switching = false;
            }
        }

        function hitsToggle(event) {
            if (toggle.contains(event.target)) return true;
            // 视图快照有时会把后续点击交给页面根元素，只接收落在按钮内的点按。
            if (!root.classList.contains('theme-wipe') || !event.detail) return false;
            const { left, right, top, bottom } = toggle.getBoundingClientRect();
            return event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
        }

        document.addEventListener('click', event => {
            if (!hitsToggle(event)) return;
            night = !night;
            try {
                localStorage.setItem(key, night ? 'night' : 'day');
            } catch {
                // 浏览器禁用本地存储时仍可在当前页面切换。
            }
            syncTheme();
        });
        window.addEventListener('storage', event => {
            if (event.key !== key) return;
            night = event.newValue === 'night';
            syncTheme();
        });
    });
})();
