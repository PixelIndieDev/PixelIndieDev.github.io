if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/assets/javascript/Caching.js').catch(err => console.warn('Service worker registration failed:', err));
    });
}

const canvas = document.getElementById('hearts');
const ctx = canvas.getContext('2d');

let heartsScale = 1;
function refreshHeartsBackgroundSize() {
    canvas.width = window.visualViewport.width;
    canvas.height = window.visualViewport.height;
    heartsScale = Math.max(1, Math.hypot(canvas.width, canvas.height) / Math.hypot(1920, 1080));
}
refreshHeartsBackgroundSize();

// loading screen
window.addEventListener('load', function() {
    // if error page, then always show the loading screen
    if (!document.querySelector('.error-page')) {
        // minimum wait time
        setTimeout(() => {
            // stop eye animation
            const eyes = document.querySelector('.loader_eyes');
            const eyeStyle = getComputedStyle(eyes);
            eyes.style.transform = eyeStyle.transform;
            eyes.classList.remove('loader_eyes_anim');
            void eyes.offsetWidth;
            eyes.style.transform = '';
            //make invisible
            const loader = document.querySelector('.loader');
            loader.classList.add('invisible');
            const mouth = document.querySelector('.loader_mouth');
            mouth.classList.remove('invisible');

            // set content invisible
            const piggy = document.querySelector('.piggy');
            piggy.classList.remove('invisible');
            const content = document.querySelector('.upperContent');

            content.classList.remove('invisible');
            canvas.classList.remove('blurry');

            setTimeout(() => {loader.style.display = 'none';}, 500); 
        }, 100);
    }
});

// hearts on the background
const hearts = [];

const heartsAmount = 50;
const heartsSize = 30;
const heartsFallSpeed = 0.45;
const heartsSwaySpeed = 0.01;

class Heart {
    constructor() {
        this.reset();
    }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = -20 * heartsScale;
        this.size = Math.random() * heartsSize + (heartsSize * 0.4);
        this.speed = Math.random() * heartsFallSpeed + (heartsFallSpeed * 0.5);
        this.opacity = Math.random() * 0.7 + 0.3;
        this.sway = Math.random() * 1 - 0.5;
        this.swaySpeed = Math.random() * heartsSwaySpeed + (heartsSwaySpeed * 0.5);
        this.angle = 0;
        this.rotation = (Math.random() - 0.5) * 0.3;
    }
}

for (let i = 0; i < heartsAmount; i++) {
    const h = new Heart();
    h.y = Math.random() * canvas.height;
    hearts.push(h);
}

const heartSpriteCache = new Map();
const SPRITE_SIZE_STEP = 2;
let heartSpriteDpr = 0;
function getHeartSprite(size, dpr) {
    if (dpr !== heartSpriteDpr) {
        heartSpriteCache.clear();
        heartSpriteDpr = dpr;
    }

    const bucketedSize = Math.round(size / SPRITE_SIZE_STEP) * SPRITE_SIZE_STEP;
    const cached = heartSpriteCache.get(bucketedSize);
    if (cached) return cached;
    const padding = bucketedSize * 0.6;
    const boxSize = bucketedSize + padding;
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = boxSize * dpr;
    spriteCanvas.height = boxSize * dpr;
    const sctx = spriteCanvas.getContext('2d');
    sctx.scale(dpr, dpr);
    sctx.translate(boxSize / 2, boxSize / 2);
    sctx.fillStyle = '#ffffff';
    sctx.beginPath();
    sctx.moveTo(0, -bucketedSize * 0.25);
    sctx.bezierCurveTo(bucketedSize * 0.5, -bucketedSize * 0.75, bucketedSize, -bucketedSize * 0.1, 0, bucketedSize * 0.5);
    sctx.bezierCurveTo(-bucketedSize, -bucketedSize * 0.1, -bucketedSize * 0.5, -bucketedSize * 0.75, 0, -bucketedSize * 0.25);
    sctx.fill();
    heartSpriteCache.set(bucketedSize, spriteCanvas);
    return spriteCanvas;
}

function drawHeart(x, y, size, opacity, rotation, dpr) {
    const sprite = getHeartSprite(size, dpr);
    const drawSize = sprite.width / dpr;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    ctx.setTransform(cos, sin, -sin, cos, x, y);
    ctx.globalAlpha = opacity;
    ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
}

let lastTime = performance.now();
function animate(now) {
    const delta = Math.min((now - lastTime) / (1000 / 60), 5);
    lastTime = now;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const h of hearts) {
        h.angle += h.swaySpeed * delta;
        h.x += Math.sin(h.angle) * h.sway * heartsScale * delta;
        h.y += h.speed * heartsScale * delta;
        h.rotation += 0.005 * delta;
        if (h.y > canvas.height + 30 * heartsScale) h.reset();
        drawHeart(h.x, h.y, h.size * heartsScale, h.opacity, h.rotation, dpr);
    }
    requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

let resizeTimeout = null;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        const scaleX = window.innerWidth / canvas.width;
        const scaleY = window.innerHeight / canvas.height;
        hearts.forEach(h => {
            h.x *= scaleX;
            h.y *= scaleY;
        });
        refreshHeartsBackgroundSize();
    }, 150);
});

class MenuResizer {
    static RESIZING_CLASS = 'menuResizing';
    static DURATION_MS = 300; // must match trans time in .menuResizing in mainCSS.css

    static measure() {
        const menu = document.querySelector('.menu');
        return menu ? menu.getBoundingClientRect().height : null;
    }

    static animateFrom(oldHeight) {
        const menu = document.querySelector('.menu');
        if (!menu || oldHeight === null) return;

        const newHeight = menu.getBoundingClientRect().height;
        if (Math.abs(newHeight - oldHeight) < 1) return;

        menu.classList.add(MenuResizer.RESIZING_CLASS);
        menu.style.height = oldHeight + 'px';
        void menu.offsetHeight;
        menu.style.height = newHeight + 'px';

        let finished = false;
        const finish = () => {
            if (finished) return;
            finished = true;
            menu.classList.remove(MenuResizer.RESIZING_CLASS);
            menu.style.height = '';
        };
        menu.addEventListener('transitionend', (e) => {
            if (e.target === menu && e.propertyName === 'height') finish();
        });
        setTimeout(finish, MenuResizer.DURATION_MS + 100);
    }
}

// content switching
function navigateTo(url, isHistoryNavigation = false) {
    fetch(url).then(res => {
        if (!res.ok) throw new Error(`page request failed with status ${res.status}`);
        return res.text();
    }).then(html => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const newContent = doc.querySelector('.content');

        const existingHrefs = new Set([...document.querySelectorAll('link[rel="stylesheet"]')].map(l => l.getAttribute('href')));
        const pendingLinks = [...doc.head.querySelectorAll('link[rel="stylesheet"]')].filter(link => !existingHrefs.has(link.getAttribute('href')));

        function doSwap() {
            const newPiggy = doc.querySelector('.piggy');
            const existingPiggy = document.querySelector('.piggy');
            newPiggy.classList.remove('invisible');
            const newChildren = [...newPiggy.children];
            const existingChildren = [...existingPiggy.children];
            // remove children if missing
            existingChildren.forEach(existingChild => {
                const existingClass = existingChild.getAttribute('class') || "";
                if (!newChildren.some(c => (c.getAttribute('class') || "") === existingClass)) {
                    if (!existingChild.classList.contains('eyes')) {
                        existingChild.remove();
                    }
                }
            });
            // add children if missing
            newChildren.forEach((newChild, index) => {
                const newClass = newChild.getAttribute('class') || "";
                const existing = [...existingPiggy.children].find(c => (c.getAttribute('class') || "") === newClass);
                if (!existing) {
                    if (!newChild.classList.contains('eyes')) {
                        const ref = existingPiggy.children[index] || null;
                        existingPiggy.insertBefore(newChild.cloneNode(true), ref);
                    }
                }
            });
            newPiggy.style.animation = 'none';

            const oldMenuHeight = MenuResizer.measure();
            document.querySelector('.content').replaceWith(newContent);
            MenuResizer.animateFrom(oldMenuHeight);
            document.title = doc.title;

            if (!isHistoryNavigation) history.pushState({}, '', url);

            const scripts = newContent.querySelectorAll('script');
            if (scripts.length === 0) {
                runRecallTriggers();
            } else {
                let scriptsLoaded = 0;
                const onScriptDone = () => {
                    scriptsLoaded++;
                    if (scriptsLoaded === scripts.length) runRecallTriggers();
                };
                scripts.forEach(oldScript => {
                    const newScript = document.createElement('script');
                    [...oldScript.attributes].forEach(attr => newScript.setAttribute(attr.name, attr.value));
                    newScript.onload = onScriptDone;
                    newScript.onerror = onScriptDone;
                    oldScript.replaceWith(newScript);
                });
            }
        }

        if (pendingLinks.length === 0) {
            doSwap();
        } else {
            let loaded = 0;
            const onLinkDone = () => {
                loaded++;
                if (loaded === pendingLinks.length) doSwap();
            };
            pendingLinks.forEach(link => {
                const newLink = document.createElement('link');
                newLink.rel = 'stylesheet';
                newLink.href = link.getAttribute('href');
                newLink.onload = onLinkDone;
                newLink.onerror = onLinkDone;
                document.head.appendChild(newLink);
            });
        }
    }).catch(err => {
        console.warn('Content switch failed, loading the page normally:', err);
        location.href = url;
    });
}

function runRecallTriggers() {
    if (typeof resetPiggyEmotion === 'function') resetPiggyEmotion();
    if (typeof recallTriggers === 'function') recallTriggers();
    checkAlreadyHovered();
}

// don't add 404 error page button to the selectors, force website refresh
document.body.addEventListener('click', (e) => {
    const link = e.target.closest('.content a');
    if (!link || link.origin !== window.location.origin) return;
    e.preventDefault();
    navigateTo(link.href);
});

let pressedMenuLink = null;
document.body.addEventListener('mousedown', (e) => {
    const link = e.target.closest('.menu a');
    if (link && link.origin === window.location.origin) {
        pressedMenuLink = link;
    }
});

window.addEventListener('popstate', () => {
    navigateTo(location.href, true);
});

function checkAlreadyHovered() {
    const hovered = [...document.querySelectorAll(':hover')];
    if (hovered.length === 0) return;
    const deepest = hovered[hovered.length - 1];

    let el = deepest;
    while (el && el !== document.body) {
        if (el.matches('[class*="Trigger_bg_"]')) {
            el.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
        }
        el = el.parentElement;
    }
}

document.addEventListener('mouseup', function() {
    if (pressedMenuLink) {
        const btn = pressedMenuLink;
        pressedMenuLink = null;
        if (!btn.matches(':hover')) {
            navigateTo(btn.href);
        }
    }
});

document.addEventListener('touchstart', () => {}, { passive: true });
