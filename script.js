/* ============================================
   K YOGANANDA REDDY - PORTFOLIO JAVASCRIPT
   3D Animations, Vanta, Three.js, Interactions
   ============================================ */

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ==========================================
// 1. VANTA.JS NEURAL NETWORK BACKGROUND
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
    if (!REDUCED_MOTION && window.VANTA && typeof THREE !== 'undefined') {
        try {
            VANTA.NET({
                el: '#vanta-bg',
                THREE: THREE,
                mouseControls: true,
                touchControls: true,
                gyroControls: false,
                minHeight: 200.00,
                minWidth: 200.00,
                scale: 1.00,
                scaleMobile: 1.00,
                color: 0x4d7fff,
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
});

// ==========================================
// 2. FLOATING PARTICLES CANVAS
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
        constructor() {
            this.reset();
        }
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

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });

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
// 3. THREE.JS - HERO NEURAL ORB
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
    const wireframe = new THREE.WireframeGeometry(geometry);
    const lineMat = new THREE.LineBasicMaterial({
        color: 0x8b5cf6,
        transparent: true,
        opacity: 0.6
    });
    const mesh = new THREE.LineSegments(wireframe, lineMat);
    scene.add(mesh);

    const innerGeo = new THREE.SphereGeometry(0.9, 32, 32);
    const innerMat = new THREE.MeshPhongMaterial({
        color: 0x1a0a3a,
        emissive: 0x3b1a7a,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.7
    });
    const innerSphere = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerSphere);

    const orbitParticles = [];
    const orbitGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const orbitColors = [0xb855f7, 0x60a5fa, 0x22d3ee, 0xec4899];

    for (let i = 0; i < 8; i++) {
        const mat = new THREE.MeshBasicMaterial({
            color: orbitColors[i % orbitColors.length]
        });
        const particle = new THREE.Mesh(orbitGeo, mat);
        const angle = (i / 8) * Math.PI * 2;
        const radius = 1.6;
        particle.userData = { angle, radius, speed: 0.3 + Math.random() * 0.4, yOffset: (Math.random() - 0.5) * 0.8 };
        orbitParticles.push(particle);
        scene.add(particle);
    }

    scene.add(new THREE.AmbientLight(0x4040ff, 0.5));
    const pointLight = new THREE.PointLight(0x8b5cf6, 2, 10);
    pointLight.position.set(2, 2, 2);
    scene.add(pointLight);
    const pointLight2 = new THREE.PointLight(0x60a5fa, 1.5, 10);
    pointLight2.position.set(-2, -1, 1);
    scene.add(pointLight2);

    let t = 0;
    function animate() {
        if (!REDUCED_MOTION) {
            requestAnimationFrame(animate);
        }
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
// 4. THREE.JS - CONTACT 3D TORUS KNOT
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
    camera.position.z = 5;
    camera.position.y = 0.5;

    const torusGeo = new THREE.TorusKnotGeometry(1, 0.35, 100, 16);
    const torusMat = new THREE.MeshPhongMaterial({
        color: 0x1a0a3a,
        emissive: 0x6b21a8,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.85,
        shininess: 100
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    scene.add(torus);

    const wireGeo = new THREE.TorusKnotGeometry(1, 0.35, 60, 8);
    const wireMat = new THREE.LineBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.3 });
    const wireKnot = new THREE.LineSegments(new THREE.WireframeGeometry(wireGeo), wireMat);
    scene.add(wireKnot);

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const pLight = new THREE.PointLight(0x8b5cf6, 3, 20);
    pLight.position.set(3, 3, 3);
    scene.add(pLight);
    const pLight2 = new THREE.PointLight(0xec4899, 2, 20);
    pLight2.position.set(-3, -2, 2);
    scene.add(pLight2);

    let t = 0;
    function animate() {
        if (!REDUCED_MOTION) {
            requestAnimationFrame(animate);
        }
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
// 5. NAVIGATION
// ==========================================
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    updateActiveNav();
}, { passive: true });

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
    link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        const spans = hamburger.querySelectorAll('span');
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
});

function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 110;
        if (window.scrollY >= sectionTop) {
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

// ==========================================
// 6. INTERSECTION OBSERVER REVEALS & SKILL BARS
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
        '.contact-form-col',
        '.connect-info',
        '.tech-pills-section'
    ];

    const revealEls = [];
    revealSelectors.forEach(sel => {
        document.querySelectorAll(sel).forEach((el, i) => {
            el.classList.add('reveal');
            el.style.transitionDelay = `${Math.min(i * 0.08, 0.32)}s`;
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
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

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
// 7. COUNTER ANIMATION
// ==========================================
function formatCounterValue(val, format) {
    return format === 'comma' ? val.toLocaleString('en-US') : String(val);
}

function animateCounters() {
    const counters = document.querySelectorAll('[data-target]');
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'), 10);
        const suffix = counter.getAttribute('data-suffix') || '';
        const format = counter.getAttribute('data-format') || '';

        if (REDUCED_MOTION) {
            counter.textContent = formatCounterValue(target, format) + suffix;
            return;
        }

        const duration = 1400;
        const step = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                counter.textContent = formatCounterValue(target, format) + suffix;
                clearInterval(timer);
            } else {
                counter.textContent = formatCounterValue(Math.floor(current), format);
            }
        }, 16);
    });
}

// ==========================================
// 8. PROJECT FILTER & ARCHITECTURE MODAL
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

function initProjectsUI() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.project-card[data-category]');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter');
            filterButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            cards.forEach(card => {
                const cat = card.getAttribute('data-category');
                const show = filter === 'all' || cat === 'resume';
                card.classList.toggle('is-hidden', !show);
                if (show) {
                    card.classList.add('visible');
                }
            });
        });
    });

    const modal = document.getElementById('project-modal');
    const backdrop = document.getElementById('modal-backdrop');
    const closeBtn = document.getElementById('modal-close');
    const modalCategory = document.getElementById('modal-category');
    const modalTitle = document.getElementById('modal-title');
    const modalSummary = document.getElementById('modal-summary');
    const modalArch = document.getElementById('modal-architecture');
    const modalHighlights = document.getElementById('modal-highlights');
    const modalTags = document.getElementById('modal-tags');
    const modalRepoBtn = document.getElementById('modal-repo-btn');

    function closeModal() {
        if (!modal) return;
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    function openModal(key) {
        const data = PROJECT_DETAILS[key];
        if (!data || !modal) return;

        modalCategory.textContent = data.category;
        modalTitle.textContent = data.title;
        modalSummary.textContent = data.summary;

        modalArch.innerHTML = data.architecture.map(item => `
            <div class="arch-step">
                <span class="arch-step-num">${item.step}</span>
                <span class="arch-step-title">${item.title}</span>
                <p class="arch-step-desc">${item.desc}</p>
            </div>
        `).join('');

        modalHighlights.innerHTML = data.highlights.map(h => `<li>${h}</li>`).join('');
        modalTags.innerHTML = data.tags.map(t => `<span class="tag">${t}</span>`).join('');

        if (data.repo) {
            modalRepoBtn.href = data.repo;
            modalRepoBtn.classList.remove('hidden');
        } else {
            modalRepoBtn.classList.add('hidden');
        }

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
    }

    document.querySelectorAll('.project-details-btn').forEach(btn => {
        btn.addEventListener('click', () => openModal(btn.getAttribute('data-project')));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });
}

// ==========================================
// 9. TILT EFFECT ON PROJECT CARDS
// ==========================================
if (!REDUCED_MOTION) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -6;
            const rotateY = ((x - centerX) / centerX) * 6;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

// ==========================================
// 10. CONTACT FORM & CLIPBOARD ACTIONS
// ==========================================
function buildContactPayload() {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const subjectInput = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();
    const mailSubject = subjectInput || `Portfolio Contact from ${name || 'Visitor'}`;
    const mailBody = `Name: ${name || '-'}\nEmail: ${email || '-'}\n\n${message}`;
    return { mailSubject, mailBody };
}

function showFormFeedback(htmlText) {
    const successMsg = document.getElementById('form-success');
    const textEl = document.getElementById('form-success-text');
    if (textEl) textEl.innerHTML = htmlText;
    if (successMsg) {
        successMsg.classList.remove('hidden');
        setTimeout(() => successMsg.classList.add('hidden'), 6000);
    }
}

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = document.getElementById('submit-btn');
        const { mailSubject, mailBody } = buildContactPayload();
        const mailtoUrl = `mailto:yogananda1585@gmail.com?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;

        btn.disabled = true;
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;animation:spin 1s linear infinite"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg> <span>Opening Mail...</span>';

        window.location.href = mailtoUrl;

        setTimeout(() => {
            btn.disabled = false;
            btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> <span>Send Message</span>';
            showFormFeedback('Prepared email to <strong>yogananda1585@gmail.com</strong>. If no mail app opened, use Copy Message or Copy Email.');
            contactForm.reset();
        }, 500);
    });
}

const copyMsgBtn = document.getElementById('copy-msg-btn');
if (copyMsgBtn) {
    copyMsgBtn.addEventListener('click', () => {
        const { mailSubject, mailBody } = buildContactPayload();
        const formatted = `To: yogananda1585@gmail.com\nSubject: ${mailSubject}\n\n${mailBody}`;
        if (navigator.clipboard) {
            navigator.clipboard.writeText(formatted).then(() => {
                copyMsgBtn.textContent = 'Copied!';
                showFormFeedback('Copied formatted message to clipboard for <strong>yogananda1585@gmail.com</strong>.');
                setTimeout(() => { copyMsgBtn.textContent = 'Copy Message'; }, 2000);
            });
        }
    });
}

const copyEmailBtn = document.getElementById('copy-email-btn');
if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText('yogananda1585@gmail.com').then(() => {
                copyEmailBtn.textContent = 'Copied!';
                setTimeout(() => { copyEmailBtn.textContent = 'Copy Email'; }, 2000);
            });
        }
    });
}

// ==========================================
// 11. LIVE GITHUB REPO COUNT (WITH FALLBACK)
// ==========================================
function refreshGitHubStats() {
    const repoCountEl = document.getElementById('github-repo-count');
    if (!repoCountEl || typeof fetch === 'undefined') return;

    fetch('https://api.github.com/users/yogananda151')
        .then(res => res.ok ? res.json() : null)
        .then(data => {
            if (data && typeof data.public_repos === 'number' && data.public_repos > 0) {
                repoCountEl.textContent = String(data.public_repos);
            }
        })
        .catch(() => {
            // Keep static 15+ fallback silently
        });
}

// ==========================================
// 12. CSS SPIN KEYFRAME
// ==========================================
const spinStyle = document.createElement('style');
spinStyle.textContent = `
@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
`;
document.head.appendChild(spinStyle);

// ==========================================
// 13. SMOOTH TYPING EFFECT ON HERO
// ==========================================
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

        if (isDeleting) {
            heroRole.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            heroRole.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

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
// 14. SMOOTH RAF CURSOR GLOW EFFECT
// ==========================================
(function() {
    if (REDUCED_MOTION || window.innerWidth <= 768) return;

    const cursor = document.createElement('div');
    cursor.style.cssText = `
        position: fixed;
        width: 20px;
        height: 20px;
        background: radial-gradient(circle, rgba(139, 92, 246, 0.4), transparent);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        display: block;
    `;
    document.body.appendChild(cursor);

    const trail = document.createElement('div');
    trail.style.cssText = `
        position: fixed;
        width: 40px;
        height: 40px;
        border: 1px solid rgba(139, 92, 246, 0.22);
        border-radius: 50%;
        pointer-events: none;
        z-index: 9998;
        transform: translate(-50%, -50%);
        display: block;
    `;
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
// 15. INITIALIZE ALL ON DOM READY
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
    initObservers();
    initProjectsUI();
    animateCounters();
    refreshGitHubStats();
});
