// 技能、作品与联系方式均由同名 JSON 文件维护。通过本地 HTTP 服务预览。
const icon = name => `<svg class="icon" aria-hidden="true"><use href="img/icons/coast.svg#${name}"/></svg>`;

function imageOrEmoji(value) {
    return /\.(svg|png|webp|jpe?g|gif)$/i.test(value)
        ? `<img src="${value}" alt="" loading="lazy">`
        : value || '';
}

function updateGreeting() {
    const hour = new Date().getHours();
    document.querySelector('#greeting').textContent =
        hour >= 5 && hour < 12 ? '早上好呀，新的一天要元气满满哦~' :
        hour >= 12 && hour < 18 ? '下午好，工作学习辛苦啦~' :
        hour >= 18 && hour < 22 ? '晚上好，是放松时间了呢~' :
        '夜深了，要注意休息哦~';
}

let noticeTimer;
function notify(text) {
    const notice = document.querySelector('.notice');
    notice.textContent = text;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.textContent = ''; }, 2400);
}

// 连续运动交给 CSS，滚出首屏即暂停。每张卡片仅在首次出现时入场。
const sceneObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
            if (target.classList.contains('hero')) {
                target.classList.toggle('offstage', !isIntersecting);
            } else if (isIntersecting) {
                if (document.documentElement.classList.contains('motion-on')) target.classList.add('in-view');
                sceneObserver.unobserve(target);
            }
        }
    })
    : null;

function populateScene(hero) {
    // 位置为原画百分比，按海面、发梢和天空取点，避开面部。
    const glints = [
        [32, 67], [38, 74], [42, 60], [48, 81], [56, 55], [82, 32],
        [90, 44], [96, 56], [84, 74], [40, 18], [51, 11], [55, 28], [87, 15]
    ];
    hero.querySelector('.glints').innerHTML = glints.map(([x, y], i) =>
        `<i style="left:${x}%;top:${y}%;--size:${10 + i % 4 * 3}px;--cycle:${3.5 + i % 5 * .6}s;--phase:-${i * 1.27}s"></i>`
    ).join('');

    const petals = hero.querySelector('.petals');
    for (let i = 0; i < 15; i++) {
        const petal = document.createElement('i');
        const duration = 10 + (i * 7 % 9);
        petal.style.left = (i * 47 % 119) + 8 + '%';
        petal.style.setProperty('--size', 8 + i % 4 * 3 + 'px');
        petal.style.setProperty('--drift', -(15 + i * 7 % 23) + 'vw');
        petal.style.setProperty('--flight', duration + 's');
        petal.style.setProperty('--spin', 3 + i % 5 * .7 + 's');
        petal.style.setProperty('--phase', -(i * .618 % 1) * duration + 's');
        petals.append(petal);
    }
}

function initMotion() {
    const root = document.documentElement;
    const hero = document.querySelector('.hero');
    const scene = hero.querySelector('.seascape');
    const plane = hero.querySelector('.plane');
    const toggle = hero.querySelector('.motion-toggle');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)');
    let paused = false;
    try {
        paused = localStorage.getItem('atmluck-motion') === 'off';
    } catch {
        // 禁用存储时仍可在当前页面控制动效。
    }

    function resetParallax() {
        scene.style.translate = '';
        plane.style.translate = '';
    }
    function syncMotion() {
        const active = !paused && !reduced.matches;
        root.classList.toggle('motion-on', active);
        root.classList.toggle('motion-off', !active);
        toggle.hidden = reduced.matches;
        toggle.title = paused ? '开启首页动效' : '暂停首页动效';
        toggle.setAttribute('aria-label', toggle.title);
        if (active && !hero.querySelector('.petals i')) populateScene(hero);
        if (!active) {
            resetParallax();
            // 已经看过的标题和卡片在恢复播放时保持原位。
            document.querySelectorAll('.in-view').forEach(el => el.classList.remove('in-view'));
        }
    }
    toggle.addEventListener('click', () => {
        paused = !paused;
        syncMotion();
        try {
            localStorage.setItem('atmluck-motion', paused ? 'off' : 'on');
        } catch {
            // 浏览器不允许持久化。
        }
    });
    reduced.addEventListener('change', syncMotion);
    finePointer.addEventListener('change', resetParallax);
    hero.querySelector('.hero-copy').classList.add('in-view');
    syncMotion();
    sceneObserver?.observe(hero);
    sceneObserver?.observe(document.querySelector('.letter'));

    hero.addEventListener('pointermove', event => {
        if (paused || reduced.matches || !finePointer.matches || event.pointerType !== 'mouse') return;
        const bounds = hero.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        scene.style.translate = `${-x * 16}px ${-y * 6}px`;
        plane.style.translate = `${x * 28}px ${y * 18}px`;
    }, { passive: true });
    hero.addEventListener('pointerleave', resetParallax);

    hero.addEventListener('click', event => {
        if (paused || reduced.matches || event.target.closest('a, button, .hero-copy')) return;
        if (event.clientY > scene.getBoundingClientRect().bottom) return;
        const bounds = hero.getBoundingClientRect();
        const burst = document.createElement('span');
        burst.className = 'star-burst';
        burst.setAttribute('aria-hidden', 'true');
        burst.style.left = event.clientX - bounds.left + 'px';
        burst.style.top = event.clientY - bounds.top + 'px';
        burst.innerHTML = icon('paw') + icon('spark').repeat(6);
        hero.append(burst);
        setTimeout(() => burst.remove(), 850);
    });
}

function renderSkills(container, skills) {
    container.innerHTML = skills.map(skill => `
        <article class="skill-card">
            <h3>${imageOrEmoji(skill.icon)}${skill.name}</h3>
            <p>${(skill.desc || '').replaceAll(',', ', ')}</p>
            <div class="level">
                <span class="track"><i style="width: ${skill.level}%"></i></span>
                ${skill.level}%
            </div>
        </article>`).join('');

    container.querySelectorAll('.skill-card').forEach(card => sceneObserver?.observe(card));
}

function renderProjects(container, projects) {
    container.innerHTML = projects.map(project => {
        const cover = project.cover
            ? `<div class="postcard" data-cover="${project.cover}"></div>`
            : `<div class="project-fallback">${imageOrEmoji(project.icon)}</div>`;
        const docs = (project.docs || []).map(doc =>
            `<a href="${doc.link}">${doc.label} ${icon('right')}</a>`).join('');
        return `
            <article class="project">
                <div class="project-cover">${cover}</div>
                <div class="project-text">
                    <h3><a href="${project.link}" target="_blank" rel="noopener noreferrer">${project.title}${icon('out')}</a></h3>
                    <p>${project.desc || ''}</p>
                    <div class="tech">${(project.techs || []).map(tech => `<span>${tech}</span>`).join('')}</div>
                    ${docs ? `<div class="doc-links">${docs}</div>` : ''}
                </div>
            </article>`;
    }).join('');
    container.querySelectorAll('.project').forEach(card => sceneObserver?.observe(card));
}

function renderContact(container, contact) {
    const address = contact.email.replace(/^E-mail:\s*/i, '');
    const socials = contact.socials || [];
    container.innerHTML = `
        <p>${contact.desc}</p>
        <div class="email">
            <a href="mailto:${address}">${contact.email}</a>
            <button type="button" title="复制邮箱" aria-label="复制邮箱">${icon('copy')}</button>
        </div>
        <div class="socials">
            ${socials.map(item => `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${imageOrEmoji(item.icon)}${item.title}</a>`).join('')}
        </div>`;

    const github = socials.find(item => item.title === 'GitHub');
    if (github) {
        const link = document.querySelector('.github-link');
        link.href = github.url;
        link.hidden = false;
    }
    container.querySelector('button').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(address);
            notify('邮箱已复制');
        } catch {
            const selection = window.getSelection();
            const range = document.createRange();
            const label = container.querySelector('.email a').firstChild;
            range.setStart(label, label.length - address.length);
            range.setEnd(label, label.length);
            selection.removeAllRanges();
            selection.addRange(range);
            notify('已选中邮箱，请手动复制');
        }
    });
}

async function loadSection(name, selector, label, render) {
    const container = document.querySelector(selector);
    try {
        const response = await fetch(`config/${name}.json`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        render(container, await response.json());
    } catch (error) {
        console.warn(`${label}加载失败`, error);
        const help = location.protocol === 'file:' ? '请通过 HTTP 服务访问页面' : '请刷新重试';
        container.innerHTML = `<p class="load-error">${label}加载失败，${help}。</p>`;
    }
}

function initNavigation() {
    const menu = document.querySelector('#navigation');
    const toggle = document.querySelector('.menu-toggle');
    const links = Array.from(menu.querySelectorAll('a'));
    const sections = links.map(link => document.querySelector(link.hash));
    const header = document.querySelector('.site-header');

    function openMenu(open) {
        menu.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', () => {
        const open = !menu.classList.contains('open');
        openMenu(open);
        if (open) links[0].focus({ preventScroll: true });
    });
    document.addEventListener('click', event => {
        if (!toggle.contains(event.target)) openMenu(false);
    });
    document.addEventListener('focusin', event => {
        if (!header.contains(event.target)) openMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.classList.contains('open')) {
            openMenu(false);
            toggle.focus();
        }
    });

    function highlight() {
        const top = header.offsetHeight + 60;
        const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
        let current = 0;
        sections.forEach((section, index) => {
            if (section.getBoundingClientRect().top <= top || bottom) current = index;
        });
        if (links[current].hasAttribute('aria-current')) return;
        links.forEach(link => link.removeAttribute('aria-current'));
        links[current].setAttribute('aria-current', 'location');
    }
    window.addEventListener('scroll', highlight, { passive: true });
    window.addEventListener('resize', () => { openMenu(false); highlight(); });
    highlight();
}

function initArtDialog() {
    const dialog = document.querySelector('.art-dialog');
    document.querySelector('.view-art').addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('click', event => {
        if (event.target === dialog || event.target.closest('button')) dialog.close();
    });
}

// 保留原站 Konami Code 彩蛋，再输入一次可退出。
function initEasterEgg() {
    const sequence = 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a';
    const keys = [];
    document.addEventListener('keydown', event => {
        keys.push(event.key);
        if (keys.length > 10) keys.shift();
        if (keys.join(' ') !== sequence) return;
        const enabled = document.documentElement.classList.toggle('rainbow');
        notify(enabled ? '彩蛋解锁！彩虹模式启动！' : '已退出彩虹模式');
    });
    console.info('🌸 ATMLuck的AGC小屋  欢迎来访！彩蛋提示：试试输入 Konami Code ↑↑↓↓←→←→BA');
}

updateGreeting();
initMotion();
initNavigation();
initArtDialog();
initEasterEgg();

Promise.all([
    loadSection('skills', '.skills-grid', '技能内容', renderSkills),
    loadSection('projects', '.projects-grid', '作品内容', renderProjects),
    loadSection('contact', '.contact-info', '联系信息', renderContact)
]).then(() => {
    // 首次直接打开锚点时，等图片比例与异步内容确定后重新定位。
    if (['#skills', '#projects', '#contact'].includes(location.hash)) {
        document.querySelector(location.hash).scrollIntoView({ behavior: 'instant' });
    }
});
