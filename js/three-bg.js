document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.querySelector('#webgl-canvas');
    if (!canvas) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050508);
    scene.fog = new THREE.FogExp2(0x050508, 0.012);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 42);

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);

    function createGlowTexture() {
        const glowCanvas = document.createElement('canvas');
        glowCanvas.width = 64; glowCanvas.height = 64;
        const ctx = glowCanvas.getContext('2d');
        const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');     
        gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.5)');   
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');   
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');           
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(glowCanvas);
    }
    const neonTexture = createGlowTexture();

    const infinityGroup = new THREE.Group();
    scene.add(infinityGroup);

    const loopGeo = new THREE.TorusKnotGeometry(16, 3.8, 800, 64, 2, 3);
    const vertexCount = loopGeo.attributes.position.count;
    
    const colorsArray = new Float32Array(vertexCount * 3);
    loopGeo.setAttribute('color', new THREE.BufferAttribute(colorsArray, 3));

    const pointsMat = new THREE.PointsMaterial({ 
        size: 0.35, 
        map: neonTexture,
        vertexColors: true, 
        transparent: true, 
        opacity: 0.65, 
        blending: THREE.AdditiveBlending, 
        depthWrite: false, 
    });
    const pointsMesh = new THREE.Points(loopGeo, pointsMat);
    infinityGroup.add(pointsMesh);

    const particleGeo = new THREE.BufferGeometry();
    const particleCount = 1200; 
    const pPos = new Float32Array(particleCount * 3);
    const pBasePos = new Float32Array(particleCount * 3); 
    const pVelocity = new Float32Array(particleCount * 3); 

    for (let i = 0; i < particleCount * 3; i += 3) {
        const x = (Math.random() - 0.5) * 160; 
        const y = (Math.random() - 0.5) * 120;
        const z = (Math.random() - 0.5) * 60 - 25;

        pPos[i] = x; pPos[i+1] = y; pPos[i+2] = z;
        pBasePos[i] = x; pBasePos[i+1] = y; pBasePos[i+2] = z;
        pVelocity[i] = 0; pVelocity[i+1] = 0; pVelocity[i+2] = 0;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    
    const particleMat = new THREE.PointsMaterial({
        color: 0xffffff, 
        map: neonTexture,
        size: 0.9, 
        transparent: true,
        opacity: 0.5, 
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const backgroundParticles = new THREE.Points(particleGeo, particleMat);
    scene.add(backgroundParticles);

    let scrollY = window.scrollY;
    let targetRotationX = 0;
    let targetPositionY = 0;
    let mouse = new THREE.Vector2(0, 0);
    let targetMouse = new THREE.Vector2(0, 0);

    window.addEventListener('scroll', () => {
        scrollY = window.scrollY;
        targetRotationX = scrollY * 0.0015;
        targetPositionY = -(scrollY * 0.012); 
    });

    function triggerExplosion(mouseX, mouseY) {
        const mouse3DX = mouseX * 50;
        const mouse3DY = mouseY * 40;

        for (let i = 0; i < particleCount * 3; i += 3) {
            const dx = pPos[i] - mouse3DX;
            const dy = pPos[i+1] - mouse3DY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 50) {
                const force = (50 - distance) / 50;
                pVelocity[i] += (dx / distance) * force * 25;
                pVelocity[i+1] += (dy / distance) * force * 25;
                pVelocity[i+2] += (Math.random() - 0.5) * force * 25; 
            }
        }
    }

    window.addEventListener('mousemove', (event) => {
        targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    });

    window.addEventListener('mousedown', () => {
        triggerExplosion(targetMouse.x, targetMouse.y);
    });

    window.addEventListener('touchmove', (event) => {
        if(event.touches.length > 0) {
            targetMouse.x = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
            targetMouse.y = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
        }
    }, { passive: true }); 

    window.addEventListener('touchstart', (event) => {
        if(event.touches.length > 0) {
            targetMouse.x = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
            targetMouse.y = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
            triggerExplosion(targetMouse.x, targetMouse.y);
        }
    }, { passive: true });

    function updateLayout() {
        const width = window.innerWidth;
        
        if (width < 600) {
            infinityGroup.scale.set(0.45, 0.45, 0.45);
            infinityGroup.position.set(0, -3, -5); 
            pointsMat.size = 0.15; 
            particleMat.size = 0.5; 
        } else if (width < 900) {
            infinityGroup.scale.set(0.7, 0.7, 0.7);
            infinityGroup.position.set(0, -1, -5);
            pointsMat.size = 0.25; 
            particleMat.size = 0.7;
        } else {
            infinityGroup.scale.set(1, 1, 1);
            infinityGroup.position.set(0, 0, -5);
            pointsMat.size = 0.35; 
            particleMat.size = 0.9;
        }
    }
    
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        updateLayout();
    });
    updateLayout(); 

    const clock = new THREE.Clock();
    const tempColor = new THREE.Color(); 

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        mouse.x += (targetMouse.x - mouse.x) * 0.15; 
        mouse.y += (targetMouse.y - mouse.y) * 0.15;

        const colorAttribute = loopGeo.attributes.color;
        const scrollColorOffset = scrollY * 0.0005; 
        
        for ( let i = 0; i < vertexCount; i ++ ) {
            const hue = ((i / vertexCount) * 2.0 + scrollColorOffset + (time * 0.05)) % 1.0;
            tempColor.setHSL(hue, 1.0, 0.45); 
            colorAttribute.setXYZ(i, tempColor.r, tempColor.g, tempColor.b);
        }
        colorAttribute.needsUpdate = true; 

        particleMat.color.setHSL((scrollColorOffset + time * 0.1) % 1.0, 1.0, 0.6);

        const bgR = 0.02 + Math.max(0, mouse.x * 0.04);
        const bgG = 0.02 + Math.max(0, mouse.y * 0.04);
        const bgB = 0.05 + Math.max(0, -mouse.x * 0.04);
        scene.background.setRGB(bgR, bgG, bgB);
        scene.fog.color.setRGB(bgR, bgG, bgB);

        infinityGroup.rotation.y += 0.001;
        infinityGroup.rotation.z -= 0.0005;
        infinityGroup.rotation.x += (targetRotationX - infinityGroup.rotation.x) * 0.05;
        
        const targetBaseY = window.innerWidth < 600 ? -3 : (window.innerWidth < 900 ? -1 : 0);
        
        infinityGroup.position.y += ((targetBaseY + targetPositionY + Math.sin(time * 1.5) * 0.8) - infinityGroup.position.y) * 0.05;
        infinityGroup.position.x += ((mouse.x * 2) - infinityGroup.position.x) * 0.05;

        const mouse3DX = mouse.x * 40;
        const mouse3DY = mouse.y * 30;
        const particlePositions = backgroundParticles.geometry.attributes.position.array;

        for (let i = 0; i < particleCount * 3; i += 3) {
            pPos[i] += pVelocity[i];
            pPos[i+1] += pVelocity[i+1];
            pPos[i+2] += pVelocity[i+2];

            pVelocity[i] *= 0.85;
            pVelocity[i+1] *= 0.85;
            pVelocity[i+2] *= 0.85;

            pPos[i] += (pBasePos[i] - pPos[i]) * 0.03;
            pPos[i+1] += (pBasePos[i+1] - pPos[i+1]) * 0.03;
            pPos[i+2] += (pBasePos[i+2] - pPos[i+2]) * 0.03;

            const dx = mouse3DX - pPos[i];
            const dy = mouse3DY - pPos[i+1];
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 20) {
                const force = (20 - distance) / 20;
                pPos[i] -= (dx * force * 0.4);
                pPos[i+1] -= (dy * force * 0.4);
            }

            pPos[i+1] += Math.sin(time * 0.5 + pBasePos[i]) * 0.02;
            
            particlePositions[i] = pPos[i];
            particlePositions[i+1] = pPos[i+1];
            particlePositions[i+2] = pPos[i+2];
        }
        backgroundParticles.geometry.attributes.position.needsUpdate = true;

        camera.position.x += (mouse.x * 2.5 - camera.position.x) * 0.05;
        camera.position.y += (mouse.y * 2.5 - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }

    animate();
});