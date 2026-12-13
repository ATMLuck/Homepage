// 两份 AutoSZUWeb 文档和樱奈子更新日志共用侧栏，分开记录折叠状态。
(() => {
    const body = document.body;
    const sidebar = document.querySelector('#sidebar');
    const toggle = document.querySelector('#sidebarToggle');
    const mobile = matchMedia('(max-width: 900px)');
    const preference = body.dataset.sidebarKey;
    const backToTop = document.querySelector('#backToTop');
    let collapsed = false;
    try {
        collapsed = localStorage.getItem(preference) === 'true';
    } catch {
        // 隐私模式下无需持久化。
    }

    function setSidebar(visible) {
        body.classList.toggle('sidebar-visible', visible);
        toggle.setAttribute('aria-expanded', String(visible));
        sidebar.inert = !visible;
        document.querySelector('main').inert = visible && mobile.matches;
    }

    function resetSidebar() {
        setSidebar(!mobile.matches && !collapsed);
    }

    toggle.addEventListener('click', () => {
        const visible = toggle.getAttribute('aria-expanded') !== 'true';
        setSidebar(visible);
        if (mobile.matches) {
            if (visible) sidebar.querySelector('[aria-current], .timeline-item')?.focus();
        } else {
            collapsed = !visible;
            try {
                localStorage.setItem(preference, String(collapsed));
            } catch {
                // 浏览器禁用存储时，保留本次的展开状态。
            }
        }
    });
    document.querySelector('#sidebarOverlay').addEventListener('click', () => setSidebar(false));
    sidebar.addEventListener('click', event => {
        if (mobile.matches && event.target.closest('.timeline-item')) setSidebar(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && mobile.matches && body.classList.contains('sidebar-visible')) {
            setSidebar(false);
            toggle.focus();
        }
    });
    mobile.addEventListener('change', resetSidebar);
    resetSidebar();

    // 版本列表的选中项由 ynzup.js 管理，文档页则随正文滚动更新。
    const links = Array.from(sidebar.querySelectorAll('a[href^="#"]'));
    const sections = links.map(link => document.querySelector(link.hash));
    const header = document.querySelector('.site-header');
    let current = -1;
    function updateScroll() {
        backToTop.hidden = window.scrollY < 300;
        if (!links.length) return;
        const y = header.offsetHeight + 60;
        let index = 0;
        sections.forEach((section, i) => {
            if (section.getBoundingClientRect().top <= y) index = i;
        });
        if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 5) index = links.length - 1;
        if (current === index) return;
        links[current]?.removeAttribute('aria-current');
        current = index;
        const active = links[current];
        active.setAttribute('aria-current', 'location');
        if (mobile.matches || collapsed) return;
        const top = active.offsetTop;
        const bottom = top + active.offsetHeight;
        if (top < sidebar.scrollTop || bottom > sidebar.scrollTop + sidebar.clientHeight) {
            sidebar.scrollTop = top - sidebar.clientHeight / 3;
        }
    }

    backToTop.addEventListener('click', () => window.scrollTo(0, 0));
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('load', updateScroll);
    window.addEventListener('resize', updateScroll);
    window.hljs?.highlightAll();
    updateScroll();
})();
