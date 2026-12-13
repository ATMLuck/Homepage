// 从版本索引生成时间线。只把当前版本的正文放进页面，避免多份正文的锚点重名。
const timeline = document.getElementById('timelineContainer');
const release = document.getElementById('release');
const cache = new Map();
let currentVersion;

async function fetchVersionFile(file) {
    const response = await fetch('./versions/' + file);
    if (!response.ok) throw new Error(file + ': HTTP ' + response.status);
    return response;
}

function displayError(error) {
    console.error('版本内容加载失败：', error);
    release.textContent = '版本内容加载失败，请刷新重试';
}

async function switchVersion(version) {
    currentVersion = version.id;
    timeline.querySelectorAll('button').forEach(button => {
        if (button.dataset.version === version.id) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
    });
    release.setAttribute('aria-busy', 'true');
    release.textContent = '正在加载版本内容…';
    try {
        if (!cache.has(version.file)) {
            const response = await fetchVersionFile(version.file);
            cache.set(version.file, await response.text());
        }
        if (currentVersion !== version.id) return;
        release.innerHTML = cache.get(version.file);
        release.querySelectorAll('pre code').forEach(block => window.hljs?.highlightElement(block));
    } catch (error) {
        if (currentVersion === version.id) displayError(error);
    } finally {
        if (currentVersion === version.id) release.removeAttribute('aria-busy');
    }
}

async function loadVersions() {
    const response = await fetchVersionFile('versions.json');
    const versions = await response.json();
    for (const version of versions) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'timeline-item';
        button.dataset.version = version.id;
        button.innerHTML = `
            <span class="version-badge">${version.version}</span>
            <span><strong>${version.title}</strong><small>${version.features}</small><small>${version.date}</small></span>`;
        button.addEventListener('click', () => {
            switchVersion(version);
            window.scrollTo({ top: 0, behavior: 'instant' });
        });
        timeline.append(button);
    }
    await switchVersion(versions.find(item => item.active) || versions[0]);
}

loadVersions().catch(displayError);
