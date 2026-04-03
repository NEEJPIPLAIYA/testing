// ======================================================
// 0. IMPORTS (MUST BE AT THE VERY TOP)
// ======================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ======================================================
// 1. PRELOADER & SCROLL ANIMATIONS
// ======================================================
document.addEventListener('DOMContentLoaded', function() {
    // We add a small fallback delay just to be safe
    setTimeout(function() {
        const preloader = document.getElementById('preloader');
        if (preloader) {
            preloader.classList.add('hide-preloader');
        }
    }, 500); 
});

// Safety: Force remove preloader after 3 seconds if code crashes elsewhere
window.onload = function() {
    setTimeout(() => {
        const preloader = document.getElementById('preloader');
        if(preloader && !preloader.classList.contains('hide-preloader')) {
            preloader.classList.add('hide-preloader');
        }
    }, 3000);
};

// B. Initialize Scroll Animation (Intersection Observer)
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('show-el');
        }
    });
});

const hiddenElements = document.querySelectorAll('.hidden-el');
hiddenElements.forEach((el) => observer.observe(el));


// Dynamic Sticky Header
window.addEventListener('scroll', () => {
    const header = document.getElementById('header');
    if (window.scrollY > 50) {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.1)';
    } else {
        header.style.background = 'transparent';
        header.style.boxShadow = 'none';
    }
});

// ======================================================
// 2. THREE.JS: 3D SOLAR PANEL (Desktop Only)
// ======================================================
// ======================================================
// 3D HERO: PREMIUM FLOATING SOLAR PANEL
// ======================================================
const container = document.getElementById('three-container');

try {
    if (window.innerWidth > 768 && container) {
        // --- SCENE SETUP ---
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
        camera.position.set(0, 0, 5);

        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.shadowMap.enabled = true;
        container.appendChild(renderer.domElement);

        // --- LIGHTING ---
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        scene.add(ambientLight);

        // Main "Sun" Light
        const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
        sunLight.position.set(5, 5, 5);
        sunLight.castShadow = true;
        scene.add(sunLight);

        // Blue Rim Light for Tech Feel
        const rimLight = new THREE.PointLight(0x0077ff, 4, 10);
        rimLight.position.set(-3, 2, -2);
        scene.add(rimLight);

        // --- TEXTURE GENERATOR (Brand Logo) ---
        function createBrandTexture() {
            const canvas = document.createElement('canvas');
            canvas.width = 512; canvas.height = 128;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Text styling
            ctx.font = 'bold 60px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            // Chidanand (Orange)
            ctx.fillStyle = '#f07e00';
            ctx.fillText('CHIDANAND', canvas.width / 2, 40);
            
            // Solar (White)
            ctx.font = 'bold 45px Arial';
            ctx.fillStyle = '#ffffff';
            ctx.fillText('SOLAR', canvas.width / 2, 95);

            const texture = new THREE.CanvasTexture(canvas);
            return texture;
        }

        // --- THE PANEL GROUP ---
        const panelGroup = new THREE.Group();

        // 1. Metal Frame (Polished Aluminum)
        const frameGeo = new THREE.BoxGeometry(3.2, 2.2, 0.1);
        const frameMat = new THREE.MeshStandardMaterial({ 
            color: 0x888888, 
            metalness: 0.9, 
            roughness: 0.1 
        });
        const frame = new THREE.Mesh(frameGeo, frameMat);
        panelGroup.add(frame);

        // 2. Solar Cells (Deep Blue Glass)
        const cellsGeo = new THREE.PlaneGeometry(3.0, 2.0);
        const cellsMat = new THREE.MeshPhysicalMaterial({ 
            color: 0x000510,
            metalness: 0.8,
            roughness: 0.2,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1
        });
        const cells = new THREE.Mesh(cellsGeo, cellsMat);
        cells.position.z = 0.051;
        panelGroup.add(cells);

        // 3. The Grid Lines (Thin White Lines)
        const gridGeo = new THREE.PlaneGeometry(3.0, 2.0, 8, 5);
        const gridMat = new THREE.MeshBasicMaterial({ 
            color: 0x44aaff, 
            wireframe: true, 
            transparent: true, 
            opacity: 0.3 
        });
        const grid = new THREE.Mesh(gridGeo, gridMat);
        grid.position.z = 0.052;
        panelGroup.add(grid);

        // 4. Logo Overlay
        const logoTex = createBrandTexture();
        const logoGeo = new THREE.PlaneGeometry(2, 0.5);
        const logoMat = new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, opacity: 0.8 });
        const logo = new THREE.Mesh(logoGeo, logoMat);
        logo.position.set(0, 0, 0.055);
        panelGroup.add(logo);

        scene.add(panelGroup);

        // --- ENERGY PARTICLES ---
        const particlesCount = 450;
        const pGeometry = new THREE.BufferGeometry();
        const pPos = new Float32Array(particlesCount * 3);

        for (let i = 0; i < particlesCount * 3; i++) {
            pPos[i] = (Math.random() - 0.5) * 10;
        }

        pGeometry.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMaterial = new THREE.PointsMaterial({ 
            color: 0xf07e00, 
            size: 0.04, 
            transparent: true, 
            opacity: 0.6 
        });
        const particles = new THREE.Points(pGeometry, pMaterial);
        scene.add(particles);

        // --- ANIMATION & INTERACTION ---
        let mouseX = 0;
        let mouseY = 0;

        window.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            // Floating movement
            panelGroup.position.y = Math.sin(t * 0.5) * 0.15;
            
            // Smooth mouse rotation
            const targetRotX = mouseY * 0.4;
            const targetRotY = mouseX * 0.6;
            panelGroup.rotation.x += (targetRotX - panelGroup.rotation.x) * 0.05;
            panelGroup.rotation.y += (targetRotY - panelGroup.rotation.y) * 0.05;

            // Particle drift
            particles.rotation.y = t * 0.05;

            renderer.render(scene, camera);
        }

        animate();

        // --- RESIZE ---
        window.addEventListener('resize', () => {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        });
    }
} catch (e) {
    console.error("Three.js Panel Error:", e);
}

// ======================================================
// 3. SOLAR CALCULATOR LOGIC (EXACT EXCEL DATA)
// ======================================================

// 1. DATA MAPPING (Bill Range -> Result)
const solarData = [
    { max: 2000, size: 2.18, cost: 104640, subsidy: 63240, net: 41400, saveYr: 25114, payback: 1.6 },
    { max: 2500, size: 2.73, cost: 130800, subsidy: 73050, net: 57750, saveYr: 31392, payback: 1.8 },
    { max: 3000, size: 3.27, cost: 150420, subsidy: 78000, net: 72420, saveYr: 37670, payback: 1.9 },
    { max: 3500, size: 3.82, cost: 175490, subsidy: 78000, net: 97490, saveYr: 43949, payback: 2.2 },
    { max: 4000, size: 4.36, cost: 200560, subsidy: 78000, net: 122560, saveYr: 50227, payback: 2.4 },
    { max: 4500, size: 4.91, cost: 215820, subsidy: 78000, net: 137820, saveYr: 56506, payback: 2.4 },
    { max: 5000, size: 5.45, cost: 239800, subsidy: 78000, net: 161800, saveYr: 62784, payback: 2.6 },
    { max: 6000, size: 6.00, cost: 263780, subsidy: 78000, net: 185780, saveYr: 69062, payback: 2.7 },
    { max: 8000, size: 8.18, cost: 335175, subsidy: 78000, net: 257175, saveYr: 94176, payback: 2.7 },
    { max: 10000, size: 9.81, cost: 392400, subsidy: 78000, net: 314400, saveYr: 113011, payback: 2.8 }
];

let currentTab = 'res'; // res, com, ind

// --- OPEN / CLOSE MODAL ---
// Exposed to window so HTML onClick works with Modules
window.openCalcModal = function() {
    const modal = document.getElementById('calcModal');
    if(modal) {
        modal.style.display = 'flex';
        // Initialize with Residential Tab
        switchTab('res', document.querySelector('.tab.active') || document.querySelector('.tab'));
        calculateROI(); 
    }
}

window.closeCalcModal = function() {
    const modal = document.getElementById('calcModal');
    if(modal) modal.style.display = 'none';
}

window.closeCalcOnBg = function(e) {
    if (e.target.id === 'calcModal') window.closeCalcModal();
}

// --- TAB SWITCHING LOGIC ---
window.switchTab = function(type, btnElement) {
    currentTab = type;

    // 1. Update Tabs UI
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    if(btnElement) btnElement.classList.add('active');

    // 2. Toggle Views
    const resView = document.getElementById('view-residential');
    const bizView = document.getElementById('view-business');

    if (type === 'res') {
        resView.style.display = 'grid';
        bizView.style.display = 'none';
        document.getElementById('header-subtext').innerText = "Calculate savings for your home";
    } else {
        resView.style.display = 'none';
        bizView.style.display = 'grid';
        
        // 3. Dynamic Content for Commercial vs Industrial
        updateBusinessContent(type);
    }
}

function updateBusinessContent(type) {
    const title = document.getElementById('comm-title-display');
    const icon = document.getElementById('comm-icon-display');
    const list = document.getElementById('comm-benefits-list');
    const subtext = document.getElementById('header-subtext');

    if (type === 'com') {
        title.innerText = "Commercial Solar";
        icon.className = "fa-solid fa-building-user";
        subtext.innerText = "Maximize profits with Solar for Business";
        
        list.innerHTML = `
            <li><i class="fa-solid fa-check"></i> Accelerated Depreciation Benefit</li>
            <li><i class="fa-solid fa-check"></i> ROI in 3-4 Years</li>
            <li><i class="fa-solid fa-check"></i> Green Building Certification</li>
            <li><i class="fa-solid fa-check"></i> Reduce Fixed Operational Costs</li>
        `;
    } else {
        title.innerText = "Industrial Solar";
        icon.className = "fa-solid fa-industry";
        subtext.innerText = "Heavy-duty solutions for Factories";

        list.innerHTML = `
            <li><i class="fa-solid fa-check"></i> Stable Power & Peak Load Management</li>
            <li><i class="fa-solid fa-check"></i> High Efficiency Panel Technology</li>
            <li><i class="fa-solid fa-check"></i> Custom High-Rise Structures</li>
            <li><i class="fa-solid fa-check"></i> 27+ Year Performance Warranty</li>
        `;
    }
}

// --- RESIDENTIAL CALCULATION ---
window.calculateROI = function() {
    const slider = document.getElementById('billSlider');
    const bill = parseInt(slider.value);
    
    // Update Display Text
    document.getElementById('displayBill').innerText = bill;

    // Find Logic (Exact Match from Excel Data)
    let data = solarData.find(d => bill <= d.max);
    
    // If bill exceeds 10000, use the last dataset
    if (!data) data = solarData[solarData.length - 1];

    // Populate Results
    document.getElementById('resSize').innerText = data.size;
    document.getElementById('resCost').innerText = data.cost.toLocaleString('en-IN');
    document.getElementById('resSubsidy').innerText = data.subsidy.toLocaleString('en-IN');
    document.getElementById('resNet').innerText = data.net.toLocaleString('en-IN');
    document.getElementById('resPayback').innerText = data.payback;
    document.getElementById('resSavings').innerText = data.saveYr.toLocaleString('en-IN');
}

// --- WHATSAPP GENERATORS ---

// 1. Residential Message
window.sendWhatsAppQuote = function() {
    let bill = document.getElementById('displayBill').innerText;
    let size = document.getElementById('resSize').innerText;
    let cost = document.getElementById('resNet').innerText;
    let subsidy = document.getElementById('resSubsidy').innerText;
    let payback = document.getElementById('resPayback').innerText;
    
    let msg = `*Hello Chidanand Solar!* ☀️\n`;
    msg += `I checked the estimator on your website.\n\n`;
    msg += `🏠 *Project:* Residential\n`;
    msg += `⚡ *Bill:* ₹${bill}\n`;
    msg += `🔋 *System:* ${size} kW\n`;
    msg += `💰 *Est. Net Cost:* ₹${cost}\n`;
    msg += `✅ *Subsidy:* ₹${subsidy}\n`;
    msg += `⏱️ *Payback:* ${payback} Years\n\n`;
    msg += `I am interested. Please contact me.`;

    openWhatsApp(msg);
}

// 2. Business (Commercial/Industrial) Message
window.sendBusinessWhatsApp = function() {
    let name = document.getElementById('comm_name').value;
    let phone = document.getElementById('comm_phone').value;
    let bill = document.getElementById('comm_bill').value;
    let propType = document.getElementById('comm_type').value;
    let city = document.getElementById('comm_city').value;

    if(!name || !phone || !bill || !propType || !city) {
        alert("Please fill in all fields to get a proper quote.");
        return;
    }

    // Identify Context
    let category = currentTab === 'com' ? "Commercial Office" : "Industrial Factory";

    let msg = `*Hello Chidanand Solar!* ☀️\n`;
    msg += `I need a quote for a *${category}* project.\n\n`;
    msg += `🏢 *Companyy:* ${name}\n`;
    msg += `📍 *Property Type:* ${propType}\n`;
    msg += `📞 *Phone:* ${phone}\n`;
    msg += `⚡ *Avg Bill:* ₹${bill}\n`;
    msg += `⚡ *City:* ₹${city}\n\n`;
    msg += `Please arrange a technical consultation.`;

    openWhatsApp(msg);
}

function openWhatsApp(msg) {
    let phone = "917359789477"; 
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '');
    window.closeCalcModal();
}

// --- AUTO-PLAY REELS ON SCROLL ---
const observeReels = () => {
    const reelVideos = document.querySelectorAll('.reel-card video');

    const options = {
        root: null, // use the viewport
        threshold: 0.6 // 60% of the video must be visible to play
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.play().catch(error => {
                    // Autoplay might be blocked by browser settings if not muted
                    console.log("Autoplay prevented, waiting for user interaction.");
                });
            } else {
                entry.target.pause();
            }
        });
    }, options);

    reelVideos.forEach(video => {
        observer.observe(video);
        
        // Ensure videos are muted for autoplay to work in all browsers
        video.muted = true; 
        // Optional: Loop the reels
        video.loop = true; 
    });
};

// Initialize after DOM loads
document.addEventListener('DOMContentLoaded', observeReels);

/// ======================================================
// ENHANCED LIGHTBOX FUNCTION (MASONRY COMPATIBLE)
// ======================================================
document.addEventListener('DOMContentLoaded', () => {
    const lightbox = document.getElementById('custom-lightbox');
    const mainImg = document.getElementById('lb-main-img');
    const counter = document.getElementById('lb-counter');
    const closeBtn = document.querySelector('.lb-close');
    const nextBtn = document.querySelector('.lb-next');
    const prevBtn = document.querySelector('.lb-prev');
    const lbCaption = document.getElementById('lb-caption');
    
    // 1. Target the cards (containers) to bypass the overlay blocking
    const galleryCards = document.querySelectorAll('.post-card');
    const galleryImages = Array.from(document.querySelectorAll('.post-card img'));
    let currentIndex = 0;

    // 2. Open Lightbox - Attaching listener to the card
    galleryCards.forEach((card, index) => {
        card.addEventListener('click', () => {
            currentIndex = index;
            updateLightbox();
            lightbox.style.display = 'flex';
            document.body.style.overflow = 'hidden'; // Stop background scroll
        });
    });

    // 3. Update Function
    const updateLightbox = () => {
        const selectedImg = galleryImages[currentIndex];
        if (selectedImg) {
            mainImg.src = selectedImg.src;
            counter.innerText = `${currentIndex + 1} / ${galleryImages.length}`;
            if (lbCaption) lbCaption.innerText = selectedImg.alt || "Solar Installation";
        }
    };

    // 4. Navigation Logic
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevents clicking "through" the button
            currentIndex = (currentIndex + 1) % galleryImages.length;
            updateLightbox();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentIndex = (currentIndex - 1 + galleryImages.length) % galleryImages.length;
            updateLightbox();
        });
    }

    // 5. Close Events
    const closeLightbox = () => {
        lightbox.style.display = 'none';
        document.body.style.overflow = 'auto';
    };

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    
    // Close on clicking the dark background
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // 6. Keyboard Support
    document.addEventListener('keydown', (e) => {
        if (lightbox.style.display === 'flex') {
            if (e.key === "ArrowRight") nextBtn.click();
            if (e.key === "ArrowLeft") prevBtn.click();
            if (e.key === "Escape") closeLightbox();
        }
    });
});
// ======================================================
// 4. MODALS (Images)
// ======================================================
const imgModal = document.getElementById('imgModal');

// Function to open the project image
window.openImgModal = function(src, caption) {
    if(imgModal) {
        imgModal.style.display = 'flex';
        const imgDisplay = document.getElementById('modalImageDisplay');
        const capDisplay = document.getElementById('imgCaption');
        
        if(imgDisplay) imgDisplay.src = src;
        if(capDisplay) capDisplay.innerText = caption;
    }
}

// Close modals on outside click
window.onclick = (e) => {
    const calcModal = document.getElementById('calcModal');
    if(calcModal && e.target == calcModal) window.closeCalcModal();
    if(imgModal && e.target == imgModal) imgModal.style.display = 'none';
}

// ======================================================
// 5. NAVIGATION & UI
// ======================================================
// Navbar Toggle
const hamburger = document.querySelector('.hamburger');
if(hamburger) {
    hamburger.addEventListener('click', () => {
        document.querySelector('.navbar').classList.toggle('active');
    });
}

document.querySelectorAll('.navbar a').forEach(l => {
    l.addEventListener('click', () => document.querySelector('.navbar').classList.remove('active'));
});

// Counter Animation for Stats
const counters = document.querySelectorAll('.counter');
let counted = false;
window.addEventListener('scroll', () => {
    const section = document.getElementById('why-us');
    if(section && window.scrollY + window.innerHeight > section.offsetTop && !counted) {
        counters.forEach(c => {
            const target = +c.getAttribute('data-target');
            let count = 0;
            const updateCount = () => {
                count += target / 100;
                if(count < target) {
                    c.innerText = Math.ceil(count);
                    setTimeout(updateCount, 30);
                } else {
                    c.innerText = target;
                }
            };
            updateCount();
        });
        counted = true;
    }
});

// ======================================================
// 6. PARTNERS / BRANDS SLIDER (Non-Stop, No Drag)
// ======================================================
if (document.querySelector('.partnerSwiper')) {
    var swiper = new Swiper(".partnerSwiper", {
        slidesPerView: 2,
        spaceBetween: 30,
        loop: true,               
        speed: 2500,              
        allowTouchMove: false,    
        autoplay: {
            delay: 0,            
            disableOnInteraction: false, 
            pauseOnMouseEnter: false,    
        },
        breakpoints: {
            480: { slidesPerView: 3, spaceBetween: 30 },
            768: { slidesPerView: 4, spaceBetween: 40 },
            1024: { slidesPerView: 6, spaceBetween: 50 },
        },
    });
}

// ======================================================
// 7. FAQ ACCORDION LOGIC
// ======================================================
const allDetails = document.querySelectorAll('.faq-card');

allDetails.forEach((targetDetail) => {
    targetDetail.addEventListener('click', () => {
        allDetails.forEach((detail) => {
            if (detail !== targetDetail) {
                detail.removeAttribute('open');
            }
        });
    });
});

// ======================================================
// 8. CONTACT FORM LOGIC (Google Sheets)
// ======================================================
const contactForm = document.getElementById('contactForm');
const formBtn = document.getElementById('formBtn');
const formStatus = document.getElementById('formStatus');

// PASTE YOUR GOOGLE SCRIPT URL HERE INSIDE THE QUOTES
const scriptURL = 'https://script.google.com/macros/s/AKfycbx7LYQe9I1sqLw0BZ1M15PM1yv9Y-PO6ZF9r5B9t5-n-HXPPJVqPLg3cuHQMliHDgr-/exec'; 

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault(); 

        // 1. UI Loading State
        const originalBtnText = formBtn.innerText;
        formBtn.innerText = "Sending...";
        formBtn.disabled = true;
        formBtn.style.opacity = "0.7";

        // 2. Prepare Data
        const formData = new FormData(contactForm);

        // 3. Send to Google Sheets
        fetch(scriptURL, { method: 'POST', body: formData })
        .then(response => {
            // Success
            formStatus.style.display = "block";
            formStatus.style.color = "#2ecc71"; // Green
            formStatus.innerText = "Thank you! We have received your message and will call you shortly.";
            contactForm.reset(); 
        })
        .catch(error => {
            // Error
            console.error('Error!', error.message);
            formStatus.style.display = "block";
            formStatus.style.color = "red";
            formStatus.innerText = "Something went wrong. Please call us directly.";
        })
        .finally(() => {
            // Reset Button
            formBtn.innerText = originalBtnText;
            formBtn.disabled = false;
            formBtn.style.opacity = "1";
            
            // Hide success message after 5 seconds
            setTimeout(() => {
                formStatus.style.display = "none";
            }, 6000);
        });
    });
}