// 指针由浏览器直接绘制。一个透明画布负责全站的短时特效，静止时不请求帧。
(() => {
    const root = document.documentElement;
    const scene = document.querySelector('.seascape');
    const dialog = document.querySelector('.art-dialog');
    const contrast = matchMedia('(forced-colors: active)');
    const canvas = document.createElement('canvas');
    canvas.className = 'pointer-fx';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    if (!ctx || !window.Path2D) return;

    const turn = Math.PI * 2;
    const trailLife = 170;
    const burstLife = 830;
    const starlight = ['#ffdc78', '#81eaff', '#c5aaff', '#fff'];
    const star = new Path2D('M0-1Q.12-.12 1 0Q.12.12 0 1Q-.12.12-1 0Q-.12-.12 0-1Z');
    const petal = new Path2D('M0 1C-1 .35-.8-1.12-.24-1L0-.62 .24-1C.8-1.12 1 .35 0 1Z');
    const moon = new Path2D('M1-15A15 15 0 1 0 15 4A12 12 0 0 1 1-15Z');
    const paw = new Path2D('M-9 6Q0-9 9 6C13 14 5 13 0 11C-5 13-13 14-9 6Z');
    for (const x of [-11, -4, 4, 11]) {
        const y = Math.abs(x) === 4 ? -9 : -4;
        paw.moveTo(x, y);
        paw.ellipse(x, y, 3, 4, x * .045, 0, turn);
    }
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, '#b3fbff');
    glow.addColorStop(.28, '#5cbbff99');
    glow.addColorStop(1, '#836aff00');

    function circle(x, y, radius, color, width = 0) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, turn);
        if (width) {
            ctx.lineWidth = width;
            ctx.strokeStyle = color;
            ctx.stroke();
        } else {
            ctx.fillStyle = color;
            ctx.fill();
        }
    }

    function halo(radius) {
        ctx.save();
        ctx.scale(radius, radius);
        circle(0, 0, 1, glow);
        ctx.restore();
    }

    function shine(x, y, size, color, angle = 0) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.scale(size, size);
        ctx.fillStyle = color;
        ctx.fill(star);
        ctx.restore();
    }

    // 昼间的花瓣沿中线翻转，泡沫保留一侧高光。夜间的星芒带一层蓝色光晕。
    function mote(kind, x, y, size, phase, night) {
        ctx.save();
        ctx.translate(x, y);
        if (night) {
            halo(size * 1.9);
            const radius = size * (.82 + .22 * Math.cos(phase * 2));
            shine(0, 0, radius, starlight[kind], phase * .2);
            shine(0, 0, radius * .55, 'white', phase * .2);
        } else if (kind === 0) {
            ctx.rotate(phase);
            ctx.scale(size * (.73 + .27 * Math.sin(phase)), size);
            ctx.fillStyle = '#ff88b3';
            ctx.fill(petal);
            ctx.scale(.68, .86);
            ctx.fillStyle = '#ffc8de';
            ctx.fill(petal);
        } else if (kind === 1) {
            circle(0, 0, size * .7, '#66dfff47');
            circle(0, 0, size * .7, '#37b9f6', 1.1);
            circle(-size * .22, -size * .26, size * .19, 'white');
        } else {
            shine(0, 0, size, kind === 2 ? '#ffb629' : '#2abbff', phase * .27);
            shine(0, 0, size * .48, 'white', phase * .27);
        }
        ctx.restore();
    }

    const trail = [];
    const motes = [];
    const bursts = [];
    let gap = 0;
    let sequence = 0;

    // 只在绘制时采样一次，沿实际走过的距离撒下星屑，不受鼠标回报率影响。
    function sample(point) {
        const last = trail.at(-1);
        if (!last) {
            gap = 0;
        } else {
            const dx = point.x - last.x;
            const dy = point.y - last.y;
            const distance = Math.hypot(dx, dy);
            if (distance < 1) return;
            if (distance > 260 || point.time - last.time > 90) {
                trail.length = 0;
                gap = 0;
            } else {
                for (; gap < distance; gap += 13) {
                    const kind = sequence++ % 4;
                    motes.push({
                        x: last.x + dx * gap / distance, y: last.y + dy * gap / distance,
                        time: point.time, life: 320 + Math.random() * 210,
                        drift: Math.random() * 36 - 18, rise: Math.random() * 38 - 12,
                        kind, size: (kind === 0 ? 6 : 3) + Math.random() * 3
                    });
                }
                gap -= distance;
                if (motes.length > 38) motes.splice(0, motes.length - 38);
            }
        }
        trail.push(point);
    }

    // 沿轨迹的法线绘制两侧轮廓，线宽随时间衰减，副线在尾部逐渐分开。
    function ribbon(now, width, offset, color) {
        const edge = [];
        for (let i = 0; i < trail.length; i++) {
            const point = trail[i];
            const a = trail[i - 1] || point;
            const b = trail[i + 1] || point;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const length = Math.hypot(dx, dy) || 1;
            const age = (now - point.time) / trailLife;
            const half = width * (1 - age);
            const center = offset * Math.sin(age * 5);
            for (const side of [-1, 1]) {
                const k = (center + side * half) / length;
                edge[side === 1 ? i : trail.length * 2 - 1 - i] = { x: point.x - dy * k, y: point.y + dx * k };
            }
        }
        ctx.beginPath();
        ctx.moveTo(edge[0].x, edge[0].y);
        for (let i = 1; i < edge.length; i++) {
            const a = edge[i];
            const b = edge[(i + 1) % edge.length];
            ctx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2);
        }
        ctx.fillStyle = color;
        ctx.fill();
    }

    function drawTrail(now, night) {
        if (trail.length > 1) {
            if (night) ribbon(now, 7, 0, '#885bfb55');
            ribbon(now, 3.2, 0, night ? '#83bcffea' : '#30bfffad');
            ribbon(now, 1.2, 0, night ? '#edffff' : '#ffffffeb');
            ribbon(now, 1.4, 7, night ? '#cb94ffde' : '#ff8fb8cc');
        }
        for (const p of motes) {
            const t = (now - p.time) / p.life;
            ctx.globalAlpha = .96 * (1 - t * t);
            mote(p.kind, p.x + t * p.drift, p.y - t * p.rise, p.size * (1 - t * .65), p.drift + 4 * t, night);
        }
        ctx.globalAlpha = 1;
    }

    // 日间为两道扩散的水纹；夜间的细环倾斜转动，星星随轨道运行。
    function rings(t, reach, night) {
        ctx.save();
        ctx.globalAlpha = (1 - t) ** 2;
        if (night) {
            halo(60 * reach);
            ctx.rotate(-.95 + t * 1.8);
            circle(0, 0, 47 * reach, '#acdfff', 1.2);
            for (let i = 0; i < 2; i++) {
                ctx.rotate(1.2);
                ctx.beginPath();
                ctx.ellipse(0, 0, 87 * reach, 35 * reach, 0, 0, turn);
                ctx.lineWidth = 1.3;
                ctx.strokeStyle = i ? '#ffdc7a' : '#bd9eff';
                ctx.stroke();
                for (const side of [-1, 1]) shine(side * 87 * reach, 0, 9, '#fff4ac');
            }
        } else {
            circle(0, 0, 66 * reach, '#40baff', 3);
            circle(0, 0, 65 * reach, '#f5ffff', 1.6);
            circle(0, 0, 48 * reach, '#7edfff', 1.8);
            for (let i = 0; i < 5; i++) {
                ctx.rotate(turn / 5);
                shine(66 * reach, 0, 10, '#ffbb35', t * 2);
            }
        }
        ctx.restore();
    }

    function burst(item, t, night) {
        const reach = 1 - (1 - t) ** 3;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.scale(item.scale, item.scale);
        rings(t, reach, night);

        // 先散开，再让花瓣缓缓落下，星芒则带一道逐渐消失的流星尾迹。
        for (let i = 0; i < 20; i++) {
            const kind = i % 4;
            const angle = item.angle + i * turn / 20 + t * (night ? .32 : .65);
            const radius = 9 + reach * (53 + i * 31 % 52);
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius + (night ? 0 : t * t * 40);
            const size = (kind === 0 ? 12 : 5 + i % 5) * Math.min(1, t * 10, (1 - t) * 2);
            ctx.globalAlpha = Math.min(1, (1 - t) * 1.65);
            if (night) {
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x * (.48 + t * .52), y * (.48 + t * .52));
                ctx.strokeStyle = i % 2 ? '#82eaff90' : '#c3abffb0';
                ctx.lineWidth = (1 - t) * 1.8;
                ctx.stroke();
            }
            mote(kind, x, y, size, angle + t * 4, night);
            circle(x * .7 + 4, y * .7 - 3, 1.8 * (1 - t), night ? '#fff4b7' : '#2bbdff');
        }
        ctx.translate(-3, -4 - t * 27);
        const pop = Math.min(1, t * 6) * (1 + .22 * Math.sin(t * 12));
        ctx.scale(pop, pop);
        ctx.rotate(-.42 + reach * .65);
        ctx.globalAlpha = Math.min(1, (1 - t) * 2.4);
        if (night) {
            halo(32);
            ctx.fillStyle = '#ffdb73';
            ctx.fill(moon);
            shine(8, -7, 8, '#fff9cc', t);
        } else {
            ctx.lineWidth = 5;
            ctx.strokeStyle = '#359eee';
            ctx.stroke(paw);
            ctx.lineWidth = 3;
            ctx.strokeStyle = 'white';
            ctx.stroke(paw);
            ctx.fillStyle = '#ff7fa9';
            ctx.fill(paw);
        }
        ctx.restore();
    }

    let frame = 0;
    let pending = null;
    let press = null;
    let width, height;

    function allowed() {
        return root.classList.contains('motion-on') && !document.hidden && !contrast.matches &&
            !dialog?.open && !root.classList.contains('theme-wipe') && !root.classList.contains('theme-fade');
    }

    function reset() {
        cancelAnimationFrame(frame);
        frame = 0;
        trail.length = motes.length = bursts.length = 0;
        pending = null;
        if (canvas.isConnected) ctx.clearRect(0, 0, width, height);
    }

    function requestFrame() {
        if (!canvas.isConnected) {
            // 大屏限制画布总像素，绘制和清屏始终使用同一套 CSS 像素坐标。
            width = root.clientWidth;
            height = root.clientHeight;
            if (!width || !height) return;
            const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(5000000 / (width * height)));
            canvas.width = Math.round(width * ratio);
            canvas.height = Math.round(height * ratio);
            ctx.scale(canvas.width / width, canvas.height / height);
            document.body.append(canvas);
        }
        if (!frame) frame = requestAnimationFrame(draw);
    }

    function draw() {
        frame = 0;
        if (!allowed()) return reset();
        const now = performance.now();
        const night = root.dataset.theme === 'night';
        if (pending) sample(pending);
        pending = null;
        while (trail.length && now - trail[0].time >= trailLife) trail.shift();
        for (let i = motes.length - 1; i >= 0; i--) {
            if (now - motes[i].time >= motes[i].life) motes.splice(i, 1);
        }
        while (bursts.length && now - bursts[0].time >= burstLife) bursts.shift();
        ctx.clearRect(0, 0, width, height);
        drawTrail(now, night);
        for (const item of bursts) burst(item, (now - item.time) / burstLife, night);
        if (trail.length || motes.length || bursts.length) requestFrame();
    }

    const fields = 'input, textarea, select, [contenteditable="true"], pre, code, dialog';
    document.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || event.buttons || !allowed() || event.target.closest(fields)) return;
        pending = { x: event.clientX, y: event.clientY, time: performance.now() };
        requestFrame();
    }, { passive: true });

    document.addEventListener('pointerdown', event => {
        press = { type: event.pointerType, x: event.clientX, y: event.clientY };
        trail.length = 0;
        pending = null;
    }, { passive: true });

    document.addEventListener('click', event => {
        if (!event.detail || event.button !== 0 || !allowed() || window.getSelection()?.isCollapsed === false) return;
        if (event.target.closest(fields + ', .theme-toggle, .motion-toggle, .view-art')) return;
        const mouse = (event.pointerType || press?.type) === 'mouse';
        if (mouse && press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) return;
        // 触屏沿用首页插画点按，不在翻阅文档或触摸滚动时触发。
        if (!mouse && (!scene || !event.target.closest('.hero') || event.target.closest('a, button, .hero-copy') ||
            event.clientY > scene.getBoundingClientRect().bottom)) return;
        if (bursts.length === 3) bursts.shift();
        bursts.push({
            x: event.clientX, y: event.clientY, time: performance.now(),
            angle: Math.random() * turn, scale: mouse ? 1 : .76
        });
        requestFrame();
    });

    document.addEventListener('motionchange', reset);
    document.addEventListener('visibilitychange', reset);
    document.addEventListener('pointerleave', reset);
    document.addEventListener('pointercancel', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('pagehide', reset);
    window.addEventListener('resize', () => {
        reset();
        canvas.remove();
    });
})();
