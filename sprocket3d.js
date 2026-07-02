import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Inicializar la escena cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById('sprocket-3d-container');
    if (!container) return;

    // Asegurar que el contenedor tenga tamaño
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.minHeight = '400px';

    const scene = new THREE.Scene();

    // Cámara
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(12, 18, 18);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Controles Orbitales
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2.0;
    controls.enablePan = false;
    controls.minDistance = 10;
    controls.maxDistance = 40;

    // Luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.top = 10;
    dirLight.shadow.camera.bottom = -10;
    dirLight.shadow.camera.left = -10;
    dirLight.shadow.camera.right = 10;
    dirLight.shadow.bias = -0.001;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xe4e4ff, 0.5);
    fillLight.position.set(-10, 5, -10);
    scene.add(fillLight);

    // Textura Jaspeada (Procedural)
    function createSpeckledTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Color base claro (Luna)
        ctx.fillStyle = '#fdfdfd';
        ctx.fillRect(0, 0, 512, 512);

        // Puntos claros/grises
        for (let i = 0; i < 15000; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const radius = Math.random() * 1.5;
            const shade = Math.floor(Math.random() * 30) + 200; 
            ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.8)`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Puntos más oscuros
        for (let i = 0; i < 800; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const radius = Math.random() * 1.8;
            const shade = Math.floor(Math.random() * 50) + 120;
            ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.5)`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(2, 2);
        return texture;
    }

    const speckledMap = createSpeckledTexture();

    // Materiales
    const shellMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.8,
        metalness: 0.1,
        clearcoat: 0.2,
        clearcoatRoughness: 0.6,
        map: speckledMap
    });

    const darkMaterial = new THREE.MeshStandardMaterial({
        color: 0x222222,
        roughness: 0.9,
        metalness: 0.3
    });

    // Grupo de la Impresora
    const printerGroup = new THREE.Group();

    // Proporciones HP Sprocket Select: aprox 88 x 130.4 x 17.5 mm -> Escala 10:1 (8.8, 13.04, 1.75)
    // Tapa Superior
    const lidGeo = new RoundedBoxGeometry(8.8, 0.8, 13.04, 6, 0.3);
    const lid = new THREE.Mesh(lidGeo, shellMaterial);
    lid.position.y = 0.45;
    lid.castShadow = true;
    lid.receiveShadow = true;
    printerGroup.add(lid);

    // Base Inferior
    const baseGeo = new RoundedBoxGeometry(8.8, 0.8, 13.04, 6, 0.3);
    const base = new THREE.Mesh(baseGeo, shellMaterial);
    base.position.y = -0.45;
    base.castShadow = true;
    base.receiveShadow = true;
    printerGroup.add(base);

    // Hendidura Central (La separación negra característica)
    const slitGeo = new RoundedBoxGeometry(8.6, 0.2, 12.8, 2, 0.1);
    const slit = new THREE.Mesh(slitGeo, darkMaterial);
    slit.position.y = 0;
    printerGroup.add(slit);

    // Ranura de Salida de Foto Frontal
    const outputGeo = new THREE.BoxGeometry(6.5, 0.15, 0.5);
    const output = new THREE.Mesh(outputGeo, darkMaterial);
    output.position.set(0, 0, 6.4);
    printerGroup.add(output);

    // Detalles: Botón de Encendido Lateral
    const buttonGeo = new THREE.BoxGeometry(0.2, 0.4, 1.5);
    const button = new THREE.Mesh(buttonGeo, darkMaterial);
    button.position.set(4.35, 0, 2);
    printerGroup.add(button);

    // Textura de Logo HP
    function createLogoTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');
        
        ctx.clearRect(0, 0, 256, 256);
        
        ctx.beginPath();
        ctx.arc(128, 128, 70, 0, Math.PI * 2);
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#aaaaaa';
        ctx.stroke();

        ctx.fillStyle = '#aaaaaa';
        ctx.font = 'italic bold 70px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('hp', 128, 135);
        
        return new THREE.CanvasTexture(canvas);
    }

    const logoMap = createLogoTexture();
    const logoGeo = new THREE.PlaneGeometry(3.5, 3.5);
    const logoMat = new THREE.MeshBasicMaterial({
        map: logoMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.7
    });
    const logo = new THREE.Mesh(logoGeo, logoMat);
    logo.rotation.x = -Math.PI / 2;
    logo.position.set(0, 0.86, 0); // Ligeramente arriba de la tapa
    printerGroup.add(logo);

    // Rotar para mejor ángulo inicial
    printerGroup.rotation.y = Math.PI / 6;
    scene.add(printerGroup);

    // Sombra de piso
    const planeGeo = new THREE.PlaneGeometry(50, 50);
    const planeMat = new THREE.ShadowMaterial({ opacity: 0.15 });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -3;
    plane.receiveShadow = true;
    scene.add(plane);

    // Bucle de Animación
    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        
        // Efecto de flotación suave
        const time = clock.getElapsedTime();
        printerGroup.position.y = Math.sin(time * 2.5) * 0.3;
        
        renderer.render(scene, camera);
    }
    animate();

    // Responsive: Ajustar al cambiar el tamaño de ventana
    window.addEventListener('resize', () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
});
