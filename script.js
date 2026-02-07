document.addEventListener('DOMContentLoaded', () => {
    const rose = document.getElementById('rose');
    const totalPetals = 45; // 35-50 range
    const goldenAngle = 137.50776405; // Precise Golden Angle

    // --- Lock Screen Logic ---
    const lockScreen = document.getElementById('lock-screen');
    const pinInput = document.getElementById('pin-input');
    const unlockBtn = document.getElementById('unlock-btn');
    const errorMsg = document.getElementById('error-msg');
    
    function unlock() {
        if (pinInput.value === '0314') {
            lockScreen.classList.add('hidden');
            
            // Trigger Bloom and UI Animations
            bloomRose();
            
            document.querySelector('.title').classList.add('animate');
            document.querySelector('.sub-title').classList.add('animate');
            document.querySelector('.message-card').classList.add('animate');
        } else {
            // Show error
            errorMsg.classList.add('visible');
            setTimeout(() => errorMsg.classList.remove('visible'), 1000);
            pinInput.value = '';
        }
    }
    
    unlockBtn.addEventListener('click', unlock);
    pinInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') unlock();
    });

    // 1. DYNAMIC PETAL CREATION (BUD STATE)
    // ==========================================
    function initBud() {
        for (let i = 0; i < totalPetals; i++) {
            const petal = document.createElement('div');
            petal.classList.add('petal');
            
            // Determine Layer
            let layer = 'inner';
            let progress = i / totalPetals;
            
            if (progress > 0.3) layer = 'middle';
            if (progress > 0.6) layer = 'outer';
            
            petal.classList.add(layer);

            // Compute Transform Values (Spherical / Spiral distribution)
            const theta = i * goldenAngle;
            const r = 10 + (progress * 60); 
            
            petal.style.zIndex = i;
            
            // Target Transforms for Bloom
            let targetRotateX = 80 - (progress * 60); 
            let randomTilt = (Math.random() - 0.5) * 15;
            let randomWobble = (Math.random() - 0.5) * 10;
            let translateZ = progress * 80; 
            let translateY = (1 - progress) * 30;

            // Custom properties for JS animation
            petal.dataset.theta = theta;
            petal.dataset.r = r;
            petal.dataset.tx = targetRotateX + randomTilt;
            petal.dataset.tz = translateZ;
            petal.dataset.ty = translateY;
            petal.dataset.rotZ = randomWobble;

            // INITIAL STATE (BUD)
            petal.style.transform = `
                rotateY(${theta}deg)
                translateZ(0px)
                translateY(0px)
                rotateX(85deg)
                scale(0.1)
            `;

            rose.appendChild(petal);
        }
    }

    // 2. BLOOM ANIMATION
    // ==========================================
    function bloomRose() {
        // Slight delay to ensure smooth transition start after unlock
        setTimeout(() => {
            const petals = document.querySelectorAll('.petal');
            petals.forEach((p, idx) => {
                const theta = parseFloat(p.dataset.theta);
                const tx = parseFloat(p.dataset.tx);
                const tz = parseFloat(p.dataset.tz);
                const ty = parseFloat(p.dataset.ty);
                const rotZ = parseFloat(p.dataset.rotZ);
                
                // Stagger animation
                p.style.transitionDelay = `${idx * 0.02}s`;
                
                // Apply "Open" Transform
                p.style.transform = `
                    rotateY(${theta}deg)
                    translateZ(${tz}px)
                    translateY(-${ty}px)
                    rotateX(${tx}deg)
                    rotateZ(${rotZ}deg)
                    scale(1)
                `;
            });
            
            // Start Breathing Animation after bloom finishes
            setTimeout(() => {
                rose.classList.add('breathing');
            }, 3000);
        }, 100);
    }

    // Initialize Bud immediately
    initBud();

    // 3. INTERACTION (Drag to Rotate)
    // ==========================================
    let isDragging = false;
    let startX, startY;
    let lastX, lastY;
    let currentRotY = 0;
    let currentRotX = -20; // Initial tilt
    let velX = 0;
    let velY = 0;
    let friction = 0.95;
    let autoRotateSpeed = 0.2;
    let isAutoRotating = true;

    // Mouse Events
    document.addEventListener('mousedown', (e) => {
        isDragging = true;
        isAutoRotating = false;
        startX = e.clientX;
        startY = e.clientY;
        lastX = startX;
        lastY = startY;
        rose.style.cursor = 'grabbing';
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - lastX;
        const deltaY = e.clientY - lastY;
        
        velX = deltaX * 0.5;
        velY = -deltaY * 0.5; // Invert Y
        
        currentRotY += velX;
        currentRotX += velY;
        
        // Clamp X rotation to avoid flipping
        currentRotX = Math.max(-60, Math.min(60, currentRotX));
        
        lastX = e.clientX;
        lastY = e.clientY;
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        rose.style.cursor = 'grab';
    });

    // Touch Events
    document.addEventListener('touchstart', (e) => {
        isDragging = true;
        isAutoRotating = false;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        lastX = startX;
        lastY = startY;
    }, { passive: false });

    document.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        // Prevent scroll
        e.preventDefault(); 
        
        const deltaX = e.touches[0].clientX - lastX;
        const deltaY = e.touches[0].clientY - lastY;
        
        velX = deltaX * 0.5;
        velY = -deltaY * 0.5;
        
        currentRotY += velX;
        currentRotX += velY;
        
        currentRotX = Math.max(-60, Math.min(60, currentRotX));
        
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
    }, { passive: false });

    document.addEventListener('touchend', () => {
        isDragging = false;
    });

    // Animation Loop (Inertia + Auto Rotation)
    function animate() {
        if (!isDragging) {
            // Apply Inertia
            if (Math.abs(velX) > 0.01 || Math.abs(velY) > 0.01) {
                currentRotY += velX;
                currentRotX += velY;
                velX *= friction;
                velY *= friction;
            } 
            // Resume Auto Rotation if inertia stopped
            else {
                isAutoRotating = true;
            }

            if (isAutoRotating) {
                currentRotY += autoRotateSpeed;
            }
        }
        
        rose.style.transform = `rotateX(${currentRotX}deg) rotateY(${currentRotY}deg)`;
        
        // Update variables for breathing animation
        rose.style.setProperty('--rx', `${currentRotX}deg`);
        rose.style.setProperty('--ry', `${currentRotY}deg`);

        requestAnimationFrame(animate);
    }

    animate();
});
