/**
 * Abdullah - Creative Developer Portfolio
 * Main JavaScript File (Enhanced with Gyroscope & Advanced Effects)
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Custom Cursor ---
    const cursor = document.querySelector('.cursor');
    const follower = document.querySelector('.cursor-follower');

    // Check if device has mouse
    const isTouch = window.matchMedia("(pointer: coarse)").matches;

    if (!isTouch) {
        document.addEventListener('mousemove', (e) => {
            gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.1 });
            gsap.to(follower, { x: e.clientX, y: e.clientY, duration: 0.3 });
        });

        const hoverables = document.querySelectorAll('a, button, .project-card, input, textarea');
        hoverables.forEach(el => {
            el.addEventListener('mouseenter', () => document.body.classList.add('hovered'));
            el.addEventListener('mouseleave', () => document.body.classList.remove('hovered'));
        });
    }

    // --- 2. Loader Animation ---
    const loader = document.querySelector('.loader');
    setTimeout(() => {
        gsap.to(loader, {
            opacity: 0,
            duration: 1,
            onComplete: () => {
                loader.style.display = 'none';
                // Unlock Scroll
                document.body.classList.remove('no-scroll');
            }
        });

        // Init Content Animations
        initHeroAnimations();
    }, 2000);

    // --- 3. Dynamic Content Rendering ---
    renderSkills();
    renderProjects();
    initProjectFiltering();
    initScrollAnimations();

    // --- 4. Three.js Background (The 3D World) ---
    initThreeJS();

    // --- 5. New Features: Magnetic Buttons, Scramble Text & Theme Toggle ---
    initMagneticButtons();
    initTextScramble();
    initThemeToggle();

    // --- 6. Navigation Smooth Scroll ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
});

/* =========================================
   Advanced UI Effects
   ========================================= */

// Theme Toggle
function initThemeToggle() {
    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    const body = document.body;
    const icon = toggleBtn.querySelector('i');

    // 1. Check saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    }

    // 2. Toggle Event
    toggleBtn.addEventListener('click', () => {
        body.classList.toggle('light-theme');

        if (body.classList.contains('light-theme')) {
            localStorage.setItem('theme', 'light');
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            localStorage.setItem('theme', 'dark');
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    });
}

// Magnetic Buttons
function initMagneticButtons() {
    if (window.matchMedia("(pointer: coarse)").matches) return; // Disable on touch

    const magnets = document.querySelectorAll('.btn, .social-btn, .theme-btn');
    magnets.forEach(magnet => {
        magnet.addEventListener('mousemove', (e) => {
            const bound = magnet.getBoundingClientRect();
            const x = e.clientX - bound.left - bound.width / 2;
            const y = e.clientY - bound.top - bound.height / 2;

            gsap.to(magnet, {
                x: x * 0.3,
                y: y * 0.3,
                duration: 0.3,
                ease: 'power2.out'
            });
        });

        magnet.addEventListener('mouseleave', () => {
            gsap.to(magnet, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
        });
    });
}

// Text Scramble Effect
function initTextScramble() {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
    const targets = document.querySelectorAll('.nav-links a, .hero-title span, h3');

    targets.forEach(target => {
        // Only specific elements to avoid breaking everything
        if (!target.innerText.trim()) return;

        target.dataset.value = target.innerText;

        target.addEventListener('mouseover', event => {
            let iteration = 0;
            const originalText = event.target.dataset.value;
            if (!originalText || originalText.length < 2) return;

            let interval = setInterval(() => {
                event.target.innerText = event.target.innerText
                    .split("")
                    .map((letter, index) => {
                        if (index < iteration) {
                            return event.target.dataset.value[index];
                        }
                        return letters[Math.floor(Math.random() * 26)];
                    })
                    .join("");

                if (iteration >= event.target.dataset.value.length) {
                    clearInterval(interval);
                    event.target.innerText = event.target.dataset.value; // Ensure clean end
                }

                iteration += 1 / 3;
            }, 30);
        });
    });
}


/* =========================================
   Three.js Implementation (Updated with Gyro)
   ========================================= */
function initThreeJS() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    const scene = new THREE.Scene();

    // Config
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    // Adjust camera for mobile
    camera.position.z = window.innerWidth < 768 ? 40 : 30;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Objects Group
    const group = new THREE.Group();
    scene.add(group);

    // 1. Main Floating Shape (Icosahedron)
    const geometry = new THREE.IcosahedronGeometry(10, 1);
    const material = new THREE.MeshBasicMaterial({
        color: 0x6c5ce7,
        wireframe: true,
        transparent: true,
        opacity: 0.3
    });
    const mainShape = new THREE.Mesh(geometry, material);
    group.add(mainShape);

    // 2. Surrounding Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = window.innerWidth < 768 ? 400 : 700; // Less particles on mobile
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 100; // Spread logic
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.2,
        color: 0xa29bfe,
        transparent: true,
        opacity: 0.8,
    });
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Input Interaction (Mouse & Gyro)
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    // Mouse
    document.addEventListener('mousemove', (event) => {
        mouseX = event.clientX / window.innerWidth - 0.5;
        mouseY = event.clientY / window.innerHeight - 0.5;
    });

    // Gyroscope (DeviceOrientation)
    window.addEventListener("deviceorientation", (event) => {
        // Gyro data: beta (-180 to 180), gamma (-90 to 90)
        // Normalize somewhat to match mouse interaction range (-0.5 to 0.5)
        if (event.gamma !== null && event.beta !== null) {
            mouseX = event.gamma / 90; // Left-Right tilt
            mouseY = event.beta / 90;  // Front-Back tilt
        }
    });

    // Animation Loop
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const elapsedTime = clock.getElapsedTime();

        // Rotate Main Shape constantly
        mainShape.rotation.y += 0.005;
        mainShape.rotation.x += 0.002;

        // Interactive Rotation (Smoothing)
        targetX = mouseX * 0.5;
        targetY = mouseY * 0.5;

        group.rotation.y += 0.05 * (targetX - group.rotation.y);
        group.rotation.x += 0.05 * (targetY - group.rotation.x);

        // Animate Particles (Organic flow)
        particlesMesh.rotation.y = -elapsedTime * 0.05;
        particlesMesh.rotation.x += 0.05 * (mouseY * 0.2 - particlesMesh.rotation.x); // Slight tilt with device

        renderer.render(scene, camera);
    }
    animate();

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);

        // Adjust Camera depth on resize
        camera.position.z = window.innerWidth < 768 ? 40 : 30;
    });
}

function renderSkills() {
    const skillsGrid = document.getElementById('skills-grid');
    if (!skillsGrid) return;

    // Skills Data (Example)
    const skillsData = [
        { name: 'HTML5', icon: 'fab fa-html5' },
        { name: 'CSS3', icon: 'fab fa-css3-alt' },
        { name: 'JavaScript', icon: 'fab fa-js' },
        { name: 'Three.js', icon: 'fas fa-cube' },
        { name: 'React', icon: 'fab fa-react' },
        { name: 'Vue.js', icon: 'fab fa-vuejs' },
        { name: 'Node.js', icon: 'fab fa-node' },
        { name: 'Git', icon: 'fab fa-git-alt' },
        { name: 'Sass', icon: 'fab fa-sass' },
        { name: 'Figma', icon: 'fab fa-figma' }
    ];

    skillsGrid.innerHTML = '';
    skillsData.forEach(skill => {
        const div = document.createElement('div');
        div.className = 'skill-card';
        div.innerHTML = `
            <div class="skill-content">
                <i class="${skill.icon} skill-icon"></i>
                <h3>${skill.name}</h3>
            </div>
        `;
        skillsGrid.appendChild(div);
    });

    // Init Tilt for Skills
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll(".skill-card"), {
            max: 15, speed: 400, scale: 1.05, glare: true, "max-glare": 0.3,
        });
    }
}

// Projects Logic (Similar to previous, kept clean)
const projectsData = [
    {
        title: 'منصة تعليمية',
        category: 'web',
        tags: ['Vue.js', 'Firebase'],
        image: 'assets/img/project1.jpg',
        desc: 'منصة تعليمية متكاملة للطلاب والمعلمين.',
        link: '#'
    },
    {
        title: 'تطبيق توصيل',
        category: 'app',
        tags: ['Flutter', 'Google Maps'],
        image: 'assets/img/project2.jpg',
        desc: 'تطبيق لتوصيل الطلبات مع تتبع مباشر.',
        link: '#'
    },
    {
        title: 'لوحة قيادة 3D',
        category: 'design',
        tags: ['Three.js', 'WebGL'],
        image: 'assets/img/project3.jpg',
        desc: 'لوحة تحكم تفاعلية ثلاثية الأبعاد.',
        link: '#'
    },
    {
        title: 'متجر إلكتروني',
        category: 'web',
        tags: ['React', 'Stripe'],
        image: 'assets/img/project4.jpg',
        desc: 'متجر متكامل بخصائص دفع آمنة.',
        link: '#'
    }
];

function renderProjects(filter = 'all') {
    const projectsGrid = document.getElementById('projects-grid');
    if (!projectsGrid) return;

    projectsGrid.innerHTML = '';
    const filtered = filter === 'all' ? projectsData : projectsData.filter(p => p.category === filter);

    filtered.forEach(project => {
        const div = document.createElement('div');
        div.className = 'project-card';
        // Using a gradient placeholder if image fails or is empty
        div.innerHTML = `
            <div class="project-img-wrapper">
                <img src="${project.image}" alt="${project.title}" class="project-img" onerror="this.style.display='none';this.parentElement.style.background='linear-gradient(45deg, #1e1e2f, #2d3436)'">
            </div>
            <div class="project-info">
                <div class="project-tags">
                    ${project.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
                <h3>${project.title}</h3>
                <p>${project.desc}</p>
                <a href="${project.link}" class="project-link"><i class="fas fa-arrow-right"></i></a>
            </div>
        `;
        projectsGrid.appendChild(div);
    });

    // Animate New Elements
    gsap.fromTo('.project-card',
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out", clearProps: "all" }
    );

    // Initialize Tilt
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll(".project-card"), {
            max: 10, speed: 400, glare: true, "max-glare": 0.2,
        });
    }
}

function initProjectFiltering() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderProjects(btn.dataset.filter);
        });
    });
}

function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Numbers Counter
    const stats = document.querySelectorAll('.stat-number');
    stats.forEach(stat => {
        const target = +stat.getAttribute('data-target');
        ScrollTrigger.create({
            trigger: stat,
            start: "top 85%",
            onEnter: () => {
                gsap.to(stat, {
                    innerText: target,
                    duration: 2,
                    snap: { innerText: 1 },
                    ease: "power1.inOut"
                });
            }
        });
    });

    // Section Titles Reveal
    gsap.utils.toArray('.section-title').forEach(title => {
        gsap.from(title, {
            scrollTrigger: {
                trigger: title,
                start: "top 80%",
            },
            y: 30, opacity: 0, duration: 1, ease: "power3.out"
        });
    });
}

function initHeroAnimations() {
    gsap.from('.hero-content > *', {
        x: -50, opacity: 0, duration: 1, stagger: 0.2, ease: "power3.out"
    });
}
