//  REGISTER PLUGINS
gsap.registerPlugin(ScrollTrigger, TextPlugin);

//  SMOOTH SCROLL (Lenis)
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

//  PROGRESS BAR
const progressBar = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
    const st = window.scrollY || document.documentElement.scrollTop;
    const dh = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (dh > 0 ? (st / dh) * 100 : 0) + '%';
});

//  PARTICLES — disabled on mobile for performance (CSS hides canvas)
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.opacity = Math.random() * 0.5 + 0.1;
        this.life = Math.random() * 400 + 300;
        this.maxLife = this.life;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life--;
        if (this.life <= 0) this.reset();
        if (this.x < -20) this.x = canvas.width + 20;
        if (this.x > canvas.width + 20) this.x = -20;
        if (this.y < -20) this.y = canvas.height + 20;
        if (this.y > canvas.height + 20) this.y = -20;
    }
    draw() {
        const alpha = (this.life / this.maxLife) * this.opacity;
        ctx.fillStyle = `rgba(150, 10, 228, ${alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}
for (let i = 0; i < 60; i++) particles.push(new Particle());

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animateParticles);
}
animateParticles();

//  CUSTOM SPLIT TEXT
function customSplitText(element, type) {
    const text = element.innerText;
    element.innerHTML = '';
    if (type === 'char') {
        text.split('').forEach(ch => {
            const span = document.createElement('span');
            span.innerText = ch === ' ' ? '\u00A0' : ch;
            span.className = 'char';
            span.style.display = 'inline-block';
            element.appendChild(span);
        });
    } else if (type === 'word') {
        text.split(' ').forEach((w, i, arr) => {
            const span = document.createElement('span');
            span.innerText = w + (i < arr.length - 1 ? '\u00A0' : '');
            span.className = 'word';
            span.style.display = 'inline-block';
            element.appendChild(span);
        });
    } else if (type === 'line') {
        text.split('\n').forEach(line => {
            const span = document.createElement('span');
            span.innerText = line || '\u00A0';
            span.className = 'line';
            span.style.display = 'block';
            element.appendChild(span);
        });
    }
    return element.children;
}

//  LOADING & HERO
const tlLoad = gsap.timeline();
const loadObj = { val: 0 };
gsap.to(loadObj, {
    val: 100,
    duration: 1.6,
    ease: 'power3.inOut',
    onUpdate: () => {
        const v = Math.floor(loadObj.val);
        document.getElementById('loaderBar').style.width = v + '%';
        document.getElementById('loaderCounter').innerText = v + '%';
    }
});
tlLoad.to('.loader-text', { y: -50, opacity: 0, duration: 0.5, ease: 'power2.in' }, '+=0.3')
    .to('.loader', { yPercent: -100, duration: 0.8, ease: 'power4.inOut' })
    .from('.hero-line', { y: 100, stagger: 0.15, duration: 1, ease: 'back.out(1.5)' }, '-=0.4')
    .from('.hero-sub', { opacity: 0, y: 20, duration: 1 }, '-=0.5')
    .from('.parallax-bg', { scale: 0, duration: 2, ease: 'power3.out' }, '-=1');

gsap.to('.parallax-bg', {
    y: 300,
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
});

//  MOTION & SCALE — EFFECTS ENGINE
const basicTarget = document.getElementById('basicTarget');
const basicCodePanel = document.getElementById('basicCode');

function resetTarget() {
    gsap.killTweensOf(basicTarget);
    gsap.set(basicTarget, {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        rotationX: 0,
        rotationY: 0,
        skewX: 0,
        skewY: 0,
        opacity: 1,
        borderRadius: '14px',
        transformPerspective: 0,
        z: 0
    });
}

const codeMap = {};

function setCode(name, snippet) {
    codeMap[name] = snippet;
}

const basicEffects = {};

//  BASIC MOTION 
const basicMoves = [
    'Move Right',
    'Move Left',
    'Move Up',
    'Move Down',
    'Diagonal Left-Up',
    'Diagonal Right-Up',
    'Diagonal Left-Down',
    'Diagonal Right-Down',
    'Slide In Left',
    'Slide In Right',
    'Slide In Top',
    'Slide In Bottom'
];

basicMoves.forEach(name => {
    basicEffects[name] = () => {
        resetTarget();
        const map = {
            'Move Right': { x: 150 },
            'Move Left': { x: -150 },
            'Move Up': { y: -100 },
            'Move Down': { y: 100 },
            'Diagonal Left-Up': { x: -120, y: -80 },
            'Diagonal Right-Up': { x: 120, y: -80 },
            'Diagonal Left-Down': { x: -120, y: 80 },
            'Diagonal Right-Down': { x: 120, y: 80 },
            'Slide In Left': { x: 0, fromX: -200 },
            'Slide In Right': { x: 0, fromX: 200 },
            'Slide In Top': { y: 0, fromY: -200 },
            'Slide In Bottom': { y: 0, fromY: 200 }
        };
        const cfg = map[name];
        if (cfg.fromX !== undefined) {
            gsap.set(basicTarget, { x: cfg.fromX });
            gsap.to(basicTarget, { x: cfg.x, duration: 1, ease: 'power2.out' });
        } else if (cfg.fromY !== undefined) {
            gsap.set(basicTarget, { y: cfg.fromY });
            gsap.to(basicTarget, { y: cfg.y, duration: 1, ease: 'power2.out' });
        } else {
            gsap.to(basicTarget, { ...cfg, duration: 1, ease: 'power2.out' });
        }
    };
    const cfg = {
        'Move Right': 'gsap.to(".box", { x:150, duration:1, ease:"power2.out" });',
        'Move Left': 'gsap.to(".box", { x:-150, duration:1, ease:"power2.out" });',
        'Move Up': 'gsap.to(".box", { y:-100, duration:1, ease:"power2.out" });',
        'Move Down': 'gsap.to(".box", { y:100, duration:1, ease:"power2.out" });',
        'Diagonal Left-Up': 'gsap.to(".box", { x:-120, y:-80, duration:1 });',
        'Diagonal Right-Up': 'gsap.to(".box", { x:120, y:-80, duration:1 });',
        'Diagonal Left-Down': 'gsap.to(".box", { x:-120, y:80, duration:1 });',
        'Diagonal Right-Down': 'gsap.to(".box", { x:120, y:80, duration:1 });',
        'Slide In Left': 'gsap.set(".box",{x:-200}); gsap.to(".box",{x:0,duration:1,ease:"power2.out"});',
        'Slide In Right': 'gsap.set(".box",{x:200}); gsap.to(".box",{x:0,duration:1,ease:"power2.out"});',
        'Slide In Top': 'gsap.set(".box",{y:-200}); gsap.to(".box",{y:0,duration:1,ease:"power2.out"});',
        'Slide In Bottom': 'gsap.set(".box",{y:200}); gsap.to(".box",{y:0,duration:1,ease:"power2.out"});'
    };
    setCode(name, cfg[name] || `gsap.to(".box", { /* ${name} */ });`);
});

//  ADVANCED MOTION 
const advancedMoves = [
    'Bounce Left',
    'Bounce Right',
    'Bounce Up',
    'Bounce Down',
    'Elastic Move',
    'Spring Move',
    'Wobble Motion',
    'Shake Motion',
    'Circular Motion',
    'Figure-8 Motion',
    'Spiral Motion',
    'Arc Motion',
    'Zig-Zag Motion',
    'Wave Motion',
    'S-Curve Motion',
    'Bezier Path Motion',
    'Random Motion'
];

advancedMoves.forEach(name => {
    basicEffects[name] = () => {
        resetTarget();
        const map = {
            'Bounce Left': { x: -120, ease: 'bounce.out', duration: 1.5 },
            'Bounce Right': { x: 120, ease: 'bounce.out', duration: 1.5 },
            'Bounce Up': { y: -100, ease: 'bounce.out', duration: 1.5 },
            'Bounce Down': { y: 100, ease: 'bounce.out', duration: 1.5 },
            'Elastic Move': { x: 100, y: -60, ease: 'elastic.out(1,0.4)', duration: 2 },
            'Spring Move': { x: 120, ease: 'elastic.out(1,0.3)', duration: 1.8 },
        };
        if (map[name]) {
            gsap.to(basicTarget, map[name]);
            return;
        }
        if (name === 'Wobble Motion') {
            gsap.to(basicTarget, { rotation: 25, duration: 0.1, yoyo: true, repeat: 5 });
        } else if (name === 'Shake Motion') {
            gsap.to(basicTarget, { x: 12, duration: 0.05, repeat: 14, yoyo: true, ease: 'power1.inOut' });
        } else if (name === 'Circular Motion') {
            gsap.to(basicTarget, {
                duration: 2,
                repeat: -1,
                ease: 'none',
                onUpdate: function () {
                    const p = this.progress() * Math.PI * 2;
                    gsap.set(basicTarget, { x: Math.cos(p) * 100, y: Math.sin(p) * 100 });
                }
            });
        } else if (name === 'Figure-8 Motion') {
            gsap.to(basicTarget, {
                duration: 3,
                repeat: -1,
                ease: 'none',
                onUpdate: function () {
                    const t = this.progress() * Math.PI * 2;
                    gsap.set(basicTarget, { x: Math.sin(t) * 120, y: Math.sin(2 * t) * 60 });
                }
            });
        } else if (name === 'Spiral Motion') {
            gsap.to(basicTarget, {
                duration: 2.5,
                repeat: -1,
                ease: 'none',
                onUpdate: function () {
                    const t = this.progress() * Math.PI * 2 * 3;
                    const r = this.progress() * 100;
                    gsap.set(basicTarget, { x: Math.cos(t) * r, y: Math.sin(t) * r });
                }
            });
        } else if (name === 'Arc Motion') {
            gsap.to(basicTarget, {
                duration: 2,
                repeat: -1,
                ease: 'power1.inOut',
                yoyo: true,
                onUpdate: function () {
                    const p = this.progress();
                    gsap.set(basicTarget, { x: (p - 0.5) * 200, y: -Math.sin(p * Math.PI) * 80 });
                }
            });
        } else if (name === 'Zig-Zag Motion') {
            const tl = gsap.timeline({ repeat: -1, repeatDelay: 0 });
            tl.to(basicTarget, { x: 40, y: -30, duration: 0.5 })
                .to(basicTarget, { x: 80, y: 30, duration: 0.5 })
                .to(basicTarget, { x: 120, y: -30, duration: 0.5 })
                .to(basicTarget, { x: 160, y: 30, duration: 0.5 })
                .to(basicTarget, { x: 0, y: 0, duration: 0.5 });
        } else if (name === 'Wave Motion') {
            gsap.to(basicTarget, {
                duration: 2,
                repeat: -1,
                ease: 'none',
                onUpdate: function () {
                    const p = this.progress();
                    gsap.set(basicTarget, { x: p * 200 - 100, y: Math.sin(p * Math.PI * 4) * 30 });
                }
            });
        } else if (name === 'S-Curve Motion') {
            gsap.to(basicTarget, {
                duration: 2.5,
                repeat: -1,
                ease: 'none',
                onUpdate: function () {
                    const t = this.progress() * Math.PI * 2;
                    gsap.set(basicTarget, { x: Math.sin(t) * 100, y: Math.cos(t * 2) * 50 });
                }
            });
        } else if (name === 'Bezier Path Motion') {
            const tl = gsap.timeline({ repeat: -1 });
            tl.to(basicTarget, { x: 100, y: -80, duration: 1.5, ease: 'power1.inOut' })
                .to(basicTarget, { x: 200, y: 20, duration: 1.5, ease: 'power1.inOut' })
                .to(basicTarget, { x: 0, y: 0, duration: 1.5, ease: 'power1.inOut' });
        } else if (name === 'Random Motion') {
            const moveRand = () => {
                gsap.to(basicTarget, {
                    x: (Math.random() - 0.5) * 250,
                    y: (Math.random() - 0.5) * 200,
                    duration: 0.8,
                    ease: 'power2.out',
                    onComplete: moveRand
                });
            };
            moveRand();
        }
    };
    const c = {
        'Bounce Left': 'gsap.to(".box", { x:-120, duration:1.5, ease:"bounce.out" });',
        'Bounce Right': 'gsap.to(".box", { x:120, duration:1.5, ease:"bounce.out" });',
        'Bounce Up': 'gsap.to(".box", { y:-100, duration:1.5, ease:"bounce.out" });',
        'Bounce Down': 'gsap.to(".box", { y:100, duration:1.5, ease:"bounce.out" });',
        'Elastic Move': 'gsap.to(".box", { x:100, y:-60, duration:2, ease:"elastic.out(1,0.4)" });',
        'Spring Move': 'gsap.to(".box", { x:120, duration:1.8, ease:"elastic.out(1,0.3)" });',
        'Wobble Motion': 'gsap.to(".box", { rotation:25, duration:0.1, yoyo:true, repeat:5 });',
        'Shake Motion': 'gsap.to(".box", { x:12, duration:0.05, repeat:14, yoyo:true, ease:"power1.inOut" });',
        'Circular Motion': 'gsap.to(".box", { duration:2, repeat:-1, onUpdate:()=>{ gsap.set(".box",{x:cos(angle)*100,y:sin(angle)*100}); } });',
        'Figure-8 Motion': 'gsap.to(".box", { duration:3, repeat:-1, onUpdate:()=>{ gsap.set(".box",{x:sin(t)*120,y:sin(2*t)*60}); } });',
        'Spiral Motion': 'gsap.to(".box", { duration:2.5, repeat:-1, onUpdate:()=>{ const r=progress*100; gsap.set(".box",{x:cos(t)*r,y:sin(t)*r}); } });',
        'Arc Motion': 'gsap.to(".box", { duration:2, repeat:-1, yoyo:true, onUpdate:()=>{ gsap.set(".box",{x:(p-0.5)*200,y:-sin(p*PI)*80}); } });',
        'Zig-Zag Motion': 'gsap.timeline({repeat:-1}).to(".box",{x:40,y:-30,dur:0.5}).to(".box",{x:80,y:30,dur:0.5})...',
        'Wave Motion': 'gsap.to(".box", { duration:2, repeat:-1, onUpdate:()=>{ gsap.set(".box",{x:p*200-100,y:sin(p*PI*4)*30}); } });',
        'S-Curve Motion': 'gsap.to(".box", { duration:2.5, repeat:-1, onUpdate:()=>{ const t=p*PI*2; gsap.set(".box",{x:sin(t)*100,y:cos(t*2)*50}); } });',
        'Bezier Path Motion': 'gsap.timeline({repeat:-1}).to(".box",{x:100,y:-80,dur:1.5}).to(".box",{x:200,y:20,dur:1.5}).to(".box",{x:0,y:0,dur:1.5});',
        'Random Motion': 'const move=()=>{ gsap.to(".box",{x:rand()*250-125,y:rand()*200-100,dur:0.8,onComplete:move}); }; move();'
    };
    setCode(name, c[name] || `gsap.to(".box", { /* ${name} */ });`);
});

//  SCALE BASIC 
const scaleBasic = ['Scale Up', 'Scale Down', 'Zoom In', 'Zoom Out', 'Grow Effect', 'Shrink Effect', 'Expand Effect',
    'Compress Effect', 'Scale X', 'Scale Y'
];
scaleBasic.forEach(name => {
    basicEffects[name] = () => {
        resetTarget();
        const map = {
            'Scale Up': { scale: 1.5 },
            'Scale Down': { scale: 0.5 },
            'Zoom In': { scale: 0, opacity: 0, from: true },
            'Zoom Out': { scale: 0, opacity: 0 },
            'Grow Effect': { scale: 2 },
            'Shrink Effect': { scale: 0.3 },
            'Expand Effect': { scaleX: 1.8 },
            'Compress Effect': { scaleY: 0.6 },
            'Scale X': { scaleX: 1.8 },
            'Scale Y': { scaleY: 1.8 }
        };
        const cfg = map[name];
        if (cfg.from) {
            gsap.from(basicTarget, { scale: cfg.scale, opacity: cfg.opacity, duration: 1, ease: 'power2.out' });
        } else {
            gsap.to(basicTarget, { ...cfg, duration: 1, ease: 'power2.out' });
        }
    };
    const c = {
        'Scale Up': 'gsap.to(".box", { scale:1.5, duration:1, ease:"power2.out" });',
        'Scale Down': 'gsap.to(".box", { scale:0.5, duration:1, ease:"power2.out" });',
        'Zoom In': 'gsap.from(".box", { scale:0, opacity:0, duration:1, ease:"power2.out" });',
        'Zoom Out': 'gsap.to(".box", { scale:0, opacity:0, duration:1, ease:"power2.out" });',
        'Grow Effect': 'gsap.to(".box", { scale:2, duration:1.5, ease:"power3.out" });',
        'Shrink Effect': 'gsap.to(".box", { scale:0.3, duration:1.5, ease:"power3.in" });',
        'Expand Effect': 'gsap.to(".box", { scaleX:1.8, duration:1 });',
        'Compress Effect': 'gsap.to(".box", { scaleY:0.6, duration:1 });',
        'Scale X': 'gsap.to(".box", { scaleX:1.8, duration:1 });',
        'Scale Y': 'gsap.to(".box", { scaleY:1.8, duration:1 });'
    };
    setCode(name, c[name]);
});

//  ENTRANCE & HOVER SCALE 
const scaleEntrance = [
    'Pop In', 'Pop Out', 'Bounce Scale', 'Elastic Scale', 'Pulse Scale',
    'Heartbeat Scale', 'Spring Scale', 'Smooth Scale In', 'Smooth Scale Out',
    'Overshoot Scale', 'Hover Scale', 'Hover Zoom In', 'Hover Zoom Out',
    'Hover Expand', 'Hover Shrink', 'Hover Pulse', 'Hover Grow',
    'Hover Compress', 'Hover Bounce', 'Hover Stretch', 'Hover Squeeze'
];
scaleEntrance.forEach(name => {
    basicEffects[name] = () => {
        resetTarget();
        const map = {
            'Pop In': { scale: 0, opacity: 0, from: true, ease: 'elastic.out(1,0.5)', duration: 1 },
            'Pop Out': { scale: 0, opacity: 0, ease: 'back.in(1.5)', duration: 1 },
            'Bounce Scale': { scale: 1.5, ease: 'bounce.out', duration: 1.2 },
            'Elastic Scale': { scale: 1.6, ease: 'elastic.out(1,0.4)', duration: 1.8 },
            'Pulse Scale': { scale: 1.25, duration: 0.4, yoyo: true, repeat: 3 },
            'Heartbeat Scale': { custom: 'heartbeat' },
            'Spring Scale': { scale: 1.4, ease: 'elastic.out(1,0.3)', duration: 1.5 },
            'Smooth Scale In': { scale: 0, opacity: 0, from: true, duration: 1.2, ease: 'power3.out' },
            'Smooth Scale Out': { scale: 0, opacity: 0, duration: 1.2, ease: 'power3.in' },
            'Overshoot Scale': { scale: 1.5, ease: 'back.out(2)', duration: 1 },
            'Hover Scale': { scale: 1.15, duration: 0.4 },
            'Hover Zoom In': { scale: 1.3, duration: 0.4 },
            'Hover Zoom Out': { scale: 0.8, duration: 0.4 },
            'Hover Expand': { scaleX: 1.3, duration: 0.4 },
            'Hover Shrink': { scaleY: 0.7, duration: 0.4 },
            'Hover Pulse': { scale: 1.1, duration: 0.3, yoyo: true, repeat: 1 },
            'Hover Grow': { scale: 1.4, duration: 0.5 },
            'Hover Compress': { scaleX: 0.7, duration: 0.4 },
            'Hover Bounce': { scale: 1.3, ease: 'bounce.out', duration: 0.6 },
            'Hover Stretch': { scaleX: 1.4, scaleY: 0.9, duration: 0.4 },
            'Hover Squeeze': { scaleX: 0.8, scaleY: 1.2, duration: 0.4 }
        };
        const cfg = map[name];
        if (cfg && cfg.custom === 'heartbeat') {
            const tl = gsap.timeline({ repeat: 2 });
            tl.to(basicTarget, { scale: 1.3, duration: 0.2 })
                .to(basicTarget, { scale: 1, duration: 0.1 })
                .to(basicTarget, { scale: 1.2, duration: 0.2 })
                .to(basicTarget, { scale: 1, duration: 0.1 });
        } else if (cfg) {
            if (cfg.from) {
                gsap.from(basicTarget, {
                    scale: cfg.scale, opacity: cfg.opacity, duration: cfg.duration,
                    ease: cfg.ease
                });
            } else {
                gsap.to(basicTarget, { ...cfg });
            }
        }
    };
    const c = {
        'Pop In': 'gsap.from(".box", { scale:0, opacity:0, duration:1, ease:"elastic.out(1,0.5)" });',
        'Pop Out': 'gsap.to(".box", { scale:0, opacity:0, duration:1, ease:"back.in(1.5)" });',
        'Bounce Scale': 'gsap.to(".box", { scale:1.5, duration:1.2, ease:"bounce.out" });',
        'Elastic Scale': 'gsap.to(".box", { scale:1.6, duration:1.8, ease:"elastic.out(1,0.4)" });',
        'Pulse Scale': 'gsap.to(".box", { scale:1.25, duration:0.4, yoyo:true, repeat:3 });',
        'Heartbeat Scale': 'gsap.timeline({repeat:2}).to(".box",{scale:1.3,dur:0.2}).to(".box",{scale:1,dur:0.1})...',
        'Spring Scale': 'gsap.to(".box", { scale:1.4, duration:1.5, ease:"elastic.out(1,0.3)" });',
        'Smooth Scale In': 'gsap.from(".box", { scale:0, opacity:0, duration:1.2, ease:"power3.out" });',
        'Smooth Scale Out': 'gsap.to(".box", { scale:0, opacity:0, duration:1.2, ease:"power3.in" });',
        'Overshoot Scale': 'gsap.to(".box", { scale:1.5, duration:1, ease:"back.out(2)" });',
        'Hover Scale': 'gsap.to(".box", { scale:1.15, duration:0.4 });',
        'Hover Zoom In': 'gsap.to(".box", { scale:1.3, duration:0.4 });',
        'Hover Zoom Out': 'gsap.to(".box", { scale:0.8, duration:0.4 });',
        'Hover Expand': 'gsap.to(".box", { scaleX:1.3, duration:0.4 });',
        'Hover Shrink': 'gsap.to(".box", { scaleY:0.7, duration:0.4 });',
        'Hover Pulse': 'gsap.to(".box", { scale:1.1, duration:0.3, yoyo:true, repeat:1 });',
        'Hover Grow': 'gsap.to(".box", { scale:1.4, duration:0.5 });',
        'Hover Compress': 'gsap.to(".box", { scaleX:0.7, duration:0.4 });',
        'Hover Bounce': 'gsap.to(".box", { scale:1.3, duration:0.6, ease:"bounce.out" });',
        'Hover Stretch': 'gsap.to(".box", { scaleX:1.4, scaleY:0.9, duration:0.4 });',
        'Hover Squeeze': 'gsap.to(".box", { scaleX:0.8, scaleY:1.2, duration:0.4 });'
    };
    setCode(name, c[name] || `gsap.to(".box", { /* ${name} */ });`);
});

//  DYNAMIC & 3D SCALE 
const scaleDynamic = [
    'Ripple Scale', 'Wave Scale', 'Sequential Scale', 'Random Scale',
    'Loop Scale', 'Infinite Pulse', 'Scale Breathing', 'Beat Scale',
    'Explode Scale', 'Perspective Scale', 'Depth Scale',
    '3D Zoom In', '3D Zoom Out', 'Scale Rotate Combo',
    'Flip Scale', 'Card Expand Scale', 'Modal Scale In',
    'Hero Scale Reveal', 'Morph Scale'
];
scaleDynamic.forEach(name => {
    basicEffects[name] = () => {
        resetTarget();
        const map = {
            'Ripple Scale': { scale: 1.4, duration: 0.2 },
            'Wave Scale': { scale: 1.1, duration: 0.5, yoyo: true, repeat: 2, ease: 'sine.inOut' },
            'Sequential Scale': { custom: 'seq' },
            'Random Scale': { custom: 'rand' },
            'Loop Scale': { scale: 1.5, duration: 1, repeat: -1, yoyo: true, ease: 'sine.inOut' },
            'Infinite Pulse': { scale: 1.15, duration: 0.8, repeat: -1, yoyo: true, ease: 'sine.inOut' },
            'Scale Breathing': { scale: 1.08, duration: 2, repeat: -1, yoyo: true, ease: 'sine.inOut' },
            'Beat Scale': { custom: 'beat' },
            'Explode Scale': { scale: 2.5, opacity: 0, duration: 0.8, ease: 'power2.in' },
            'Perspective Scale': { scale: 1.5, transformPerspective: 600, rotationX: 20, duration: 1 },
            'Depth Scale': { scale: 1.8, transformPerspective: 800, z: 100, duration: 1.5 },
            '3D Zoom In': { scale: 0.5, rotationX: 45, opacity: 0, from: true, duration: 1.2 },
            '3D Zoom Out': { scale: 0.5, rotationX: -45, opacity: 0, duration: 1.2 },
            'Scale Rotate Combo': { scale: 1.5, rotation: 180, duration: 1.5 },
            'Flip Scale': { scale: 1.5, rotationY: 180, duration: 1.5 },
            'Card Expand Scale': { scaleX: 1.6, scaleY: 1.1, duration: 0.8 },
            'Modal Scale In': { scale: 0.8, opacity: 0, from: true, duration: 0.6, ease: 'back.out(1.5)' },
            'Hero Scale Reveal': { scale: 2, opacity: 0, from: true, duration: 1.5, ease: 'power3.out' },
            'Morph Scale': { scaleX: 0.5, scaleY: 2, borderRadius: '50%', duration: 1.2 }
        };
        const cfg = map[name];
        if (cfg) {
            if (cfg.custom === 'seq') {
                const tl = gsap.timeline();
                tl.to(basicTarget, { scale: 1.3, duration: 0.3 })
                    .to(basicTarget, { scale: 0.8, duration: 0.3 })
                    .to(basicTarget, { scale: 1, duration: 0.3 });
            } else if (cfg.custom === 'rand') {
                gsap.to(basicTarget, { scale: Math.random() * 1.5 + 0.5, duration: 0.8 });
            } else if (cfg.custom === 'beat') {
                const tl = gsap.timeline({ repeat: -1 });
                tl.to(basicTarget, { scale: 1.3, duration: 0.15 })
                    .to(basicTarget, { scale: 1, duration: 0.15 })
                    .to(basicTarget, { scale: 1.2, duration: 0.15 })
                    .to(basicTarget, { scale: 1, duration: 0.15 })
                    .to(basicTarget, { scale: 1, duration: 0.4 });
            } else if (cfg.from) {
                gsap.from(basicTarget, {
                    scale: cfg.scale, opacity: cfg.opacity, duration: cfg.duration,
                    ease: cfg.ease || 'power2.out'
                });
            } else {
                gsap.to(basicTarget, { ...cfg });
            }
        }
    };
    const c = {
        'Ripple Scale': 'gsap.to(".box", { scale:1.4, duration:0.2 });',
        'Wave Scale': 'gsap.to(".box", { scale:1.1, duration:0.5, yoyo:true, repeat:2, ease:"sine.inOut" });',
        'Sequential Scale': 'gsap.timeline().to(".box",{scale:1.3,dur:0.3}).to(".box",{scale:0.8,dur:0.3}).to(".box",{scale:1,dur:0.3});',
        'Random Scale': 'gsap.to(".box", { scale: Math.random()*1.5+0.5, duration:0.8 });',
        'Loop Scale': 'gsap.to(".box", { scale:1.5, duration:1, repeat:-1, yoyo:true, ease:"sine.inOut" });',
        'Infinite Pulse': 'gsap.to(".box", { scale:1.15, duration:0.8, repeat:-1, yoyo:true, ease:"sine.inOut" });',
        'Scale Breathing': 'gsap.to(".box", { scale:1.08, duration:2, repeat:-1, yoyo:true, ease:"sine.inOut" });',
        'Beat Scale': 'gsap.timeline({repeat:-1}).to(".box",{scale:1.3,dur:0.15}).to(".box",{scale:1,dur:0.15})...',
        'Explode Scale': 'gsap.to(".box", { scale:2.5, opacity:0, duration:0.8, ease:"power2.in" });',
        'Perspective Scale': 'gsap.to(".box", { scale:1.5, transformPerspective:600, rotationX:20, duration:1 });',
        'Depth Scale': 'gsap.to(".box", { scale:1.8, transformPerspective:800, z:100, duration:1.5 });',
        '3D Zoom In': 'gsap.from(".box", { scale:0.5, rotationX:45, opacity:0, duration:1.2 });',
        '3D Zoom Out': 'gsap.to(".box", { scale:0.5, rotationX:-45, opacity:0, duration:1.2 });',
        'Scale Rotate Combo': 'gsap.to(".box", { scale:1.5, rotation:180, duration:1.5 });',
        'Flip Scale': 'gsap.to(".box", { scale:1.5, rotationY:180, duration:1.5 });',
        'Card Expand Scale': 'gsap.to(".box", { scaleX:1.6, scaleY:1.1, duration:0.8 });',
        'Modal Scale In': 'gsap.from(".box", { scale:0.8, opacity:0, duration:0.6, ease:"back.out(1.5)" });',
        'Hero Scale Reveal': 'gsap.from(".box", { scale:2, opacity:0, duration:1.5, ease:"power3.out" });',
        'Morph Scale': 'gsap.to(".box", { scaleX:0.5, scaleY:2, borderRadius:"50%", duration:1.2 });'
    };
    setCode(name, c[name] || `gsap.to(".box", { /* ${name} */ });`);
});

//  RESET 
basicEffects['Reset'] = () => {
    resetTarget();
    basicCodePanel.innerHTML = `<span class="comment">// Reset complete</span>`;
};
setCode('Reset', 'gsap.to(".box", { x:0, y:0, scale:1, rotation:0, clearProps:"all" });');

//  RENDER BUTTONS
function createButtons(keys, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    keys.forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.innerText = key;
        btn.onclick = () => {
            if (basicEffects[key]) {
                basicEffects[key]();
                const code = codeMap[key] || `gsap.to(".box", { /* ${key} */ });`;
                basicCodePanel.innerHTML = code;
            }
        };
        container.appendChild(btn);
    });
}

const basicMoveKeys = ['Move Right', 'Move Left', 'Move Up', 'Move Down', 'Diagonal Left-Up', 'Diagonal Right-Up',
    'Diagonal Left-Down', 'Diagonal Right-Down', 'Slide In Left', 'Slide In Right', 'Slide In Top',
    'Slide In Bottom'
];
const advancedMoveKeys = ['Bounce Left', 'Bounce Right', 'Bounce Up', 'Bounce Down', 'Elastic Move', 'Spring Move',
    'Wobble Motion', 'Shake Motion', 'Circular Motion', 'Figure-8 Motion', 'Spiral Motion', 'Arc Motion',
    'Zig-Zag Motion', 'Wave Motion', 'S-Curve Motion', 'Bezier Path Motion', 'Random Motion'
];
const scaleBasicKeys = ['Scale Up', 'Scale Down', 'Zoom In', 'Zoom Out', 'Grow Effect', 'Shrink Effect',
    'Expand Effect', 'Compress Effect', 'Scale X', 'Scale Y'
];
const scaleEntranceKeys = ['Pop In', 'Pop Out', 'Bounce Scale', 'Elastic Scale', 'Pulse Scale', 'Heartbeat Scale',
    'Spring Scale', 'Smooth Scale In', 'Smooth Scale Out', 'Overshoot Scale', 'Hover Scale', 'Hover Zoom In',
    'Hover Zoom Out', 'Hover Expand', 'Hover Shrink', 'Hover Pulse', 'Hover Grow', 'Hover Compress',
    'Hover Bounce', 'Hover Stretch', 'Hover Squeeze'
];
const scaleDynamicKeys = ['Ripple Scale', 'Wave Scale', 'Sequential Scale', 'Random Scale', 'Loop Scale',
    'Infinite Pulse', 'Scale Breathing', 'Beat Scale', 'Explode Scale', 'Perspective Scale', 'Depth Scale',
    '3D Zoom In', '3D Zoom Out', 'Scale Rotate Combo', 'Flip Scale', 'Card Expand Scale', 'Modal Scale In',
    'Hero Scale Reveal', 'Morph Scale'
];

createButtons(basicMoveKeys, 'basicMoveBtns');
createButtons(advancedMoveKeys, 'advancedMoveBtns');
createButtons(scaleBasicKeys, 'scaleBasicBtns');
createButtons(scaleEntranceKeys, 'scaleEntranceBtns');
createButtons(scaleDynamicKeys, 'scaleDynamicBtns');

window.runBasic = function (name) {
    if (basicEffects[name]) {
        basicEffects[name]();
        const code = codeMap[name] || `gsap.to(".box", { /* ${name} */ });`;
        basicCodePanel.innerHTML = code;
    }
};

//  TEXT EFFECTS
const textTarget = document.getElementById('textTarget');
const textCodePanel = document.getElementById('textCode');

function resetText() {
    gsap.killTweensOf(textTarget);
    textTarget.innerText = 'Animate Me';
    textTarget.style.opacity = 1;
    textTarget.style.transform = 'none';
    textCodePanel.innerHTML = `<span class="comment">// Text reset</span>`;
}

const textEffects = {
    'Letter Reveal': () => {
        resetText();
        const chars = customSplitText(textTarget, 'char');
        gsap.from(chars, { y: 50, opacity: 0, stagger: 0.04, ease: 'back.out(1.5)', duration: 0.8 });
        textCodePanel.innerHTML =
            `const chars = customSplitText(el, 'char');\ngsap.from(chars, { y:50, opacity:0, stagger:0.04, ease:"back.out(1.5)", duration:0.8 });`;
    },
    'Word Reveal': () => {
        resetText();
        const words = customSplitText(textTarget, 'word');
        gsap.from(words, { y: 40, opacity: 0, stagger: 0.1, ease: 'power2.out', duration: 0.9 });
        textCodePanel.innerHTML =
            `const words = customSplitText(el, 'word');\ngsap.from(words, { y:40, opacity:0, stagger:0.1, ease:"power2.out", duration:0.9 });`;
    },
    'Line Reveal': () => {
        resetText();
        const lines = customSplitText(textTarget, 'line');
        gsap.from(lines, { y: 60, opacity: 0, stagger: 0.15, ease: 'power3.out', duration: 1 });
        textCodePanel.innerHTML =
            `const lines = customSplitText(el, 'line');\ngsap.from(lines, { y:60, opacity:0, stagger:0.15, ease:"power3.out", duration:1 });`;
    },
    'Fade In': () => {
        resetText();
        gsap.from(textTarget, { opacity: 0, duration: 1.2, ease: 'power2.out' });
        textCodePanel.innerHTML = `gsap.from(el, { opacity:0, duration:1.2, ease:"power2.out" });`;
    },
    'Fade Out': () => {
        resetText();
        gsap.to(textTarget, { opacity: 0, duration: 1, ease: 'power2.in' });
        textCodePanel.innerHTML = `gsap.to(el, { opacity:0, duration:1, ease:"power2.in" });`;
    },
    'Typewriter': () => {
        resetText();
        textTarget.innerText = '';
        gsap.to(textTarget, { duration: 2.5, text: 'GSAP Typewriter Effect', ease: 'none' });
        textCodePanel.innerHTML =
            `gsap.to(el, { duration:2.5, text:"GSAP Typewriter Effect", ease:"none" }); // requires TextPlugin`;
    },
    'Stagger Fade': () => {
        resetText();
        const chars = customSplitText(textTarget, 'char');
        gsap.from(chars, { opacity: 0, stagger: 0.03, duration: 0.6, ease: 'power1.out' });
        textCodePanel.innerHTML =
            `const chars = customSplitText(el, 'char');\ngsap.from(chars, { opacity:0, stagger:0.03, duration:0.6, ease:"power1.out" });`;
    },
    'Stagger Slide': () => {
        resetText();
        const chars = customSplitText(textTarget, 'char');
        gsap.from(chars, { y: 80, opacity: 0, stagger: 0.05, ease: 'back.out(1.2)', duration: 0.9 });
        textCodePanel.innerHTML =
            `const chars = customSplitText(el, 'char');\ngsap.from(chars, { y:80, opacity:0, stagger:0.05, ease:"back.out(1.2)", duration:0.9 });`;
    },
    'Slide Up': () => {
        resetText();
        gsap.from(textTarget, { y: 80, opacity: 0, duration: 1, ease: 'power3.out' });
        textCodePanel.innerHTML = `gsap.from(el, { y:80, opacity:0, duration:1, ease:"power3.out" });`;
    },
    'Rotate Text': () => {
        resetText();
        gsap.from(textTarget, { rotation: 45, opacity: 0, duration: 1.2, ease: 'back.out(1.5)' });
        textCodePanel.innerHTML =
            `gsap.from(el, { rotation:45, opacity:0, duration:1.2, ease:"back.out(1.5)" });`;
    },
    'Zoom In Text': () => {
        resetText();
        gsap.from(textTarget, { scale: 0, opacity: 0, duration: 1, ease: 'elastic.out(1,0.5)' });
        textCodePanel.innerHTML =
            `gsap.from(el, { scale:0, opacity:0, duration:1, ease:"elastic.out(1,0.5)" });`;
    },
    'Pulse Text': () => {
        resetText();
        gsap.to(textTarget, { scale: 1.08, duration: 0.6, yoyo: true, repeat: 2, ease: 'sine.inOut' });
        textCodePanel.innerHTML =
            `gsap.to(el, { scale:1.08, duration:0.6, yoyo:true, repeat:2, ease:"sine.inOut" });`;
    },
    'Blur In': () => {
        resetText();
        gsap.from(textTarget, { filter: 'blur(10px)', opacity: 0, duration: 1.2, ease: 'power3.out' });
        textCodePanel.innerHTML =
            `gsap.from(el, { filter:"blur(10px)", opacity:0, duration:1.2, ease:"power3.out" });`;
    },
    'Glow In': () => {
        resetText();
        gsap.from(textTarget, {
            textShadow: '0 0 0px rgba(137, 10, 228, 0)', opacity: 0, duration: 1.2,
            ease: 'power2.out'
        });
        gsap.to(textTarget, {
            textShadow: '0 0 40px rgba(144, 10, 228, 0.5)', duration: 0.8, ease: 'power2.out',
            yoyo: true, repeat: 1
        });
        textCodePanel.innerHTML =
            `gsap.from(el, { textShadow:"0 0 0px rgba(181, 10, 228, 0)", opacity:0, duration:1.2 });\ngsap.to(el, { textShadow:"0 0 40px rgba(144, 10, 228, 0.5)", duration:0.8, yoyo:true, repeat:1 });`;
    }
};

function renderTextBtns(keys, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    keys.forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.innerText = key;
        btn.onclick = () => {
            gsap.killTweensOf(textTarget);
            if (textEffects[key]) textEffects[key]();
        };
        container.appendChild(btn);
    });
}

renderTextBtns(['Letter Reveal', 'Word Reveal', 'Line Reveal', 'Fade In', 'Fade Out'], 'textRevealBtns');
renderTextBtns(['Typewriter', 'Stagger Fade', 'Stagger Slide'], 'textTypingBtns');
renderTextBtns(['Slide Up', 'Rotate Text', 'Zoom In Text', 'Pulse Text', 'Blur In', 'Glow In'], 'textPremiumBtns');

//  ADVANCED UI COMPONENTS
const magBtn = document.getElementById('magBtn');
magBtn.addEventListener('mousemove', (e) => {
    const rect = magBtn.getBoundingClientRect();
    gsap.to(magBtn, {
        x: (e.clientX - rect.left - rect.width / 2) * 0.5,
        y: (e.clientY - rect.top - rect.height / 2) * 0.5,
        duration: 0.3
    });
});
magBtn.addEventListener('mouseleave', () => {
    gsap.to(magBtn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,0.35)' });
});

const tiltWrapper = document.getElementById('tiltWrapper');
tiltWrapper.addEventListener('mousemove', (e) => {
    const rect = tiltWrapper.getBoundingClientRect();
    const x = e.clientX - rect.left,
        y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -22;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 22;
    gsap.to(tiltWrapper, { rotateX, rotateY, duration: 0.5 });
});
tiltWrapper.addEventListener('mouseleave', () => {
    gsap.to(tiltWrapper, { rotateX: 0, rotateY: 0, duration: 0.7 });
});

let isFlipped = false;
document.getElementById('flipCardOuter').addEventListener('click', () => {
    isFlipped = !isFlipped;
    gsap.to('#flipCardInner', { rotateY: isFlipped ? 180 : 0, duration: 0.8, ease: 'power2.inOut' });
});

let counterObj = { val: 0 };
gsap.to(counterObj, {
    val: 9999,
    duration: 2.5,
    scrollTrigger: { trigger: '#counterTarget', start: 'top 85%' },
    onUpdate: () => document.getElementById('counterTarget').innerText = Math.floor(counterObj.val)
});

gsap.to('#imgZoom', {
    scale: 1,
    scrollTrigger: { trigger: '#imgContainer', scrub: true, start: 'top 90%', end: 'top 50%' }
});

gsap.to('#svgDrawPath', {
    strokeDashoffset: 0,
    duration: 3,
    scrollTrigger: { trigger: '#svgDrawPath', start: 'top 80%' }
});

gsap.from('.stagger-item', {
    y: 60,
    opacity: 0,
    stagger: 0.15,
    scrollTrigger: { trigger: '#staggerTrigger', start: 'top 80%' }
});

gsap.to('#marqueeText', { xPercent: -50, ease: 'none', duration: 14, repeat: -1 });

//  HORIZONTAL SCROLL — only init if section is visible (not hidden on mobile)
const hSection = document.querySelector('.h-scroll-section');
// Check if section is visible (not display:none)
const isHScrollVisible = hSection && window.getComputedStyle(hSection).display !== 'none';

if (isHScrollVisible) {
    const hWrap = document.getElementById('hScrollWrap');
    const panels = hWrap.querySelectorAll('.h-panel');
    const totalWidth = panels.length * window.innerWidth;

    gsap.to(hWrap, {
        x: () => -(totalWidth - window.innerWidth),
        ease: 'none',
        scrollTrigger: {
            trigger: '.h-scroll-section',
            pin: true,
            scrub: 1,
            end: () => '+=' + (totalWidth - window.innerWidth),
            invalidateOnRefresh: true
        }
    });
}

//  PLAY ALL ADVANCED
document.getElementById('playAllAdvanced').addEventListener('click', () => {
    const tl = gsap.timeline();
    tl.to(magBtn, { x: 20, y: -15, duration: 0.5 })
        .to(magBtn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,0.35)' }, '+=0.3')
        .to(tiltWrapper, { rotateX: -15, rotateY: 15, duration: 0.8 })
        .to(tiltWrapper, { rotateX: 0, rotateY: 0, duration: 0.8 }, '+=0.4')
        .call(() => {
            isFlipped = !isFlipped;
            gsap.to('#flipCardInner', { rotateY: isFlipped ? 180 : 0, duration: 0.8, ease: 'power2.inOut' });
        })
        .to({ val: 0 }, {
            val: 9999,
            duration: 2,
            onUpdate: function () {
                document.getElementById('counterTarget').innerText = Math.floor(this.targets()[0].val);
            }
        })
        .to('#imgZoom', { scale: 1, duration: 1.5 })
        .to('#imgZoom', { scale: 1.4, duration: 1.5 }, '+=1.7')
        .set('#svgDrawPath', { strokeDashoffset: 250 })
        .to('#svgDrawPath', { strokeDashoffset: 0, duration: 2 })
        .from('.stagger-item', { y: 60, opacity: 0, stagger: 0.15 });
});

//  SHOW CODE OVERLAY
document.querySelectorAll('.show-code-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const overlay = document.createElement('div');
        overlay.style.cssText =
            'position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:100001;display:flex;justify-content:center;align-items:center;cursor:pointer;';
        const modal = document.createElement('div');
        modal.style.cssText =
            'background:#0a0a0a;border:1px solid #333;border-radius:16px;padding:2rem;max-width:620px;width:92%;font-family:"Fira Code",monospace;color:#c8c8c8;cursor:default;';
        modal.innerHTML =
            `<span style="color:var(--purple);font-weight:600;font-size:0.8rem;letter-spacing:1px;">GSAP CONFIG</span><br><br><pre style="white-space:pre-wrap;font-size:0.85rem;line-height:1.7;">${btn.dataset.snippet}</pre><br><span style="color:#555;font-size:0.7rem;">Click outside to close</span>`;
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
        overlay.addEventListener('click', () => overlay.remove());
        modal.addEventListener('click', (ev) => ev.stopPropagation());
    });
});

//  RESIZE REFRESH — only for horizontal if visible
window.addEventListener('resize', () => {
    ScrollTrigger.refresh();
    resizeCanvas();

    // Only re-init horizontal scroll if section is visible
    const hSection2 = document.querySelector('.h-scroll-section');
    const isVisible = hSection2 && window.getComputedStyle(hSection2).display !== 'none';
    if (isVisible) {
        const hWrap2 = document.getElementById('hScrollWrap');
        const panels2 = hWrap2.querySelectorAll('.h-panel');
        const totalW = panels2.length * window.innerWidth;
        // Kill existing scrollTrigger to avoid duplicates
        ScrollTrigger.getAll().forEach(st => {
            if (st.vars.trigger === '.h-scroll-section') st.kill();
        });
        gsap.to(hWrap2, {
            x: () => -(totalW - window.innerWidth),
            ease: 'none',
            scrollTrigger: {
                trigger: '.h-scroll-section',
                pin: true,
                scrub: 1,
                end: () => '+=' + (totalW - window.innerWidth),
                invalidateOnRefresh: true
            }
        });
    }
});

console.log('🚀 GSAP Engine ready — 140+ effects, mobile-optimized, favicon added.');