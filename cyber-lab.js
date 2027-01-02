(() => {
    "use strict";

    const canvas = document.getElementById("scene");
    if (!canvas) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // Scroll reveal animations
    const revealElements = document.querySelectorAll(".reveal");

    if ("IntersectionObserver" in window && !reducedMotion) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach((element) => observer.observe(element));
    } else {
        revealElements.forEach((element) =>
            element.classList.add("visible")
        );
    }

    // Mouse-following glow
    window.addEventListener("pointermove", (event) => {
        document.documentElement.style.setProperty(
            "--mouse-x", event.clientX + "px"
        );
        document.documentElement.style.setProperty(
            "--mouse-y", event.clientY + "px"
        );
    }, { passive: true });

    if (!window.THREE) return;

    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030304, 0.029);

    const camera = new THREE.PerspectiveCamera(
        52,
        window.innerWidth / window.innerHeight,
        0.1,
        200
    );

    camera.position.set(0, 0, window.innerWidth <= 768 ? 26 : 18);

    // Rotating wireframe globe
    const globeGroup = new THREE.Group();
    globeGroup.position.set(6.8, 0.2, -2);
    scene.add(globeGroup);

    const globe = new THREE.Mesh(
        new THREE.SphereGeometry(4.8, 32, 24),
        new THREE.MeshBasicMaterial({
            color: 0x8f1018,
            wireframe: true,
            transparent: true,
            opacity: 0.22
        })
    );

    globeGroup.add(globe);

    // Floating red particles
    const particleCount = window.innerWidth < 700 ? 1800 : 5200;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 56;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 34;
        positions[i * 3 + 2] = 18 - Math.random() * 105;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
    );

    const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({
            color: 0xff303b,
            size: 0.075,
            transparent: true,
            opacity: 0.6
        })
    );

    scene.add(particles);

    const clock = new THREE.Clock();
    let animationId;

    function animate() {
        animationId = requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();

        globeGroup.rotation.y = elapsed * 0.085;
        globeGroup.rotation.x = Math.sin(elapsed * 0.3) * 0.08;
        globeGroup.position.y =
            0.2 + Math.sin(elapsed * 0.55) * 0.22;

        particles.rotation.y = elapsed * 0.012;

        renderer.render(scene, camera);
    }

    function resize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );
    }

    window.addEventListener("resize", resize);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            cancelAnimationFrame(animationId);
        } else {
            animate();
        }
    });

    animate();
})();
