/* ============================================
   K YOGANANDA REDDY - PORTFOLIO JAVASCRIPT
   3D Visuals, Theme Switcher, Interactive Demos,
   Command Palette, Terminal, AI Copilot, GitHub API
   ============================================ */

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Optional: paste your free access key from https://web3forms.com/ to enable
// direct in-page email delivery without relying on the visitor's mail client.
const WEB3FORMS_ACCESS_KEY = '';

const THEME_CONFIG = {
    purple: { label: 'Neon Purple', vantaColor: 0x4d7fff },
    cyan: { label: 'Cyber Cyan', vantaColor: 0x22d3ee },
    emerald: { label: 'Emerald AI', vantaColor: 0x10b981 },
    amber: { label: 'Solar Amber', vantaColor: 0xf59e0b },
    rose: { label: 'Crimson Rose', vantaColor: 0xf43f5e },
    arctic: { label: 'Arctic Ice', vantaColor: 0x38bdf8 },
    aurora: { label: 'Aurora Teal', vantaColor: 0x14b8a6 },
    minimal: { label: 'Clean Focus', vantaColor: 0x60a5fa }
};
const THEME_ORDER = ['purple', 'cyan', 'emerald', 'amber', 'rose', 'arctic', 'aurora', 'minimal'];
let vantaEffect = null;

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
    }
    return Promise.reject(new Error('Clipboard unavailable'));
}

// ==========================================
// 1. VANTA.JS NEURAL NETWORK BACKGROUND
// ==========================================
function initVanta(themeName) {
    if (REDUCED_MOTION || !window.VANTA || typeof THREE === 'undefined') return;
    const cfg = THEME_CONFIG[themeName] || THEME_CONFIG.purple;
    if (vantaEffect && typeof vantaEffect.destroy === 'function') {
        try { vantaEffect.destroy(); } catch (e) {}
        vantaEffect = null;
    }
    try {
        vantaEffect = VANTA.NET({
            el: '#vanta-bg',
            THREE: THREE,
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.00,
            minWidth: 200.00,
            scale: 1.00,
            scaleMobile: 1.00,
            color: cfg.vantaColor,
            backgroundColor: 0x070b1a,
            points: 12.00,
            maxDistance: 25.00,
            spacing: 18.00,
            showDots: true
        });
    } catch (e) {
        console.log('Vanta fallback:', e);
    }
}

// ==========================================
// 2. THEME SWITCHER
// ==========================================
function applyTheme(themeName, reinitVanta) {
    const safeTheme = THEME_CONFIG[themeName] ? themeName : 'purple';
    if (safeTheme === 'purple') {
        document.documentElement.removeAttribute('data-theme');
    } else {
        document.documentElement.setAttribute('data-theme', safeTheme);
    }
    try { localStorage.setItem('ynr_theme', safeTheme); } catch (e) {}

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
        toggleBtn.title = `Theme: ${THEME_CONFIG[safeTheme].label}`;
    }
    document.querySelectorAll('.theme-opt').forEach(opt => {
        opt.classList.toggle('active', opt.getAttribute('data-theme-choice') === safeTheme);
    });
    if (reinitVanta) {
        initVanta(safeTheme);
    }
    return safeTheme;
}

function initThemeMenu() {
    const toggleBtn = document.getElementById('theme-toggle');
    const menu = document.getElementById('theme-menu');
    const pickerWrap = document.getElementById('theme-picker-wrap');
    if (!toggleBtn || !menu) return;

    const closeMenu = () => {
        menu.classList.add('hidden');
        toggleBtn.setAttribute('aria-expanded', 'false');
    };

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = menu.classList.contains('hidden');
        menu.classList.toggle('hidden', !willOpen);
        toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    menu.querySelectorAll('.theme-opt').forEach(opt => {
        opt.addEventListener('click', () => {
            applyTheme(opt.getAttribute('data-theme-choice'), true);
            closeMenu();
        });
    });

    document.addEventListener('click', (e) => {
        if (pickerWrap && !pickerWrap.contains(e.target)) closeMenu();
    });
}

function cycleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'purple';
    const nextIdx = (THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length;
    return applyTheme(THEME_ORDER[nextIdx], true);
}

// ==========================================
// 3. FLOATING PARTICLES CANVAS
// ==========================================
(function() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas || REDUCED_MOTION) return;
    const ctx = canvas.getContext('2d');

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const PARTICLE_COUNT = 40;
    const particles = [];

    class Particle {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.4;
            this.speedY = (Math.random() - 0.5) * 0.4;
            this.opacity = Math.random() * 0.5 + 0.1;
            this.color = Math.random() < 0.5 ? '139, 92, 246' : '96, 165, 250';
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.color}, ${this.opacity})`;
            ctx.fill();
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 120) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(96, 165, 250, ${(1 - dist / 120) * 0.12})`;
                    ctx.lineWidth = 0.5;
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(animate);
    }
    animate();
})();

// ==========================================
// 4. THREE.JS - HERO NEURAL ORB
// ==========================================
(function() {
    const canvas = document.getElementById('dna-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const size = canvas.parentElement.offsetWidth || 300;
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    camera.position.z = 3.5;

    const geometry = new THREE.IcosahedronGeometry(1.2, 2);
    const mesh = new THREE.LineSegments(
        new THREE.WireframeGeometry(geometry),
        new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.6 })
    );
    scene.add(mesh);

    const innerSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 32, 32),
        new THREE.MeshPhongMaterial({
            color: 0x1a0a3a,
            emissive: 0x3b1a7a,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.7
        })
    );
    scene.add(innerSphere);

    const orbitParticles = [];
    const orbitGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const orbitColors = [0xb855f7, 0x60a5fa, 0x22d3ee, 0xec4899];

    for (let i = 0; i < 8; i++) {
        const particle = new THREE.Mesh(orbitGeo, new THREE.MeshBasicMaterial({ color: orbitColors[i % orbitColors.length] }));
        particle.userData = {
            angle: (i / 8) * Math.PI * 2,
            radius: 1.6,
            speed: 0.3 + Math.random() * 0.4,
            yOffset: (Math.random() - 0.5) * 0.8
        };
        orbitParticles.push(particle);
        scene.add(particle);
    }

    scene.add(new THREE.AmbientLight(0x4040ff, 0.5));
    const p1 = new THREE.PointLight(0x8b5cf6, 2, 10);
    p1.position.set(2, 2, 2);
    scene.add(p1);
    const p2 = new THREE.PointLight(0x60a5fa, 1.5, 10);
    p2.position.set(-2, -1, 1);
    scene.add(p2);

    let t = 0;
    function animate() {
        if (!REDUCED_MOTION) requestAnimationFrame(animate);
        t += 0.005;
        mesh.rotation.x = t * 0.5;
        mesh.rotation.y = t * 0.7;
        innerSphere.rotation.y = -t * 0.3;
        orbitParticles.forEach(p => {
            p.userData.angle += p.userData.speed * 0.016;
            p.position.x = Math.cos(p.userData.angle) * p.userData.radius;
            p.position.z = Math.sin(p.userData.angle) * p.userData.radius;
            p.position.y = p.userData.yOffset + Math.sin(t + p.userData.angle) * 0.3;
        });
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        const newSize = canvas.parentElement.offsetWidth || 300;
        if (newSize > 0) renderer.setSize(newSize, newSize);
    });
})();

// ==========================================
// 5. THREE.JS - CONTACT 3D TORUS KNOT
// ==========================================
(function() {
    const canvas = document.getElementById('robot-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const w = canvas.parentElement.offsetWidth || 400;
    const h = 180;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0.5, 5);

    const torus = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1, 0.35, 100, 16),
        new THREE.MeshPhongMaterial({
            color: 0x1a0a3a,
            emissive: 0x6b21a8,
            emissiveIntensity: 0.4,
            transparent: true,
            opacity: 0.85,
            shininess: 100
        })
    );
    scene.add(torus);

    const wireKnot = new THREE.LineSegments(
        new THREE.WireframeGeometry(new THREE.TorusKnotGeometry(1, 0.35, 60, 8)),
        new THREE.LineBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.3 })
    );
    scene.add(wireKnot);

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const l1 = new THREE.PointLight(0x8b5cf6, 3, 20);
    l1.position.set(3, 3, 3);
    scene.add(l1);
    const l2 = new THREE.PointLight(0xec4899, 2, 20);
    l2.position.set(-3, -2, 2);
    scene.add(l2);

    let t = 0;
    function animate() {
        if (!REDUCED_MOTION) requestAnimationFrame(animate);
        t += 0.008;
        torus.rotation.x = t * 0.5;
        torus.rotation.y = t * 0.7;
        wireKnot.rotation.x = t * 0.5;
        wireKnot.rotation.y = t * 0.7;
        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        const newW = canvas.parentElement.offsetWidth || 400;
        camera.aspect = newW / h;
        camera.updateProjectionMatrix();
        renderer.setSize(newW, h);
    });
})();

// ==========================================
// 6. NAVIGATION, SCROLL PROGRESS & BACK TO TOP
// ==========================================
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const scrollProgress = document.getElementById('scroll-progress');
const backToTopBtn = document.getElementById('back-to-top');

function closeMobileMenu() {
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.remove('open');
    hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
}

if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
        const spans = hamburger.querySelectorAll('span');
        if (mobileMenu.classList.contains('open')) {
            spans[0].style.transform = 'translateY(7px) rotate(45deg)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
        } else {
            spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        }
    });
}

document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
});

function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    let current = '';
    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 120) {
            current = section.getAttribute('id');
        }
    });
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('scrolled', y > 50);

    if (scrollProgress) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (y / docHeight) * 100) : 0;
        scrollProgress.style.width = pct.toFixed(1) + '%';
    }
    if (backToTopBtn) {
        backToTopBtn.classList.toggle('hidden', y < 450);
    }
    updateActiveNav();
}, { passive: true });

if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    });
}

// ==========================================
// 7. OVERLAY SCROLL LOCK HELPER
// ==========================================
function syncBodyScrollLock() {
    const overlayIds = ['project-modal', 'terminal-modal', 'cmd-palette'];
    const anyOpen = overlayIds.some(id => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
    });
    document.body.style.overflow = anyOpen ? 'hidden' : '';
}

// ==========================================
// 8. INTERSECTION OBSERVER REVEALS & SKILL BARS
// ==========================================
function initObservers() {
    const revealSelectors = [
        '.section-header',
        '.about-grid',
        '.project-filter-bar',
        '.project-card',
        '.timeline-item',
        '.skill-category-card',
        '.coding-card',
        '.github-activity-section',
        '.contact-form-col',
        '.connect-info',
        '.tech-pills-section'
    ];

    const revealEls = [];
    revealSelectors.forEach(sel => {
        document.querySelectorAll(sel).forEach((el, i) => {
            el.classList.add('reveal');
            el.style.transitionDelay = `${Math.min(i * 0.07, 0.28)}s`;
            revealEls.push(el);
        });
    });

    const skillsSection = document.getElementById('skills');
    const fillBars = () => {
        document.querySelectorAll('.bar-fill').forEach(bar => {
            bar.style.width = bar.getAttribute('data-width') + '%';
        });
    };

    if (!('IntersectionObserver' in window) || REDUCED_MOTION) {
        revealEls.forEach(el => el.classList.add('visible'));
        fillBars();
        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));

    if (skillsSection) {
        const skillObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    fillBars();
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });
        skillObserver.observe(skillsSection);
    }
}

// ==========================================
// 9. COUNTER ANIMATION
// ==========================================
function formatCounterValue(val, format) {
    return format === 'comma' ? val.toLocaleString('en-US') : String(val);
}

function animateSingleCounter(counter, startFromZero = true) {
    if (!counter) return;
    if (counter._animTimer) {
        clearInterval(counter._animTimer);
        counter._animTimer = null;
    }

    const target = parseInt(counter.getAttribute('data-target'), 10);
    const suffix = counter.getAttribute('data-suffix') || '';
    const format = counter.getAttribute('data-format') || '';
    if (!Number.isFinite(target)) return;

    if (REDUCED_MOTION) {
        counter.textContent = formatCounterValue(target, format) + suffix;
        return;
    }

    const duration = 1200;
    const currentParsed = parseInt(String(counter.textContent).replace(/,/g, ''), 10);
    let current = startFromZero || !Number.isFinite(currentParsed) ? 0 : currentParsed;
    const step = (target - current) / (duration / 16);
    if (step === 0) {
        counter.textContent = formatCounterValue(target, format) + suffix;
        return;
    }

    counter._animTimer = setInterval(() => {
        current += step;
        const done = step > 0 ? current >= target : current <= target;
        if (done) {
            counter.textContent = formatCounterValue(target, format) + suffix;
            clearInterval(counter._animTimer);
            counter._animTimer = null;
        } else {
            counter.textContent = formatCounterValue(Math.round(current), format);
        }
    }, 16);
}

function animateCounters() {
    document.querySelectorAll('[data-target]').forEach(counter => animateSingleCounter(counter, true));
}

// ==========================================
// 10. PROJECT DETAILS & INTERACTIVE MODAL DEMOS
// ==========================================
const PROJECT_DETAILS = {
    'multi-agent': {
        category: 'Resume Flagship • Neuro-Symbolic AI',
        title: 'Multi-Agent Chemistry Question Generation System',
        summary: 'Neuro-symbolic multi-agent architecture generating syllabus-aligned JEE Main chemistry MCQs with verifiable RDKit/Matplotlib graphics, Knowledge Graph grounding, and visual/semantic deduplication.',
        architecture: [
            { step: 'Agent 1', title: 'Requirement Parsing', desc: 'Extracts target chapter, topic, difficulty, and schema constraints.' },
            { step: 'Agent 2', title: 'Hybrid GraphRAG', desc: 'Queries NetworkX syllabus Knowledge Graph + Qdrant 384D FastEmbed vectors via RRF.' },
            { step: 'Agent 3', title: 'Prompt Guardrails', desc: 'Injects NCERT grounding, JSON schema, and negative formatting constraints.' },
            { step: 'Agent 4', title: 'Synthesis & Dedupe', desc: 'Generates MCQs + RDKit/Matplotlib visuals and filters duplicates via U-Net & Swin + Sinkhorn.' }
        ],
        highlights: [
            'Produced 200 syllabus-aligned chemistry MCQs with automated step-by-step solutions and chemical diagrams.',
            'Identified and regenerated ~20 duplicate question pairs to improve question bank diversity.',
            'Combined tri-modal Qdrant collections (384D text, 128D Swin diagram embeddings, 1024D RDKit Morgan fingerprints).'
        ],
        tags: ['Python', 'Qdrant', 'NetworkX', 'FastEmbed', 'PyTorch', 'RDKit'],
        repo: 'https://github.com/yogananda151/Multi-agent-system'
    },
    'smart-evm': {
        category: 'Resume Flagship • Full-Stack & Biometrics',
        title: 'Smart EVM',
        summary: 'Centralized full-stack electronic voting and election management platform featuring 3 role-isolated portals, deep-learning facial biometric matching, and cryptographic audit integrity.',
        architecture: [
            { step: 'Frontend', title: '3 Role Portals', desc: 'React + TypeScript interfaces for Election Commissioner, Polling Officer, and EVM Kiosk.' },
            { step: 'Backend API', title: 'FastAPI + JWT/RBAC', desc: 'Async REST endpoints enforcing role-based access control, OTP verification, and Excel/PDF tools.' },
            { step: 'AI Biometrics', title: 'YuNet + SFace 128D', desc: '5-point facial landmark alignment & 128-dimensional cosine similarity verification.' },
            { step: 'Integrity', title: '19-Table MySQL + VVPAT', desc: 'ACID-enforced relational schema, single-vote lock, SHA-256 signatures, and digital VVPAT.' }
        ],
        highlights: [
            'Built isolated Commissioner (/admin), Polling Officer (/officer), and Touchscreen EVM (/voting-machine) workflows.',
            'Designed a 19-table MySQL relational architecture with strict voterId and aadhaarHash uniqueness.',
            'Integrated OpenCV YuNet face detection and SFace 128D embeddings plus SHA-256 digital VVPAT confirmation.'
        ],
        tags: ['Python', 'FastAPI', 'React', 'TypeScript', 'MySQL', 'OpenCV'],
        repo: 'https://github.com/yogananda151/SEVM_OnlineVotingSystem'
    },
    'spectral': {
        category: 'Resume Flagship • Signal Processing & ML',
        title: 'Spectral Imputation',
        summary: 'Time-series data reconstruction framework comparing 10 classical, spectral, and machine-learning imputation algorithms on noisy multi-city environmental air-pollution time series.',
        architecture: [
            { step: 'Stage 1', title: 'Corruption Simulation', desc: 'Simulates random and continuous block sensor outages across 16 air-quality features.' },
            { step: 'Stage 2', title: 'FIR Filtering', desc: 'Zero-phase filtfilt FIR smoothing removes high-frequency noise while preserving signal timing.' },
            { step: 'Stage 3', title: '10 Imputers', desc: 'Runs Mean, Linear, Spline, NN, DCT, K-SVD, PCA, Linear Reg, SVR, and Pseudo-inv Autoencoder.' },
            { step: 'Stage 4', title: 'Benchmarking', desc: 'Evaluates quantitative MSE/STD error metrics and CPU latency across cities.' }
        ],
        highlights: [
            'Evaluated across 26 Indian cities and 29,531 daily environmental monitoring records (16 features).',
            'Implemented spectral (DCT, K-SVD), subspace (PCA), kernel (SVR), and interpolation baselines in MATLAB.',
            'Benchmarked CPU execution times on the Shillong NO2 dataset ranging from 0.0001 s to 0.0193 s.'
        ],
        tags: ['MATLAB', 'DCT', 'FIR Filtering', 'K-SVD', 'PCA', 'SVR'],
        repo: 'https://github.com/yogananda151/Spectral_Imputation'
    },
    'evalscribe': {
        category: 'GitHub Project • Computer Vision + NLP',
        title: 'EvalScribe',
        summary: 'Confidence-aware AI evaluation framework for handwritten theory exam scripts that decouples visual perception, NLI semantic grounding, structured LLM assessment, and deterministic scoring.',
        architecture: [
            { step: 'Perception', title: 'OpenCV + TrOCR', desc: 'Preprocessing, bleed-through layout filtering, recursive valley line splitting, and prefix Q-probing.' },
            { step: 'Mapping', title: 'Question Mapper', desc: 'State machine tracking out-of-order cross-page responses back to bounding boxes.' },
            { step: 'Grounding', title: 'SBERT + DeBERTa NLI', desc: 'Evidence retrieval and entailment/contradiction verification per rubric criterion.' },
            { step: 'Scoring', title: 'Deterministic Gate', desc: 'Pydantic v2 rubric math with OCR/NLI/LLM disagreement routing to faculty review.' }
        ],
        highlights: [
            'Achieved 0.0859 CER on SMHD validation ablation using CLAHE grayscale preprocessing over hard binarization.',
            'Flush-left prefix probing recovered 4/4 leading question numbers degraded by squashed wide-line resizing.',
            'Backed by 21/21 passing automated pytest checks across schemas, CV pipelines, and real PDF audits.'
        ],
        tags: ['Python', 'TrOCR', 'OpenCV', 'SBERT', 'Pydantic v2', 'FastAPI'],
        repo: 'https://github.com/yogananda151/EvalScribe'
    },
    'placement-hub': {
        category: 'GitHub Project • Interactive Web Hub',
        title: 'Complete Placement & Resource Hub 2026',
        summary: 'Zero-backend interactive placement preparation hub unifying DSA roadmaps, 200 clickable coding problems, CS fundamentals, A-to-Z placement kits, and live keyword search.',
        architecture: [
            { step: 'Navigation', title: 'Category Tabs', desc: 'Instant filtering across Placement Roadmap, DSA, Placement Kit, Playlists, and Study Notes.' },
            { step: 'Discovery', title: 'Live Search', desc: 'Client-side keyword filtering across topics, technologies, and 200 DSA questions.' },
            { step: 'Cards', title: 'Expandable Topics', desc: 'Expand/Collapse All controls with reading scroll-progress indicator.' },
            { step: 'Deploy', title: 'Pure Static Stack', desc: 'Runs directly in any browser with zero dependencies or backend requirements.' }
        ],
        highlights: [
            'Curated 200 clickable DSA problems organized across arrays, trees, graphs, DP, strings, and bit manipulation.',
            'Built completely in vanilla HTML5, CSS3, and JavaScript for instant GitHub Pages deployment.'
        ],
        tags: ['HTML5', 'CSS3', 'JavaScript', 'DSA'],
        repo: 'https://github.com/yogananda151/RepoForPlacements'
    },
    'grass-robot': {
        category: 'Hardware Prototype • Embedded Systems',
        title: 'Adaptive Grass Cutting Robot',
        summary: 'Embedded robotics prototype using chlorophyll fluorescence optical sensing and ultrasonic distance detection to adaptively modulate blade motor speed based on vegetation density.',
        architecture: [
            { step: 'Sense', title: 'Optical + Ultrasonic', desc: 'Detects chlorophyll fluorescence under varying light alongside obstacle distance.' },
            { step: 'Process', title: 'Arduino Control', desc: 'Evaluates grass density thresholds and safety obstacle margins in real time.' },
            { step: 'Actuate', title: 'Adaptive PWM', desc: 'Modulates cutting blade motor PWM duty cycle to optimize torque and energy.' }
        ],
        highlights: [
            'Designed chlorophyll fluorescence sensing calibrated for changing outdoor ambient lighting.',
            'Integrated ultrasonic obstacle detection with dynamic PWM motor control in C/C++.'
        ],
        tags: ['Arduino', 'C/C++', 'Optical Sensors', 'PWM'],
        repo: null
    }
};

function renderProjectDemo(key, container) {
    if (!container) return;

    if (key === 'multi-agent') {
        container.innerHTML = `
            <div class="demo-controls">
                <button type="button" class="demo-btn active" id="run-agents-btn">&#9654; Simulate 4-Agent Run</button>
                <span class="demo-metrics-row">Topic: Chemical Kinetics &bull; Target: JEE Main MCQ</span>
            </div>
            <div class="demo-log" id="agent-sim-log">Click "Simulate 4-Agent Run" to trace Knowledge Graph retrieval, guardrails, synthesis, and deduplication.</div>
            <div class="demo-mcq-card hidden" id="agent-sample-mcq">
                <strong>Sample Synthesized MCQ (Verified):</strong>
                <p style="margin-top:6px;">For a first-order reaction, a plot of $\\ln(k)$ vs $1/T$ yields a slope of $-4.5 \\times 10^3\\text{ K}$. What is the activation energy $E_a$? (Take $R = 8.314\\text{ J mol}^{-1}\\text{ K}^{-1}$)</p>
                <div class="demo-mcq-options">
                    <button type="button" class="demo-mcq-opt" data-ok="false">A) 18.7 kJ/mol</button>
                    <button type="button" class="demo-mcq-opt" data-ok="true">B) 37.4 kJ/mol</button>
                    <button type="button" class="demo-mcq-opt" data-ok="false">C) 54.1 kJ/mol</button>
                    <button type="button" class="demo-mcq-opt" data-ok="false">D) 74.8 kJ/mol</button>
                </div>
                <div class="demo-metrics-row" id="mcq-answer-feedback">Select an option to check the self-verification solver answer.</div>
            </div>
        `;
        const runBtn = document.getElementById('run-agents-btn');
        const logEl = document.getElementById('agent-sim-log');
        const mcqEl = document.getElementById('agent-sample-mcq');
        const mcqPlain = mcqEl.querySelector('p');
        mcqPlain.textContent = 'For a first-order reaction, a plot of ln(k) vs 1/T yields a slope of -4.5 x 10^3 K. What is the activation energy Ea? (R = 8.314 J/mol/K)';

        const steps = [
            '[Agent 1] Parsed schema: { chapter: "Chemical Kinetics", difficulty: "Moderate", format: "MCQ" }',
            '[Agent 2] Traversed NetworkX KG -> Qdrant 384D RRF (k=60) retrieved 5 syllabus-anchored exemplars.',
            '[Agent 3] Injected NCERT constraints & JSON output contract; pruned deleted-syllabus concepts.',
            '[Agent 4] Synthesized MCQ + Matplotlib Arrhenius plot -> Sinkhorn OT similarity 0.18 (Unique!)'
        ];
        runBtn.addEventListener('click', () => {
            runBtn.disabled = true;
            mcqEl.classList.add('hidden');
            logEl.textContent = '';
            let i = 0;
            const timer = setInterval(() => {
                logEl.textContent += (i > 0 ? '\n' : '') + steps[i];
                i++;
                if (i >= steps.length) {
                    clearInterval(timer);
                    runBtn.disabled = false;
                    mcqEl.classList.remove('hidden');
                }
            }, 420);
        });
        container.querySelectorAll('.demo-mcq-opt').forEach(opt => {
            opt.addEventListener('click', () => {
                const ok = opt.getAttribute('data-ok') === 'true';
                container.querySelectorAll('.demo-mcq-opt').forEach(b => b.classList.remove('correct', 'wrong'));
                opt.classList.add(ok ? 'correct' : 'wrong');
                document.getElementById('mcq-answer-feedback').textContent = ok
                    ? 'Verified: Ea = -slope * R = 4500 * 8.314 = 37,413 J/mol ≈ 37.4 kJ/mol.'
                    : 'Check Arrhenius equation: slope = -Ea / R, so Ea = 4500 * 8.314 ≈ 37.4 kJ/mol (Option B).';
            });
        });
        return;
    }

    if (key === 'smart-evm') {
        container.innerHTML = `
            <div class="demo-controls">
                <button type="button" class="demo-btn active" data-evm-step="1">1. Voter ID Lookup</button>
                <button type="button" class="demo-btn" data-evm-step="2">2. YuNet + 128D SFace</button>
                <button type="button" class="demo-btn" data-evm-step="3">3. SHA-256 + Digital VVPAT</button>
            </div>
            <div class="demo-log" id="evm-sim-log"></div>
        `;
        const evmLogs = {
            1: '[Step 1 • /officer] Voter ID "IND-KDP-2026-0418" verified against 19-table MySQL schema.\n• aadhaarHash uniqueness: PASS • Single-vote lock (election_voter_statuses): UNUSED',
            2: '[Step 2 • OpenCV Biometrics] YuNet 5-point landmark crop aligned -> SFace 128D embedding extracted.\n• Cosine Distance: 0.142 (Threshold < 0.363) -> Identity Authorized (96.2% Match)',
            3: '[Step 3 • /voting-machine] Ballot cast & committed in ACID transaction.\n• SHA-256 Receipt: 9f86d081884c7d659a2feaa0c55ad015... • Digital VVPAT displayed (7s audit)'
        };
        const logEl = document.getElementById('evm-sim-log');
        logEl.textContent = evmLogs[1];
        container.querySelectorAll('[data-evm-step]').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('[data-evm-step]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                logEl.textContent = evmLogs[btn.getAttribute('data-evm-step')];
            });
        });
        return;
    }

    if (key === 'spectral') {
        container.innerHTML = `
            <div class="demo-controls">
                <button type="button" class="demo-btn active" data-pattern="block">Block Outage</button>
                <button type="button" class="demo-btn" data-pattern="random">Random Missing</button>
                <button type="button" class="demo-btn active" data-method="dct">DCT</button>
                <button type="button" class="demo-btn" data-method="ksvd">K-SVD</button>
                <button type="button" class="demo-btn" data-method="svr">SVR</button>
                <button type="button" class="demo-btn" data-method="linear">Linear</button>
            </div>
            <div class="spectral-canvas-wrap">
                <canvas id="spectral-demo-canvas" width="640" height="170"></canvas>
            </div>
            <div class="demo-metrics-row" id="spectral-metrics-row"></div>
        `;
        let pattern = 'block';
        let method = 'dct';
        const methodStats = {
            dct: { cpu: '0.0018 s', note: 'Low-frequency spectral reconstruction captures macro trend cleanly.' },
            ksvd: { cpu: '0.0142 s', note: 'Sparse dictionary atoms recover periodic pollution spikes.' },
            svr: { cpu: '0.0193 s', note: 'RBF kernel models nonlinear temporal drift across outages.' },
            linear: { cpu: '0.0001 s', note: 'Fastest baseline; flattens peaks across wide block gaps.' }
        };

        function drawSpectralDemo() {
            const canvas = document.getElementById('spectral-demo-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const W = canvas.width;
            const H = canvas.height;
            ctx.clearRect(0, 0, W, H);

            const N = 60;
            const truth = [];
            for (let i = 0; i < N; i++) {
                truth.push(0.5 + 0.25 * Math.sin(i * 0.22) + 0.14 * Math.cos(i * 0.55) + 0.06 * Math.sin(i * 0.9));
            }
            const missing = new Set(
                pattern === 'block'
                    ? [20, 21, 22, 23, 24, 25, 26, 27, 28, 29]
                    : [7, 13, 18, 24, 29, 34, 41, 47, 52]
            );

            // Highlight missing band for block outage
            if (pattern === 'block') {
                ctx.fillStyle = 'rgba(248, 113, 113, 0.10)';
                ctx.fillRect((20 / (N - 1)) * (W - 40) + 20, 12, (9 / (N - 1)) * (W - 40), H - 24);
            }

            const toX = i => 20 + (i / (N - 1)) * (W - 40);
            const toY = v => H - 20 - v * (H - 40);

            // Ground truth dashed
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            truth.forEach((v, i) => (i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v))));
            ctx.stroke();
            ctx.restore();

            // Reconstructed curve
            const bias = method === 'linear' ? 0.48 : method === 'dct' ? 0.04 : method === 'ksvd' ? 0.025 : 0.03;
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            truth.forEach((v, i) => {
                let rec = v;
                if (missing.has(i)) {
                    if (method === 'linear') {
                        rec = 0.5 + ((i - 20) * 0.004);
                    } else {
                        rec = v + Math.sin(i * 1.3) * bias;
                    }
                }
                if (i === 0) ctx.moveTo(toX(i), toY(rec));
                else ctx.lineTo(toX(i), toY(rec));
            });
            ctx.stroke();

            // Observed dots
            truth.forEach((v, i) => {
                ctx.beginPath();
                ctx.arc(toX(i), toY(v), missing.has(i) ? 2.5 : 3, 0, Math.PI * 2);
                ctx.fillStyle = missing.has(i) ? '#f87171' : '#60a5fa';
                ctx.fill();
            });

            // Legend
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillStyle = 'rgba(148, 163, 184, 0.85)';
            ctx.fillText('--- Truth', 22, 16);
            ctx.fillStyle = '#60a5fa';
            ctx.fillText('• Observed', 100, 16);
            ctx.fillStyle = '#f87171';
            ctx.fillText('• Missing', 186, 16);
            ctx.fillStyle = '#22d3ee';
            ctx.fillText('— Imputed', 268, 16);

            const info = methodStats[method];
            document.getElementById('spectral-metrics-row').textContent =
                `Pattern: ${pattern.toUpperCase()} • Method: ${method.toUpperCase()} • Benchmark Range: 0.0001s–0.0193s (Demo: ${info.cpu}) — ${info.note}`;
        }

        drawSpectralDemo();
        container.querySelectorAll('[data-pattern]').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('[data-pattern]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                pattern = btn.getAttribute('data-pattern');
                drawSpectralDemo();
            });
        });
        container.querySelectorAll('[data-method]').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('[data-method]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                method = btn.getAttribute('data-method');
                drawSpectralDemo();
            });
        });
        return;
    }

    if (key === 'evalscribe') {
        container.innerHTML = `
            <div class="demo-controls">
                <button type="button" class="demo-btn active" data-ocr="clahe">CLAHE (Best)</button>
                <button type="button" class="demo-btn" data-ocr="raw">raw_gray</button>
                <button type="button" class="demo-btn" data-ocr="binary">adaptive_binary</button>
            </div>
            <div class="demo-log" id="eval-sim-log"></div>
        `;
        const variants = {
            clahe: '[SMHD Ablation • CLAHE Grayscale] CER: 0.0859 | WER: 0.2500 | Tech-Term Error: 0.0882\n• Flush-left prefix probe recovered 4/4 leading question numbers (28., 25, 30., 31.).',
            raw: '[SMHD Ablation • raw_gray] CER: 0.1002 | WER: 0.2639 | Tech-Term Error: 0.0882\n• Slightly noisier contrast on faint ink strokes compared to CLAHE.',
            binary: '[SMHD Ablation • adaptive_binary] CER: 0.1146 | WER: 0.3194 | Tech-Term Error: 0.0882\n• Hard thresholding degrades TrOCR subword confidence and breaks thin strokes.'
        };
        const logEl = document.getElementById('eval-sim-log');
        logEl.textContent = variants.clahe;
        container.querySelectorAll('[data-ocr]').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('[data-ocr]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                logEl.textContent = variants[btn.getAttribute('data-ocr')];
            });
        });
        return;
    }

    if (key === 'placement-hub') {
        const topics = [
            { name: 'Arrays & Sliding Window', count: '28 Problems • Easy/Medium' },
            { name: 'Trees & Binary Search Trees', count: '30 Problems • Traversals & LCA' },
            { name: 'Graphs, BFS/DFS & Shortest Path', count: '26 Problems • Topological & Dijkstra' },
            { name: 'Dynamic Programming Patterns', count: '32 Problems • Knapsack, LIS, Grid' }
        ];
        container.innerHTML = `
            <div class="demo-controls">
                <input type="text" id="hub-mini-search" placeholder="Filter sample DSA topics (e.g. Graphs, DP)..." style="flex:1;padding:7px 11px;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid var(--border-color);color:var(--text-primary);font-size:0.8rem;outline:none;">
            </div>
            <div class="demo-log" id="hub-mini-list"></div>
        `;
        const renderHub = (q) => {
            const matched = topics.filter(t => t.name.toLowerCase().includes(q.toLowerCase()));
            document.getElementById('hub-mini-list').textContent = matched.length
                ? matched.map(t => `• ${t.name} (${t.count})`).join('\n')
                : 'No matching topic in sample preview.';
        };
        renderHub('');
        document.getElementById('hub-mini-search').addEventListener('input', (e) => renderHub(e.target.value));
        return;
    }

    if (key === 'grass-robot') {
        container.innerHTML = `
            <div class="demo-slider-grid">
                <div>
                    <div class="demo-slider-label"><span>Grass Density (Chlorophyll)</span><span id="density-val">65%</span></div>
                    <input type="range" id="density-slider" min="0" max="100" value="65" style="width:100%;">
                </div>
                <div>
                    <div class="demo-slider-label"><span>Ultrasonic Obstacle Dist</span><span id="dist-val">80 cm</span></div>
                    <input type="range" id="dist-slider" min="5" max="150" value="80" style="width:100%;">
                </div>
            </div>
            <div class="demo-log" id="robot-sim-log"></div>
        `;
        const updateRobot = () => {
            const d = parseInt(document.getElementById('density-slider').value, 10);
            const cm = parseInt(document.getElementById('dist-slider').value, 10);
            document.getElementById('density-val').textContent = `${d}%`;
            document.getElementById('dist-val').textContent = `${cm} cm`;
            const stopped = cm < 25;
            const pwm = stopped ? 0 : Math.min(100, Math.round(30 + d * 0.7));
            document.getElementById('robot-sim-log').textContent = stopped
                ? `[SAFETY STOP] Ultrasonic obstacle at ${cm} cm (< 25 cm threshold) -> Blade PWM: 0%`
                : `[ACTIVE] Chlorophyll density ${d}% • Clear (${cm} cm) -> Adaptive Blade PWM: ${pwm}%`;
        };
        updateRobot();
        document.getElementById('density-slider').addEventListener('input', updateRobot);
        document.getElementById('dist-slider').addEventListener('input', updateRobot);
    }
}

let activeFilterMode = 'resume';
let activeSkillFilter = null;

function applyProjectVisibility() {
    const cards = document.querySelectorAll('.project-card[data-category]');
    const banner = document.getElementById('skill-filter-banner');
    const bannerLabel = document.getElementById('skill-filter-label');

    cards.forEach(card => {
        const cat = card.getAttribute('data-category');
        const skills = (card.getAttribute('data-skills') || '').split(',');
        const matchesTab = activeFilterMode === 'all' || cat === 'resume';
        const matchesSkill = !activeSkillFilter || skills.includes(activeSkillFilter.key);

        const show = activeSkillFilter ? matchesSkill : matchesTab;
        card.classList.toggle('is-hidden', !show);
        card.classList.toggle('skill-matched', Boolean(activeSkillFilter && matchesSkill));
        if (show) card.classList.add('visible');
    });

    if (banner && bannerLabel) {
        if (activeSkillFilter) {
            bannerLabel.textContent = activeSkillFilter.label;
            banner.classList.remove('hidden');
        } else {
            banner.classList.add('hidden');
        }
    }
}

function filterProjectsBySkill(key, label) {
    activeSkillFilter = { key, label };
    applyProjectVisibility();
    const projSec = document.getElementById('projects');
    if (projSec) projSec.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
}

function clearSkillFilter() {
    activeSkillFilter = null;
    applyProjectVisibility();
}

let openProjectModal = () => {};
let closeProjectModal = () => {};

function initProjectsUI() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            activeFilterMode = btn.getAttribute('data-filter');
            activeSkillFilter = null;
            filterButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
            applyProjectVisibility();
        });
    });

    const clearSkillBtn = document.getElementById('clear-skill-filter');
    if (clearSkillBtn) clearSkillBtn.addEventListener('click', clearSkillFilter);

    document.querySelectorAll('.skill-interactive').forEach(el => {
        const trigger = () => {
            const key = el.getAttribute('data-skill');
            const label = el.getAttribute('data-skill-label') || key;
            if (key) filterProjectsBySkill(key, label);
        };
        el.addEventListener('click', trigger);
        el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                trigger();
            }
        });
    });

    const modal = document.getElementById('project-modal');
    const backdrop = document.getElementById('modal-backdrop');
    const closeBtn = document.getElementById('modal-close');
    const modalCategory = document.getElementById('modal-category');
    const modalTitle = document.getElementById('modal-title');
    const modalSummary = document.getElementById('modal-summary');
    const modalArch = document.getElementById('modal-architecture');
    const modalDemo = document.getElementById('modal-demo-container');
    const modalHighlights = document.getElementById('modal-highlights');
    const modalTags = document.getElementById('modal-tags');
    const modalRepoBtn = document.getElementById('modal-repo-btn');
    const modalShareBtn = document.getElementById('modal-share-btn');
    let currentProjectKey = null;

    closeProjectModal = function(clearHash = true) {
        if (!modal || modal.classList.contains('hidden')) return;
        modal.classList.add('hidden');
        syncBodyScrollLock();
        currentProjectKey = null;
        if (clearHash && window.location.hash.startsWith('#project=')) {
            history.replaceState(null, '', window.location.pathname + window.location.search + '#projects');
        }
    };

    openProjectModal = function(key, updateHash = true) {
        const data = PROJECT_DETAILS[key];
        if (!data || !modal) return;
        currentProjectKey = key;

        modalCategory.textContent = data.category;
        modalTitle.textContent = data.title;
        modalSummary.textContent = data.summary;

        modalArch.innerHTML = data.architecture.map(item => `
            <div class="arch-step">
                <span class="arch-step-num">${escapeHtml(item.step)}</span>
                <span class="arch-step-title">${escapeHtml(item.title)}</span>
                <p class="arch-step-desc">${escapeHtml(item.desc)}</p>
            </div>
        `).join('');

        renderProjectDemo(key, modalDemo);

        modalHighlights.innerHTML = data.highlights.map(h => `<li>${escapeHtml(h)}</li>`).join('');
        modalTags.innerHTML = data.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');

        if (data.repo) {
            modalRepoBtn.href = data.repo;
            modalRepoBtn.classList.remove('hidden');
        } else {
            modalRepoBtn.classList.add('hidden');
        }
        if (modalShareBtn) modalShareBtn.textContent = 'Copy Share Link';

        modal.classList.remove('hidden');
        syncBodyScrollLock();
        closeBtn.focus();

        if (updateHash) {
            history.replaceState(null, '', `${window.location.pathname}${window.location.search}#project=${key}`);
        }
    };

    if (modalShareBtn) {
        modalShareBtn.addEventListener('click', () => {
            if (!currentProjectKey) return;
            const base = (window.location.origin && window.location.origin !== 'null')
                ? `${window.location.origin}${window.location.pathname}`
                : 'https://yogananda151.github.io/Yoga_Portfolio/';
            const shareUrl = `${base}#project=${currentProjectKey}`;
            copyText(shareUrl).then(() => {
                modalShareBtn.textContent = 'Link Copied!';
                setTimeout(() => { modalShareBtn.textContent = 'Copy Share Link'; }, 2000);
            }).catch(() => {});
        });
    }

    document.querySelectorAll('.project-details-btn').forEach(btn => {
        btn.addEventListener('click', () => openProjectModal(btn.getAttribute('data-project')));
    });

    if (closeBtn) closeBtn.addEventListener('click', () => closeProjectModal(true));
    if (backdrop) backdrop.addEventListener('click', () => closeProjectModal(true));
}

function handleProjectDeepLink() {
    const hashMatch = window.location.hash.match(/^#project=([a-z0-9-]+)$/i);
    const queryParam = new URLSearchParams(window.location.search).get('project');
    const targetKey = (hashMatch && hashMatch[1]) || queryParam;
    if (targetKey && PROJECT_DETAILS[targetKey]) {
        const card = document.querySelector(`.project-card[data-project-id="${targetKey}"]`);
        if (card && card.getAttribute('data-category') === 'extra') {
            activeFilterMode = 'all';
            document.querySelectorAll('.filter-btn').forEach(b => {
                const isAll = b.getAttribute('data-filter') === 'all';
                b.classList.toggle('active', isAll);
                b.setAttribute('aria-selected', isAll ? 'true' : 'false');
            });
            applyProjectVisibility();
        }
        const projSec = document.getElementById('projects');
        if (projSec) projSec.scrollIntoView({ behavior: 'auto' });
        openProjectModal(targetKey, false);
    }
}

// ==========================================
// 11. TILT EFFECT ON PROJECT CARDS
// ==========================================
if (!REDUCED_MOTION) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const rotateX = ((e.clientY - rect.top - rect.height / 2) / (rect.height / 2)) * -6;
            const rotateY = ((e.clientX - rect.left - rect.width / 2) / (rect.width / 2)) * 6;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
}

// ==========================================
// 12. CONTACT FORM & CLIPBOARD ACTIONS
// ==========================================
function buildContactPayload() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const subjectInput = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();
    const mailSubject = subjectInput || `Portfolio Contact from ${name || 'Visitor'}`;
    const mailBody = `Name: ${name || '-'}\nEmail: ${email || '-'}\n\n${message}`;
    return { name, email, mailSubject, mailBody, message };
}

function showFormFeedback(htmlText) {
    const successMsg = document.getElementById('form-success');
    const textEl = document.getElementById('form-success-text');
    if (textEl) textEl.innerHTML = htmlText;
    if (successMsg) {
        successMsg.classList.remove('hidden');
        setTimeout(() => successMsg.classList.add('hidden'), 6500);
    }
}

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('submit-btn');
        const payload = buildContactPayload();

        btn.disabled = true;
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;animation:spin 1s linear infinite"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg> <span>Sending...</span>';

        const resetBtn = () => {
            btn.disabled = false;
            btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> <span>Send Message</span>';
        };

        if (WEB3FORMS_ACCESS_KEY) {
            try {
                const res = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                    body: JSON.stringify({
                        access_key: WEB3FORMS_ACCESS_KEY,
                        name: payload.name,
                        email: payload.email,
                        subject: payload.mailSubject,
                        message: payload.message
                    })
                });
                const json = await res.json();
                if (json && json.success) {
                    resetBtn();
                    showFormFeedback('Message delivered directly to <strong>yogananda1585@gmail.com</strong>!');
                    contactForm.reset();
                    return;
                }
            } catch (err) {
                // Fall back to mailto below
            }
        }

        const mailtoUrl = `mailto:yogananda1585@gmail.com?subject=${encodeURIComponent(payload.mailSubject)}&body=${encodeURIComponent(payload.mailBody)}`;
        window.location.href = mailtoUrl;

        setTimeout(() => {
            resetBtn();
            showFormFeedback('Prepared email to <strong>yogananda1585@gmail.com</strong>. If no mail app opened, use Copy Message or Copy Email.');
            contactForm.reset();
        }, 500);
    });
}

const copyMsgBtn = document.getElementById('copy-msg-btn');
if (copyMsgBtn) {
    copyMsgBtn.addEventListener('click', () => {
        const { message, mailSubject, mailBody } = buildContactPayload();
        if (!message) {
            showFormFeedback('Enter your message above first, or click <strong>Copy Email</strong>.');
            const msgInput = document.getElementById('message');
            if (msgInput) msgInput.focus();
            return;
        }
        copyText(`To: yogananda1585@gmail.com\nSubject: ${mailSubject}\n\n${mailBody}`).then(() => {
            copyMsgBtn.textContent = 'Copied!';
            showFormFeedback('Copied formatted message to clipboard for <strong>yogananda1585@gmail.com</strong>.');
            setTimeout(() => { copyMsgBtn.textContent = 'Copy Message'; }, 2000);
        }).catch(() => {});
    });
}

const copyEmailBtn = document.getElementById('copy-email-btn');
if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
        copyText('yogananda1585@gmail.com').then(() => {
            copyEmailBtn.textContent = 'Copied!';
            setTimeout(() => { copyEmailBtn.textContent = 'Copy Email'; }, 2000);
        }).catch(() => {});
    });
}

// ==========================================
// 13. LIVE GITHUB STATS & RECENT REPOS
// ==========================================
const FALLBACK_REPOS = [
    {
        name: 'EvalScribe',
        language: 'Python',
        description: 'Automated Evaluation of Handwritten Theory Examination Answers (TrOCR + SBERT + NLI + Deterministic Scoring).',
        html_url: 'https://github.com/yogananda151/EvalScribe',
        pushed_at: '2026-12-14'
    },
    {
        name: 'Multi-agent-system',
        language: 'Python / Jupyter',
        description: 'Multi-agent chemistry question generation with Knowledge Graph retrieval and multimodal reasoning.',
        html_url: 'https://github.com/yogananda151/Multi-agent-system',
        pushed_at: '2026-11-27'
    },
    {
        name: 'RepoForPlacements',
        language: 'HTML / JS',
        description: 'Interactive 2026 placement prep hub with roadmaps, 200 DSA problems, CS fundamentals, and study resources.',
        html_url: 'https://github.com/yogananda151/RepoForPlacements',
        pushed_at: '2026-11-05'
    },
    {
        name: 'SEVM_OnlineVotingSystem',
        language: 'TypeScript',
        description: 'Smart EVM full-stack electronic voting platform with 3 role portals, 19-table MySQL schema, and OpenCV biometrics.',
        html_url: 'https://github.com/yogananda151/SEVM_OnlineVotingSystem',
        pushed_at: '2026-10-16'
    },
    {
        name: 'neetcode-submissions',
        language: 'Python',
        description: 'LeetCode & algorithmic problem-solving submissions in Python.',
        html_url: 'https://github.com/yogananda151/neetcode-submissions',
        pushed_at: '2026-10-13'
    },
    {
        name: 'Spectral_Imputation',
        language: 'MATLAB / HTML',
        description: 'Time-series air-pollution reconstruction comparing 10 spectral and ML imputation algorithms across 26 cities.',
        html_url: 'https://github.com/yogananda151/Spectral_Imputation',
        pushed_at: '2026-05-09'
    }
];

function formatShortDate(val) {
    if (val === null || val === undefined || val === '') return 'Recent';
    const num = Number(val);
    const d = Number.isFinite(num) && num > 1000000000
        ? new Date(num < 1e12 ? num * 1000 : num)
        : new Date(val);
    if (Number.isNaN(d.getTime())) return String(val).slice(0, 10) || 'Recent';
    return d.toISOString().slice(0, 10);
}

function safeHttpUrl(url, fallback) {
    return /^https?:\/\//i.test(String(url || '')) ? String(url) : fallback;
}

function getActivityBadge(type) {
    const t = String(type || '').toLowerCase();
    if (t.includes('push')) return { label: 'Push', cls: 'activity-badge-push' };
    if (t.includes('pull')) return { label: 'PR', cls: 'activity-badge-pr' };
    if (t.includes('create')) return { label: 'Create', cls: 'activity-badge-create' };
    if (t.includes('issue')) return { label: 'Issue', cls: '' };
    if (t.includes('fork')) return { label: 'Fork', cls: '' };
    return { label: 'Activity', cls: 'activity-badge-push' };
}

function renderGitHubActivity(repos, syncLabel) {
    const grid = document.getElementById('github-activity-grid');
    const badge = document.getElementById('github-sync-badge');
    if (!grid) return;

    grid.innerHTML = repos.slice(0, 6).map(r => {
        const dateStr = formatShortDate(r.pushed_at);
        const desc = r.description || 'Engineering project repository on GitHub.';
        const lang = r.language || 'Code';
        const stars = Number(r.stars ?? r.stargazers_count ?? 0);
        const url = safeHttpUrl(r.html_url, 'https://github.com/yogananda151');
        return `
            <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="gh-repo-card glass-card">
                <div class="gh-repo-top">
                    <span class="gh-repo-name">${escapeHtml(r.name)}</span>
                    <div class="gh-repo-badges">
                        ${stars > 0 ? `<span class="gh-repo-stars">&#9733; ${stars}</span>` : ''}
                        <span class="gh-repo-lang">${escapeHtml(lang)}</span>
                    </div>
                </div>
                <p class="gh-repo-desc">${escapeHtml(desc)}</p>
                <div class="gh-repo-meta">
                    <span>Updated ${escapeHtml(dateStr)}</span>
                    <span>View Repo &rarr;</span>
                </div>
            </a>
        `;
    }).join('');

    if (badge) {
        if (typeof syncLabel === 'string') {
            badge.textContent = syncLabel;
        } else {
            badge.textContent = syncLabel ? 'Auto-synced • @yogananda151' : 'Synced Snapshot • @yogananda151';
        }
    }
}

let liveLeetCodeStats = {
    username: 'yogananda151',
    totalSolved: 295,
    easySolved: 145,
    mediumSolved: 117,
    hardSolved: 33,
    contestRating: 1749,
    topPercentage: 11.02,
    recentSubmissions: [
        { title: 'Maximum Profit from Valid Topological Order in DAG', titleSlug: 'maximum-profit-from-valid-topological-order-in-dag', timestamp: 1798543712 },
        { title: 'Minimum Lights to Illuminate a Road', titleSlug: 'minimum-lights-to-illuminate-a-road', timestamp: 1798478282 },
        { title: 'Traffic Signal Color', titleSlug: 'traffic-signal-color', timestamp: 1798341408 },
        { title: 'Permutation Difference Between Two Strings II', titleSlug: 'permutation-difference-between-two-strings-ii', timestamp: 1798339663 },
        { title: 'Maximum Reachable Level', titleSlug: 'maximum-reachable-level', timestamp: 1798339539 }
    ],
    updatedAt: ''
};

let liveGitHubStats = {
    username: 'yogananda151',
    publicRepos: 17,
    followers: 10,
    totalStars: 3,
    repos: FALLBACK_REPOS,
    recentActivity: FALLBACK_REPOS.slice(0, 5).map(r => ({
        type: 'PushEvent',
        title: `Updated ${r.name}`,
        repo: `yogananda151/${r.name}`,
        url: r.html_url,
        createdAt: r.pushed_at
    })),
    updatedAt: ''
};

function renderLeetCodeRecent(submissions) {
    const listEl = document.getElementById('lc-recent-list');
    if (!listEl) return;

    const items = Array.isArray(submissions) ? submissions.slice(0, 5) : [];
    if (!items.length) {
        listEl.innerHTML = '<li class="activity-empty">No recent accepted submissions synced yet.</li>';
        return;
    }

    listEl.innerHTML = items.map(s => {
        const slug = String(s.titleSlug || '');
        const href = slug
            ? `https://leetcode.com/problems/${encodeURIComponent(slug)}/`
            : 'https://leetcode.com/u/yogananda151/';
        const dateStr = formatShortDate(s.timestamp);
        return `
            <li class="activity-item">
                <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="activity-item-link">
                    <div class="activity-main">
                        <span class="activity-badge">Accepted</span>
                        <div class="activity-text">
                            <span class="activity-title">${escapeHtml(s.title || 'LeetCode Problem')}</span>
                            <span class="activity-sub">${escapeHtml(slug || 'leetcode.com')}</span>
                        </div>
                    </div>
                    <span class="activity-date">${escapeHtml(dateStr)}</span>
                </a>
            </li>
        `;
    }).join('');
}

function renderGitHubRecentActivity(events) {
    const listEl = document.getElementById('gh-recent-list');
    if (!listEl) return;

    const items = Array.isArray(events) ? events.slice(0, 5) : [];
    if (!items.length) {
        listEl.innerHTML = '<li class="activity-empty">No recent public GitHub activity synced yet.</li>';
        return;
    }

    listEl.innerHTML = items.map(ev => {
        const badge = getActivityBadge(ev.type);
        const href = safeHttpUrl(ev.url, 'https://github.com/yogananda151');
        const dateStr = formatShortDate(ev.createdAt);
        return `
            <li class="activity-item">
                <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="activity-item-link">
                    <div class="activity-main">
                        <span class="activity-badge ${badge.cls}">${escapeHtml(badge.label)}</span>
                        <div class="activity-text">
                            <span class="activity-title">${escapeHtml(ev.title || 'Repository update')}</span>
                            <span class="activity-sub">${escapeHtml(ev.repo || 'yogananda151')}</span>
                        </div>
                    </div>
                    <span class="activity-date">${escapeHtml(dateStr)}</span>
                </a>
            </li>
        `;
    }).join('');
}

function applyLeetCodeStats(stats) {
    if (!stats || typeof stats.totalSolved !== 'number' || stats.totalSolved <= 0) return;
    liveLeetCodeStats = { ...liveLeetCodeStats, ...stats };

    const heroSolved = document.getElementById('hero-lc-solved');
    if (heroSolved) {
        const prev = Number(heroSolved.getAttribute('data-target'));
        heroSolved.setAttribute('data-target', String(stats.totalSolved));
        if (prev !== stats.totalSolved) animateSingleCounter(heroSolved, false);
    }

    const heroRating = document.getElementById('hero-lc-rating');
    if (heroRating && typeof stats.contestRating === 'number') {
        const prev = Number(heroRating.getAttribute('data-target'));
        heroRating.setAttribute('data-target', String(stats.contestRating));
        if (prev !== stats.contestRating) animateSingleCounter(heroRating, false);
    }

    const codingSolved = document.getElementById('coding-lc-solved');
    if (codingSolved) codingSolved.textContent = String(stats.totalSolved);

    const codingRating = document.getElementById('coding-lc-rating');
    if (codingRating && typeof stats.contestRating === 'number') {
        codingRating.textContent = stats.contestRating.toLocaleString('en-US');
    }

    const easyEl = document.getElementById('lc-easy-count');
    const medEl = document.getElementById('lc-medium-count');
    const hardEl = document.getElementById('lc-hard-count');
    if (easyEl && typeof stats.easySolved === 'number') easyEl.textContent = String(stats.easySolved);
    if (medEl && typeof stats.mediumSolved === 'number') medEl.textContent = String(stats.mediumSolved);
    if (hardEl && typeof stats.hardSolved === 'number') hardEl.textContent = String(stats.hardSolved);

    const syncMeta = document.getElementById('lc-sync-meta');
    if (syncMeta) {
        const parts = ['Auto-synced'];
        if (typeof stats.topPercentage === 'number') parts.push(`Top ${stats.topPercentage}% Contest`);
        if (stats.updatedAt) parts.push(`Updated ${String(stats.updatedAt).slice(0, 10)}`);
        syncMeta.textContent = parts.join(' • ');
    }

    const contactSummary = document.getElementById('contact-lc-summary');
    if (contactSummary) {
        const rStr = typeof stats.contestRating === 'number'
            ? `${stats.contestRating.toLocaleString('en-US')} Rating`
            : 'Contest Active';
        contactSummary.textContent = `${stats.username || 'yogananda151'} (${stats.totalSolved} Solved • ${rStr})`;
    }

    if (Array.isArray(stats.recentSubmissions)) {
        renderLeetCodeRecent(stats.recentSubmissions);
    }
}

function applyGitHubStats(stats) {
    if (!stats || typeof stats.publicRepos !== 'number') return;
    liveGitHubStats = { ...liveGitHubStats, ...stats };

    const repoCountEl = document.getElementById('github-repo-count');
    if (repoCountEl && stats.publicRepos > 0) {
        repoCountEl.textContent = String(stats.publicRepos);
    }

    const starsEl = document.getElementById('github-stars-count');
    if (starsEl && typeof stats.totalStars === 'number') {
        starsEl.textContent = String(stats.totalStars);
    }

    const followersEl = document.getElementById('github-followers-count');
    if (followersEl && typeof stats.followers === 'number') {
        followersEl.textContent = String(stats.followers);
    }

    const ghSyncMeta = document.getElementById('gh-sync-meta');
    if (ghSyncMeta) {
        const parts = ['Auto-synced'];
        if (stats.updatedAt) parts.push(`Updated ${String(stats.updatedAt).slice(0, 10)}`);
        ghSyncMeta.textContent = parts.join(' • ');
    }

    if (Array.isArray(stats.repos) && stats.repos.length > 0 && stats.repos[0].name) {
        renderGitHubActivity(stats.repos, `Auto-synced • @${stats.username || 'yogananda151'}`);
    }

    if (Array.isArray(stats.recentActivity)) {
        renderGitHubRecentActivity(stats.recentActivity);
    }
}

function refreshLeetCodeStats() {
    renderLeetCodeRecent(liveLeetCodeStats.recentSubmissions);
    if (typeof fetch === 'undefined') return;
    fetch('./leetcode-stats.json', { cache: 'no-store' })
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
            if (data) applyLeetCodeStats(data);
        })
        .catch(() => {});
}

function refreshGitHubStats() {
    renderGitHubActivity(FALLBACK_REPOS, 'Synced Snapshot • @yogananda151');
    renderGitHubRecentActivity(liveGitHubStats.recentActivity);
    if (typeof fetch === 'undefined') return;

    fetch('./github-stats.json', { cache: 'no-store' })
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
            if (data) applyGitHubStats(data);
        })
        .catch(() => {});
}

// ==========================================
// 14. COMMAND PALETTE (CTRL+K)
// ==========================================
let openCommandPalette = () => {};
let closeCommandPalette = () => {};

function initCommandPalette() {
    const palette = document.getElementById('cmd-palette');
    const backdrop = document.getElementById('cmd-backdrop');
    const input = document.getElementById('cmd-input');
    const resultsEl = document.getElementById('cmd-results');
    const trigger = document.getElementById('cmd-trigger');
    const mobileTrigger = document.getElementById('mobile-cmd-btn');
    if (!palette || !input || !resultsEl) return;

    const items = [
        { title: 'Project: Multi-Agent Chemistry System', type: 'Architecture + Demo', keys: 'multi agent chemistry qdrant networkx', run: () => openProjectModal('multi-agent') },
        { title: 'Project: Smart EVM', type: 'Architecture + Demo', keys: 'smart evm voting opencv fastapi mysql', run: () => openProjectModal('smart-evm') },
        { title: 'Project: Spectral Imputation', type: 'Architecture + Demo', keys: 'spectral imputation matlab dct ksvd svr', run: () => openProjectModal('spectral') },
        { title: 'Project: EvalScribe', type: 'Architecture + Demo', keys: 'evalscribe trocr sbert deberta ocr', run: () => openProjectModal('evalscribe') },
        { title: 'Project: Placement & Resource Hub 2026', type: 'Architecture + Demo', keys: 'placement hub dsa resources', run: () => openProjectModal('placement-hub') },
        { title: 'Project: Adaptive Grass Cutting Robot', type: 'Architecture + Demo', keys: 'grass robot arduino pwm', run: () => openProjectModal('grass-robot') },
        { title: 'Go to About Me', type: 'Section', keys: 'about bio amrita kadapa', run: () => document.getElementById('about').scrollIntoView({ behavior: 'smooth' }) },
        { title: 'Go to Featured Projects', type: 'Section', keys: 'projects portfolio', run: () => document.getElementById('projects').scrollIntoView({ behavior: 'smooth' }) },
        { title: 'Go to Education Timeline', type: 'Section', keys: 'education cgpa 7.00 amrita', run: () => document.getElementById('education').scrollIntoView({ behavior: 'smooth' }) },
        { title: 'Go to Tech Stack & Skills', type: 'Section', keys: 'skills python typescript pytorch', run: () => document.getElementById('skills').scrollIntoView({ behavior: 'smooth' }) },
        { title: 'Go to Coding Profiles & GitHub', type: 'Section', keys: 'coding leetcode github dsa rating', run: () => document.getElementById('coding').scrollIntoView({ behavior: 'smooth' }) },
        { title: 'Go to Contact Section', type: 'Section', keys: 'contact email phone hire', run: () => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }) },
        { title: 'Open Resume (Yoga_resume.pdf)', type: 'Document', keys: 'resume cv pdf download', run: () => window.open('Yoga_resume.pdf', '_blank', 'noopener,noreferrer') },
        { title: 'Open Developer Terminal (>_)', type: 'Tool', keys: 'terminal cli shell', run: () => openTerminal() },
        { title: 'Open Portfolio AI Copilot', type: 'Assistant', keys: 'ai copilot chat ask', run: () => openCopilot() },
        { title: 'Theme: Neon Purple (Default)', type: 'Appearance', keys: 'theme purple default', run: () => applyTheme('purple', true) },
        { title: 'Theme: Cyber Cyan', type: 'Appearance', keys: 'theme cyan blue', run: () => applyTheme('cyan', true) },
        { title: 'Theme: Emerald AI', type: 'Appearance', keys: 'theme emerald green', run: () => applyTheme('emerald', true) },
        { title: 'Theme: Solar Amber', type: 'Appearance', keys: 'theme amber gold orange', run: () => applyTheme('amber', true) },
        { title: 'Theme: Crimson Rose', type: 'Appearance', keys: 'theme rose red pink', run: () => applyTheme('rose', true) },
        { title: 'Theme: Arctic Ice', type: 'Appearance', keys: 'theme arctic ice frost', run: () => applyTheme('arctic', true) },
        { title: 'Theme: Aurora Teal', type: 'Appearance', keys: 'theme aurora teal gold', run: () => applyTheme('aurora', true) },
        { title: 'Theme: Clean Focus', type: 'Appearance', keys: 'theme minimal focus dark', run: () => applyTheme('minimal', true) },
        { title: 'Copy Email (yogananda1585@gmail.com)', type: 'Action', keys: 'copy email gmail', run: () => copyText('yogananda1585@gmail.com') }
    ];

    let filtered = items;
    let selectedIdx = 0;

    function renderList() {
        if (!filtered.length) {
            resultsEl.innerHTML = '<div class="cmd-item"><span>No matching commands found</span><span class="cmd-item-type">-</span></div>';
            return;
        }
        resultsEl.innerHTML = filtered.map((item, idx) => `
            <button type="button" class="cmd-item ${idx === selectedIdx ? 'selected' : ''}" data-cmd-idx="${idx}">
                <span>${escapeHtml(item.title)}</span>
                <span class="cmd-item-type">${escapeHtml(item.type)}</span>
            </button>
        `).join('');
        resultsEl.querySelectorAll('[data-cmd-idx]').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-cmd-idx'), 10);
                executeItem(idx);
            });
        });
    }

    function executeItem(idx) {
        const item = filtered[idx];
        closeCommandPalette();
        if (item) item.run();
    }

    closeCommandPalette = function() {
        palette.classList.add('hidden');
        syncBodyScrollLock();
    };

    openCommandPalette = function() {
        closeMobileMenu();
        input.value = '';
        filtered = items;
        selectedIdx = 0;
        renderList();
        palette.classList.remove('hidden');
        syncBodyScrollLock();
        setTimeout(() => input.focus(), 20);
    };

    input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        filtered = !q ? items : items.filter(it => (it.title + ' ' + it.keys).toLowerCase().includes(q));
        selectedIdx = 0;
        renderList();
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (filtered.length) selectedIdx = (selectedIdx + 1) % filtered.length;
            renderList();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (filtered.length) selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
            renderList();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            executeItem(selectedIdx);
        }
    });

    if (trigger) trigger.addEventListener('click', openCommandPalette);
    if (mobileTrigger) mobileTrigger.addEventListener('click', openCommandPalette);
    if (backdrop) backdrop.addEventListener('click', closeCommandPalette);
}

// ==========================================
// 15. INTERACTIVE DEVELOPER TERMINAL
// ==========================================
let openTerminal = () => {};
let closeTerminal = () => {};

function initTerminal() {
    const modal = document.getElementById('terminal-modal');
    const backdrop = document.getElementById('terminal-backdrop');
    const closeBtn = document.getElementById('terminal-close');
    const trigger = document.getElementById('terminal-trigger');
    const mobileTrigger = document.getElementById('mobile-terminal-btn');
    const output = document.getElementById('terminal-output');
    const form = document.getElementById('terminal-form');
    const input = document.getElementById('terminal-input');
    if (!modal || !output || !form || !input) return;

    const history = [];
    let histIdx = -1;

    function printLine(text, cls = '') {
        const div = document.createElement('div');
        div.className = 'term-line' + (cls ? ' ' + cls : '');
        div.textContent = text;
        output.appendChild(div);
        output.scrollTop = output.scrollHeight;
    }

    function runCommand(raw) {
        const cmd = raw.trim();
        if (!cmd) return;
        history.push(cmd);
        histIdx = history.length;
        printLine(`yogananda@ai:~$ ${cmd}`, 'cmd');

        const lower = cmd.toLowerCase();
        const parts = lower.split(/\s+/);
        const base = parts[0];
        const arg = parts.slice(1).join(' ');

        if (base === 'help') {
            printLine(
                'Available commands:\n' +
                '  whoami          Profile summary & education\n' +
                '  projects        List flagship & GitHub projects\n' +
                '  open <name>     Open project modal (multi-agent | smart-evm | spectral | evalscribe)\n' +
                '  skills [--ai|--web|--db]  Show technical stack\n' +
                '  leetcode        DSA problems solved & rating\n' +
                '  github          GitHub profile & top repositories\n' +
                '  resume          Open Yoga_resume.pdf\n' +
                '  theme <name>    Switch theme (purple | cyan | emerald | amber | rose | arctic | aurora | minimal)\n' +
                '  contact         Show email, phone, LinkedIn\n' +
                '  clear | exit    Clear terminal or close'
            );
        } else if (base === 'whoami') {
            printLine(
                'K. Yogananda Reddy | Kadapa, Andhra Pradesh, India\n' +
                'B.E. Computer Science & AI — Amrita Vishwa Vidyapeetham, Coimbatore (2024 - 2028)\n' +
                'CGPA: 7.00/10 (through Semester V) | Intermediate: 83.8%',
                'ok'
            );
        } else if (base === 'projects') {
            printLine(
                'Resume Flagships:\n' +
                '  [multi-agent] Multi-Agent Chemistry Question Generation System (200 MCQs, ~20 deduped)\n' +
                '  [smart-evm]   Smart EVM (3 portals, 19-table MySQL, YuNet+SFace 128D, SHA-256 VVPAT)\n' +
                '  [spectral]    Spectral Imputation (10 methods, 26 cities, 29,531 records, 0.0001s-0.0193s)\n' +
                'More GitHub Work:\n' +
                '  [evalscribe]  EvalScribe (TrOCR + SBERT + DeBERTa NLI, 21/21 tests)\n' +
                '  [placement-hub] Placement & Resource Hub 2026 (200 DSA problems)\n' +
                '  [grass-robot] Adaptive Grass Cutting Robot (Arduino + PWM)\n' +
                'Tip: run "open multi-agent" to inspect architecture & live sandbox.'
            );
        } else if (base === 'open') {
            const aliasMap = {
                'multi-agent': 'multi-agent',
                multiagent: 'multi-agent',
                chemistry: 'multi-agent',
                'smart-evm': 'smart-evm',
                evm: 'smart-evm',
                spectral: 'spectral',
                evalscribe: 'evalscribe',
                placement: 'placement-hub',
                'placement-hub': 'placement-hub',
                robot: 'grass-robot',
                'grass-robot': 'grass-robot'
            };
            const target = aliasMap[arg];
            if (target) {
                printLine(`Opening ${PROJECT_DETAILS[target].title}...`, 'ok');
                closeTerminal();
                openProjectModal(target);
            } else {
                printLine('Unknown project. Try: open multi-agent | smart-evm | spectral | evalscribe', 'err');
            }
        } else if (base === 'skills') {
            if (arg === '--ai') {
                printLine('AI/ML: PyTorch, Scikit-learn, NumPy, Pandas, Matplotlib, LLMs, Qdrant, NetworkX, OpenCV, RDKit', 'ok');
            } else if (arg === '--web') {
                printLine('Web: React, TypeScript, FastAPI, Node.js, Flask, REST APIs, HTML, CSS, JavaScript', 'ok');
            } else if (arg === '--db') {
                printLine('Databases & Tools: MySQL, MongoDB, Qdrant, Git, GitHub', 'ok');
            } else {
                printLine(
                    'Languages: Python, TypeScript, Java, SQL, JavaScript, MATLAB\n' +
                    'Web:       React, Node.js, FastAPI, Flask, REST APIs, HTML, CSS\n' +
                    'AI/ML:     PyTorch, Scikit-learn, NumPy, Pandas, Matplotlib, LLMs\n' +
                    'Databases: MySQL, MongoDB, Qdrant | Tools: Git, GitHub'
                );
            }
        } else if (base === 'leetcode') {
            const ratingStr = liveLeetCodeStats.contestRating
                ? liveLeetCodeStats.contestRating.toLocaleString('en-US')
                : '1,749';
            const latestAc = Array.isArray(liveLeetCodeStats.recentSubmissions) && liveLeetCodeStats.recentSubmissions.length
                ? `\nLatest Accepted: ${liveLeetCodeStats.recentSubmissions[0].title}`
                : '';
            printLine(
                `LeetCode (@${liveLeetCodeStats.username}): ${liveLeetCodeStats.totalSolved} DSA Problems Solved ` +
                `(Easy ${liveLeetCodeStats.easySolved} / Med ${liveLeetCodeStats.mediumSolved} / Hard ${liveLeetCodeStats.hardSolved}) | ` +
                `Contest Rating: ${ratingStr}${latestAc}`,
                'ok'
            );
        } else if (base === 'github') {
            const topRepos = (liveGitHubStats.repos || []).slice(0, 5).map(r => r.name).join(', ') ||
                'Yoga_Portfolio, EvalScribe, Multi-agent-system, RepoForPlacements, SEVM_OnlineVotingSystem';
            printLine(
                `GitHub (@${liveGitHubStats.username}): ${liveGitHubStats.publicRepos} Public Repos | ` +
                `${liveGitHubStats.totalStars} Stars | ${liveGitHubStats.followers} Followers\n` +
                `Latest Repos: ${topRepos}`,
                'ok'
            );
        } else if (base === 'resume') {
            printLine('Opening Yoga_resume.pdf...', 'ok');
            window.open('Yoga_resume.pdf', '_blank', 'noopener,noreferrer');
        } else if (base === 'contact') {
            printLine(
                'Email:    yogananda1585@gmail.com\n' +
                'Phone:    +91 93473 30306\n' +
                'LinkedIn: https://www.linkedin.com/in/yogananda-reddy-katterapalle-460962343',
                'ok'
            );
        } else if (base === 'theme') {
            if (THEME_CONFIG[arg]) {
                applyTheme(arg, true);
                printLine(`Switched theme to ${THEME_CONFIG[arg].label}`, 'ok');
            } else {
                printLine('Usage: theme purple | cyan | emerald | amber | rose | arctic | aurora | minimal', 'err');
            }
        } else if (base === 'clear') {
            output.innerHTML = '';
        } else if (base === 'exit') {
            closeTerminal();
        } else {
            printLine(`Command not found: "${cmd}". Type "help" for available commands.`, 'err');
        }
    }

    closeTerminal = function() {
        modal.classList.add('hidden');
        syncBodyScrollLock();
    };

    openTerminal = function() {
        closeMobileMenu();
        if (!output.childElementCount) {
            printLine('Welcome to Yogananda Portfolio CLI v2.0 — type "help" to explore.', 'ok');
        }
        modal.classList.remove('hidden');
        syncBodyScrollLock();
        setTimeout(() => input.focus(), 20);
    };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value;
        input.value = '';
        runCommand(val);
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' && history.length) {
            e.preventDefault();
            histIdx = Math.max(0, histIdx - 1);
            input.value = history[histIdx] || '';
        } else if (e.key === 'ArrowDown' && history.length) {
            e.preventDefault();
            histIdx = Math.min(history.length, histIdx + 1);
            input.value = history[histIdx] || '';
        }
    });

    modal.querySelectorAll('.term-chip').forEach(chip => {
        chip.addEventListener('click', () => runCommand(chip.getAttribute('data-cmd')));
    });

    if (trigger) trigger.addEventListener('click', openTerminal);
    if (mobileTrigger) mobileTrigger.addEventListener('click', openTerminal);
    if (closeBtn) closeBtn.addEventListener('click', closeTerminal);
    if (backdrop) backdrop.addEventListener('click', closeTerminal);
}

// ==========================================
// 16. CLIENT-SIDE PORTFOLIO AI COPILOT
// ==========================================
let openCopilot = () => {};

function initCopilot() {
    const fab = document.getElementById('copilot-fab');
    const panel = document.getElementById('copilot-panel');
    const closeBtn = document.getElementById('copilot-close');
    const messagesEl = document.getElementById('copilot-messages');
    const form = document.getElementById('copilot-form');
    const input = document.getElementById('copilot-input');
    if (!fab || !panel || !messagesEl || !form || !input) return;

    function levenshtein(a, b) {
        if (a === b) return 0;
        if (Math.abs(a.length - b.length) > 1) return 2;
        const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
        for (let j = 0; j <= b.length; j++) dp[0][j] = j;
        for (let i = 1; i <= a.length; i++) {
            for (let j = 1; j <= b.length; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
            }
        }
        return dp[a.length][b.length];
    }

    const STOP_WORDS = new Set(['what', 'are', 'the', 'is', 'did', 'he', 'his', 'him', 'she', 'they', 'do', 'does', 'can', 'you', 'tell', 'me', 'about', 'for', 'and', 'with', 'in', 'on', 'to', 'of', 'a', 'an', 'give', 'show', 'any', 'all', 'please', 'have', 'has']);

    function tokenize(text) {
        return text
            .toLowerCase()
            .replace(/[^a-z0-9+.#-]+/g, ' ')
            .trim()
            .split(/\s+/)
            .filter(t => t && !STOP_WORDS.has(t));
    }

    const SPECIFIC_TECH = {
        python: 'Python (primary language across Multi-Agent Chemistry, Smart EVM, and EvalScribe)',
        typescript: 'TypeScript (used in the 3-portal Smart EVM React frontend)',
        fastapi: 'FastAPI (used in Smart EVM & EvalScribe REST APIs with JWT auth)',
        react: 'React (used for Commissioner, Officer, and EVM Kiosk portals)',
        pytorch: 'PyTorch (used for U-Net + Swin Transformer vision models & TrOCR pipelines)',
        qdrant: 'Qdrant (tri-modal vector database with 384D FastEmbed, 128D Swin & 1024D RDKit fingerprints)',
        opencv: 'OpenCV (YuNet face detection + SFace 128D embeddings in Smart EVM, plus preprocessing in EvalScribe)',
        mysql: 'MySQL (19-table relational ACID schema in Smart EVM)',
        mongodb: 'MongoDB (NoSQL document storage)',
        matlab: 'MATLAB (10 spectral & ML imputation methods in Spectral Imputation)',
        flask: 'Flask (Python REST microservices)',
        docker: 'Python, FastAPI, React, TypeScript, MySQL, Qdrant, and Git/GitHub'
    };

    const KB = [
        {
            id: 'greeting',
            exact: ['hi', 'hello', 'hey', 'greetings', 'namaste', 'hola'],
            keywords: ['morning', 'evening', 'afternoon'],
            respond: () => ({
                title: 'Hello! I’m Yogananda’s Portfolio Copilot',
                text: 'I can walk you through any part of K. Yogananda Reddy’s work—from his 4-agent chemistry pipeline and biometric Smart EVM to his 7.00 CGPA, tech stack, and LeetCode stats.',
                bullets: [
                    'Ask "What projects did he build?" for a full project breakdown',
                    'Ask "How does Smart EVM verify voters?" for architecture details',
                    'Ask "Why hire Yogananda?" for role fit & key metrics'
                ],
                actions: [
                    { label: 'View All Projects', run: () => document.getElementById('projects').scrollIntoView({ behavior: 'smooth' }) },
                    { label: 'Open Resume PDF', run: () => window.open('Yoga_resume.pdf', '_blank', 'noopener,noreferrer') }
                ]
            })
        },
        {
            id: 'projects_overview',
            exact: ['project', 'projects', 'work', 'built', 'portfolio', 'works'],
            keywords: ['project', 'projects', 'built', 'build', 'made', 'created', 'developed', 'done', 'did', 'showcase', 'flagship', 'apps'],
            respond: () => ({
                title: 'Key Projects Built by Yogananda',
                text: 'His resume highlights 3 flagship engineering systems, alongside newer AI & web work on GitHub:',
                bullets: [
                    'Multi-Agent Chemistry Question Generation System — 4-agent GraphRAG + Qdrant + RDKit pipeline producing 200 MCQs & regenerating ~20 duplicates.',
                    'Smart EVM — 3 role portals (FastAPI + React + TypeScript), 19-table MySQL DB, OpenCV YuNet/SFace 128D face auth, SHA-256 VVPAT.',
                    'Spectral Imputation — 10 time-series reconstruction methods (MATLAB, DCT, K-SVD, PCA, SVR) across 26 cities & 29,531 records.',
                    'EvalScribe (GitHub) — Handwritten exam evaluation using TrOCR, SBERT, DeBERTa NLI & deterministic scoring (21/21 tests).'
                ],
                actions: [
                    { label: '4-Agent Demo', run: () => openProjectModal('multi-agent') },
                    { label: 'Smart EVM Demo', run: () => openProjectModal('smart-evm') },
                    { label: 'Spectral Plot', run: () => openProjectModal('spectral') }
                ]
            })
        },
        {
            id: 'multi_agent',
            exact: ['agent', 'agents', 'multi-agent', 'chemistry', 'qdrant', 'networkx', 'rdkit', 'graphrag', 'mcq'],
            keywords: ['agent', 'multi-agent', 'chemistry', 'mcq', 'mcqs', 'qdrant', 'networkx', 'rdkit', 'graphrag', 'rag', 'sinkhorn', 'duplicate', 'jee'],
            respond: () => ({
                title: 'Multi-Agent Chemistry Question Generation System',
                text: 'A neuro-symbolic 4-agent pipeline engineered to generate syllabus-aligned JEE Main chemistry MCQs without hallucinations or duplicates.',
                bullets: [
                    'Agent 1 & 2: Parses syllabus constraints & retrieves context via NetworkX Knowledge Graph + Qdrant 384D FastEmbed RRF.',
                    'Agent 3 & 4: Injects NCERT guardrails, synthesizes MCQs + RDKit/Matplotlib diagrams, and filters duplicates using U-Net + Swin + Sinkhorn OT.',
                    'Impact: Generated 200 verified MCQs with automated solutions and regenerated ~20 duplicate question pairs.'
                ],
                actions: [
                    { label: 'Simulate 4-Agent Run', run: () => openProjectModal('multi-agent') },
                    { label: 'GitHub Repo', run: () => window.open('https://github.com/yogananda151/Multi-agent-system', '_blank', 'noopener,noreferrer') }
                ]
            })
        },
        {
            id: 'smart_evm',
            exact: ['evm', 'voting', 'vote', 'election', 'sface', 'yunet', 'vvpat'],
            keywords: ['evm', 'voting', 'vote', 'election', 'face', 'facial', 'biometric', 'yunet', 'sface', '19-table', 'vvpat', 'sha-256', 'portal', 'portals', 'commissioner'],
            respond: () => ({
                title: 'Smart EVM — Full-Stack Biometric Voting Platform',
                text: 'Centralized electronic voting system managing voters, polling officers, and election commissioners across 3 isolated portals.',
                bullets: [
                    'Stack: Python, FastAPI, React, TypeScript, MySQL (19 relational tables), and OpenCV.',
                    'Biometric Security: OpenCV YuNet 5-point face detection + SFace 128-dimensional embeddings (cosine distance < 0.363).',
                    'Integrity: JWT + RBAC access control, single-vote database lock, SHA-256 ballot hash, and 7-second Digital VVPAT slip.'
                ],
                actions: [
                    { label: 'Launch Smart EVM Demo', run: () => openProjectModal('smart-evm') },
                    { label: 'GitHub Repo', run: () => window.open('https://github.com/yogananda151/SEVM_OnlineVotingSystem', '_blank', 'noopener,noreferrer') }
                ]
            })
        },
        {
            id: 'spectral',
            exact: ['spectral', 'imputation', 'matlab', 'dct', 'ksvd', 'k-svd', 'shillong'],
            keywords: ['spectral', 'imputation', 'matlab', 'dct', 'ksvd', 'k-svd', 'pca', 'svr', 'fir', 'pollution', 'shillong', 'cities', '29531', '26'],
            respond: () => ({
                title: 'Spectral Imputation — Air-Pollution Reconstruction',
                text: 'Time-series data reconstruction framework benchmarking classical, spectral, and ML methods against sensor failures.',
                bullets: [
                    'Methods: Evaluated 10 algorithms including DCT, zero-phase FIR Filtering, K-SVD, PCA, SVR, and interpolation.',
                    'Dataset: Tested across 26 Indian cities and 29,531 daily air-pollution records (Random & Block missing patterns).',
                    'Speed: CPU execution times ranged from 0.0001 s to 0.0193 s on the Shillong NO2 dataset.'
                ],
                actions: [
                    { label: 'Open Signal Visualizer', run: () => openProjectModal('spectral') },
                    { label: 'GitHub Repo', run: () => window.open('https://github.com/yogananda151/Spectral_Imputation', '_blank', 'noopener,noreferrer') }
                ]
            })
        },
        {
            id: 'evalscribe',
            exact: ['evalscribe', 'trocr', 'ocr', 'sbert', 'deberta', 'nli'],
            keywords: ['evalscribe', 'handwritten', 'trocr', 'ocr', 'sbert', 'deberta', 'nli', 'exam', 'grading', 'answers'],
            respond: () => ({
                title: 'EvalScribe — Handwritten Exam Answer Evaluation',
                text: 'Confidence-aware AI evaluation pipeline separating visual OCR perception, NLI semantic grounding, and deterministic rubric scoring.',
                bullets: [
                    'CV Pipeline: OpenCV CLAHE preprocessing (0.0859 CER), recursive valley line splitting, and flush-left prefix Q-probing (4/4 recovery).',
                    'Grounding & Testing: Sentence-BERT evidence localization, DeBERTa NLI verification, Pydantic v2 contracts, and 21/21 passing pytest checks.'
                ],
                actions: [
                    { label: 'Inspect EvalScribe', run: () => openProjectModal('evalscribe') },
                    { label: 'GitHub Repo', run: () => window.open('https://github.com/yogananda151/EvalScribe', '_blank', 'noopener,noreferrer') }
                ]
            })
        },
        {
            id: 'placement_hub',
            exact: ['placement', 'repoforplacements', 'roadmap'],
            keywords: ['placement', 'resource', 'hub', 'roadmap', '200'],
            respond: () => ({
                title: 'Complete Placement & Resource Hub 2026',
                text: 'A zero-backend single-page preparation portal built with vanilla HTML5, CSS3, and JavaScript.',
                bullets: [
                    'Features 200 clickable DSA problems, placement roadmaps, CS fundamentals, A-to-Z kit, and instant keyword search.'
                ],
                actions: [{ label: 'Preview Hub', run: () => openProjectModal('placement-hub') }]
            })
        },
        {
            id: 'grass_robot',
            exact: ['robot', 'arduino', 'pwm'],
            keywords: ['robot', 'grass', 'cutting', 'arduino', 'pwm', 'ultrasonic', 'chlorophyll', 'hardware'],
            respond: () => ({
                title: 'Adaptive Grass Cutting Robot (Hardware Prototype)',
                text: 'Embedded Arduino & C/C++ prototype combining chlorophyll fluorescence optical sensing with ultrasonic obstacle avoidance.',
                bullets: [
                    'Adjusts cutting blade PWM duty cycle dynamically based on detected grass density and halts safely near obstacles (< 25 cm).'
                ],
                actions: [{ label: 'Try PWM Simulator', run: () => openProjectModal('grass-robot') }]
            })
        },
        {
            id: 'about_bio',
            exact: ['who', 'bio', 'about', 'yogananda'],
            keywords: ['who', 'about', 'bio', 'background', 'objective', 'introduce', 'yourself', 'kadapa', 'andhra', 'location', 'from', 'live'],
            respond: () => ({
                title: 'About K. Yogananda Reddy',
                text: 'Computer Science and Artificial Intelligence engineering student from Kadapa, Andhra Pradesh, studying at Amrita Vishwa Vidyapeetham, Coimbatore.',
                bullets: [
                    'Focus Areas: Generative AI, Large Language Models, Retrieval-Augmented Generation (RAG), Multi-Agent Systems, and Full-Stack AI engineering.',
                    'Academic Standing: B.E. CS & AI (2024 – 2028) • CGPA 7.00/10 through Semester V.'
                ],
                actions: [
                    { label: 'Jump to About', run: () => document.getElementById('about').scrollIntoView({ behavior: 'smooth' }) },
                    { label: 'Open Resume PDF', run: () => window.open('Yoga_resume.pdf', '_blank', 'noopener,noreferrer') }
                ]
            })
        },
        {
            id: 'hire_strengths',
            exact: ['hire', 'strengths', 'internship', 'intern'],
            keywords: ['hire', 'why', 'strength', 'strengths', 'role', 'roles', 'intern', 'internship', 'job', 'opportunity', 'experience', 'fit', 'good'],
            respond: () => {
                const ratingStr = liveLeetCodeStats.contestRating
                    ? liveLeetCodeStats.contestRating.toLocaleString('en-US')
                    : '1,749';
                return {
                    title: 'Why Hire Yogananda for AI / SWE Roles?',
                    text: 'He bridges strong CS fundamentals with end-to-end shipped AI & full-stack engineering:',
                    bullets: [
                        'Applied GenAI & Multi-Agent Depth: Built Knowledge Graph + Qdrant RAG systems (200 chemistry MCQs) and TrOCR + NLI pipelines (EvalScribe).',
                        'Full-Stack Execution: Delivered a 3-portal React + TypeScript + FastAPI + 19-table MySQL platform with OpenCV facial biometrics.',
                        `Algorithmic Rigor: Solved ${liveLeetCodeStats.totalSolved} DSA problems on LeetCode with a ${ratingStr} Contest Rating and maintains a 7.00 CGPA (Sem V).`
                    ],
                    actions: [
                        { label: 'Open Resume PDF', run: () => window.open('Yoga_resume.pdf', '_blank', 'noopener,noreferrer') },
                        { label: 'Contact / Hire', run: () => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }) }
                    ]
                };
            }
        },
        {
            id: 'education',
            exact: ['cgpa', 'gpa', 'education', 'amrita', 'narayana'],
            keywords: ['education', 'cgpa', 'gpa', 'college', 'university', 'amrita', 'coimbatore', 'narayana', 'degree', 'semester', 'percentage', '83.8', '7.00', '2028', 'study'],
            respond: () => ({
                title: 'Education & Academic Record',
                text: 'Pursuing B.E. in Computer Science and Artificial Intelligence (2024 – 2028):',
                bullets: [
                    'Amrita Vishwa Vidyapeetham, Coimbatore — CGPA: 7.00/10 (through Semester V).',
                    'Narayana Junior College (2022 – 2024) — Board of Intermediate Education, A.P • 83.8%.'
                ],
                actions: [{ label: 'View Timeline', run: () => document.getElementById('education').scrollIntoView({ behavior: 'smooth' }) }]
            })
        },
        {
            id: 'skills',
            exact: ['skill', 'skills', 'stack', 'tech'],
            keywords: ['skill', 'skills', 'stack', 'tech', 'technologies', 'language', 'languages', 'framework', 'frameworks', 'database', 'databases', 'tool', 'tools', 'know', 'python', 'typescript', 'java', 'sql', 'react', 'node', 'fastapi', 'flask', 'pytorch', 'scikit', 'numpy', 'pandas', 'matplotlib', 'llm', 'llms', 'mysql', 'mongodb'],
            respond: (tokens) => {
                const matchedTech = tokens.map(t => SPECIFIC_TECH[t]).filter(Boolean);
                const lead = matchedTech.length
                    ? `Yes! He actively uses ${matchedTech.join('; ')}.`
                    : 'Full-stack AI & software engineering toolkit across 5 core categories:';
                return {
                    title: 'Technical Skills & Stack',
                    text: lead,
                    bullets: [
                        'Languages: Python, TypeScript, Java, SQL (+ JavaScript, MATLAB)',
                        'Web: React, Node.js, FastAPI, Flask, REST APIs, HTML, CSS',
                        'AI / ML: PyTorch, Scikit-learn, NumPy, Pandas, Matplotlib, LLMs, OpenCV, NetworkX, RDKit',
                        'Databases & Tools: MySQL, MongoDB, Qdrant, Git, GitHub'
                    ],
                    actions: [{ label: 'Click Skills to Filter Projects', run: () => document.getElementById('skills').scrollIntoView({ behavior: 'smooth' }) }]
                };
            }
        },
        {
            id: 'coding',
            exact: ['leetcode', 'dsa', 'github', 'neetcode'],
            keywords: ['leetcode', 'dsa', 'rating', 'contest', 'neetcode', 'coding', 'competitive', 'problems', 'solved', 'github', 'repo', 'repos', 'repositories'],
            respond: () => {
                const ratingStr = liveLeetCodeStats.contestRating
                    ? liveLeetCodeStats.contestRating.toLocaleString('en-US')
                    : '1,749';
                const latestSub = Array.isArray(liveLeetCodeStats.recentSubmissions) && liveLeetCodeStats.recentSubmissions.length
                    ? ` • Latest AC: ${liveLeetCodeStats.recentSubmissions[0].title}`
                    : '';
                const latestRepos = (liveGitHubStats.repos || []).slice(0, 4).map(r => r.name).join(', ') ||
                    'Yoga_Portfolio, EvalScribe, Multi-agent-system, SEVM_OnlineVotingSystem';
                return {
                    title: 'Coding Profiles & Problem Solving',
                    text: `Active competitive programmer and open-source builder (@${liveLeetCodeStats.username}):`,
                    bullets: [
                        `LeetCode: ${liveLeetCodeStats.totalSolved} DSA Problems Solved (Easy ${liveLeetCodeStats.easySolved} / Med ${liveLeetCodeStats.mediumSolved} / Hard ${liveLeetCodeStats.hardSolved}) • Contest Rating: ${ratingStr}${latestSub}`,
                        `GitHub: ${liveGitHubStats.publicRepos} Public Repositories (${liveGitHubStats.totalStars} Stars, ${liveGitHubStats.followers} Followers) including ${latestRepos}.`
                    ],
                    actions: [
                        { label: 'View Coding Section', run: () => document.getElementById('coding').scrollIntoView({ behavior: 'smooth' }) },
                        { label: 'LeetCode Profile', run: () => window.open('https://leetcode.com/u/yogananda151/', '_blank', 'noopener,noreferrer') },
                        { label: 'GitHub Profile', run: () => window.open('https://github.com/yogananda151', '_blank', 'noopener,noreferrer') }
                    ]
                };
            }
        },
        {
            id: 'contact_resume',
            exact: ['contact', 'email', 'phone', 'linkedin', 'resume', 'cv'],
            keywords: ['contact', 'email', 'mail', 'gmail', 'phone', 'number', 'mobile', 'call', 'linkedin', 'resume', 'cv', 'pdf', 'download', 'reach', 'message'],
            respond: () => ({
                title: 'Contact & Resume Links',
                text: 'You can reach K. Yogananda Reddy directly via:',
                bullets: [
                    'Email: yogananda1585@gmail.com',
                    'Phone: +91 93473 30306 (Kadapa, Andhra Pradesh, India)',
                    'LinkedIn: Yogananda-Reddy • GitHub & LeetCode: @yogananda151'
                ],
                actions: [
                    { label: 'Open Resume PDF', run: () => window.open('Yoga_resume.pdf', '_blank', 'noopener,noreferrer') },
                    { label: 'Copy Email', run: () => copyText('yogananda1585@gmail.com') },
                    { label: 'Contact Form', run: () => document.getElementById('contact').scrollIntoView({ behavior: 'smooth' }) }
                ]
            })
        }
    ];

    function appendBotResponse(res) {
        const bubble = document.createElement('div');
        bubble.className = 'copilot-msg bot';

        if (res.title) {
            const strong = document.createElement('strong');
            strong.className = 'copilot-msg-title';
            strong.textContent = res.title;
            bubble.appendChild(strong);
        }

        const p = document.createElement('p');
        p.textContent = res.text;
        bubble.appendChild(p);

        if (Array.isArray(res.bullets) && res.bullets.length) {
            const ul = document.createElement('ul');
            ul.className = 'copilot-msg-list';
            res.bullets.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                ul.appendChild(li);
            });
            bubble.appendChild(ul);
        }

        if (Array.isArray(res.actions) && res.actions.length) {
            const actWrap = document.createElement('div');
            actWrap.className = 'copilot-msg-actions';
            res.actions.forEach(a => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'copilot-action-link';
                btn.textContent = a.label;
                btn.addEventListener('click', () => {
                    if (window.innerWidth <= 768) panel.classList.add('hidden');
                    a.run();
                });
                actWrap.appendChild(btn);
            });
            bubble.appendChild(actWrap);
        }

        messagesEl.appendChild(bubble);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function appendUserMessage(text) {
        const bubble = document.createElement('div');
        bubble.className = 'copilot-msg user';
        const p = document.createElement('p');
        p.textContent = text;
        bubble.appendChild(p);
        messagesEl.appendChild(bubble);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function scoreEntry(entry, qLower, tokens) {
        let score = 0;
        for (const tok of tokens) {
            if (entry.exact.includes(tok)) score += 5;
            for (const kw of entry.keywords) {
                if (tok === kw) {
                    score += 3;
                } else if (tok.length >= 4 && kw.length >= 4) {
                    if (kw.startsWith(tok) || tok.startsWith(kw)) score += 2;
                    else if (levenshtein(tok, kw) <= 1) score += 2;
                }
            }
        }
        for (const kw of entry.keywords) {
            if (kw.includes(' ') && qLower.includes(kw)) score += 5;
        }
        return score;
    }

    function answerQuery(query) {
        const clean = query.trim();
        if (!clean) return;
        appendUserMessage(clean);

        const qLower = clean.toLowerCase();
        const tokens = tokenize(clean);

        // Catch raw greetings even after stopword filtering
        if (/^(hi|hello|hey|namaste)\b/i.test(qLower) && tokens.length <= 1) {
            appendBotResponse(KB[0].respond(tokens));
            return;
        }

        let best = null;
        let bestScore = 0;
        KB.forEach(entry => {
            const sc = scoreEntry(entry, qLower, tokens);
            if (sc > bestScore) {
                bestScore = sc;
                best = entry;
            }
        });

        if (best && bestScore > 0) {
            appendBotResponse(best.respond(tokens));
        } else {
            appendBotResponse({
                title: 'Here’s How I Can Help',
                text: `I didn’t find a specific match for "${clean}". Pick a topic below or ask about a technology, project, CGPA, or contact link:`,
                actions: [
                    { label: 'All Projects', run: () => answerQuery('What projects did he build?') },
                    { label: 'Tech Stack', run: () => answerQuery('What are his skills?') },
                    { label: 'Why Hire Him?', run: () => answerQuery('Why hire Yogananda?') },
                    { label: 'Open Resume PDF', run: () => window.open('Yoga_resume.pdf', '_blank', 'noopener,noreferrer') }
                ]
            });
        }
    }

    openCopilot = function() {
        panel.classList.remove('hidden');
        if (!messagesEl.childElementCount) {
            appendBotResponse({
                title: 'Portfolio AI Copilot Ready',
                text: 'Ask anything about K. Yogananda Reddy’s projects, AI/ML architecture, tech stack, 7.00 CGPA, or coding profiles!'
            });
        }
        setTimeout(() => input.focus(), 20);
    };

    fab.addEventListener('click', () => {
        if (panel.classList.contains('hidden')) openCopilot();
        else panel.classList.add('hidden');
    });

    if (closeBtn) closeBtn.addEventListener('click', () => panel.classList.add('hidden'));

    panel.querySelectorAll('.copilot-chip').forEach(chip => {
        chip.addEventListener('click', () => answerQuery(chip.getAttribute('data-query')));
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = input.value;
        input.value = '';
        answerQuery(q);
    });
}

// ==========================================
// 17. GLOBAL KEYBOARD SHORTCUTS
// ==========================================
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const palette = document.getElementById('cmd-palette');
        if (palette && palette.classList.contains('hidden')) openCommandPalette();
        else closeCommandPalette();
        return;
    }

    if (e.key === 'Escape') {
        const palette = document.getElementById('cmd-palette');
        const term = document.getElementById('terminal-modal');
        const modal = document.getElementById('project-modal');
        const copilot = document.getElementById('copilot-panel');
        if (palette && !palette.classList.contains('hidden')) closeCommandPalette();
        else if (term && !term.classList.contains('hidden')) closeTerminal();
        else if (modal && !modal.classList.contains('hidden')) closeProjectModal(true);
        else if (copilot && !copilot.classList.contains('hidden')) copilot.classList.add('hidden');
    }
});

// ==========================================
// 18. CSS SPIN KEYFRAME & TYPING EFFECT
// ==========================================
const spinStyle = document.createElement('style');
spinStyle.textContent = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
document.head.appendChild(spinStyle);

(function() {
    const phrases = [
        'Generative AI Enthusiast',
        'LLM & RAG Developer',
        'Multi-Agent System Builder',
        'Python & TypeScript Developer',
        'CS & AI Engineering Student'
    ];
    const heroRole = document.querySelector('.hero-role');
    if (!heroRole || REDUCED_MOTION) return;

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function type() {
        const currentPhrase = phrases[phraseIndex];
        heroRole.textContent = isDeleting
            ? currentPhrase.substring(0, --charIndex)
            : currentPhrase.substring(0, ++charIndex);

        if (!isDeleting && charIndex === currentPhrase.length) {
            isDeleting = true;
            setTimeout(type, 2000);
            return;
        }
        if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
        }
        setTimeout(type, isDeleting ? 60 : 100);
    }
    setTimeout(type, 1500);
})();

// ==========================================
// 19. SMOOTH RAF CURSOR GLOW EFFECT
// ==========================================
(function() {
    if (REDUCED_MOTION || window.innerWidth <= 768) return;

    const cursor = document.createElement('div');
    cursor.style.cssText = 'position:fixed;width:20px;height:20px;background:radial-gradient(circle,rgba(139,92,246,0.35),transparent);border-radius:50%;pointer-events:none;z-index:50;transform:translate(-50%,-50%);';
    document.body.appendChild(cursor);

    const trail = document.createElement('div');
    trail.style.cssText = 'position:fixed;width:40px;height:40px;border:1px solid rgba(139,92,246,0.18);border-radius:50%;pointer-events:none;z-index:49;transform:translate(-50%,-50%);';
    document.body.appendChild(trail);

    let mouseX = -100, mouseY = -100;
    let trailX = -100, trailY = -100;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
    }, { passive: true });

    function follow() {
        trailX += (mouseX - trailX) * 0.18;
        trailY += (mouseY - trailY) * 0.18;
        trail.style.left = trailX + 'px';
        trail.style.top = trailY + 'px';
        requestAnimationFrame(follow);
    }
    requestAnimationFrame(follow);
})();

// ==========================================
// 20. INITIALIZE ALL ON DOM READY
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
    let savedTheme = 'purple';
    try { savedTheme = localStorage.getItem('ynr_theme') || 'purple'; } catch (e) {}
    applyTheme(savedTheme, true);
    initThemeMenu();

    const mobileThemeBtn = document.getElementById('mobile-theme-btn');
    if (mobileThemeBtn) mobileThemeBtn.addEventListener('click', () => { cycleTheme(); closeMobileMenu(); });

    initObservers();
    initProjectsUI();
    initCommandPalette();
    initTerminal();
    initCopilot();
    animateCounters();
    refreshLeetCodeStats();
    refreshGitHubStats();
    handleProjectDeepLink();
    window.addEventListener('hashchange', handleProjectDeepLink);
});
