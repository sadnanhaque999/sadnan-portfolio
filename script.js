(() => {
    "use strict";

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;
    const body = document.body;
    const loader = document.getElementById("loader");
    const loaderNumber = document.getElementById("loaderNumber");
    const loaderProgress = document.getElementById("loaderProgress");
    const loaderStatus = document.getElementById("loaderStatus");
    const accessGranted = document.getElementById("accessGranted");
    const header = document.getElementById("siteHeader");
    const menuButton = document.getElementById("menuButton");
    const navigation = document.getElementById("navigation");
    const scrollTopButton = document.getElementById("scrollTopButton");
    const copyrightYear = document.getElementById("copyrightYear");

    if (copyrightYear) {
        copyrightYear.textContent = String(new Date().getFullYear());
    }

    const loaderMessages = [
        "Booting encrypted interface",
        "Verifying operator identity",
        "Mapping network environment",
        "Activating defence matrix",
        "Synchronising command centre",
    ];

    function runLoader() {
        let progress = 0;

        const interval = window.setInterval(
            () => {
                progress += reducedMotion ? 12 : Math.random() * 7 + 2;

                if (progress >= 100) {
                    progress = 100;
                    window.clearInterval(interval);
                }

                loaderNumber.textContent = Math.floor(progress);
                loaderProgress.style.width = progress + "%";

                const messageIndex = Math.min(
                    loaderMessages.length - 1,
                    Math.floor((progress / 100) * loaderMessages.length),
                );

                loaderStatus.textContent = loaderMessages[messageIndex];

                if (progress === 100) {
                    loaderStatus.textContent = "Defence matrix online";
                    accessGranted.classList.add("visible");

                    window.setTimeout(
                        () => {
                            loader.classList.add("finished");
                            body.classList.remove("locked");
                            initialiseReveals();
                        },
                        reducedMotion ? 250 : 1050,
                    );
                }
            },
            reducedMotion ? 24 : 95,
        );
    }

    function initialiseReveals() {
        const elements = document.querySelectorAll(".reveal");

        if (reducedMotion) {
            elements.forEach((element) => element.classList.add("visible"));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const siblings = Array.from(
                            entry.target.parentElement.querySelectorAll(
                                ":scope > .reveal",
                            ),
                        );
                        const index = Math.max(
                            0,
                            siblings.indexOf(entry.target),
                        );

                        window.setTimeout(
                            () => {
                                entry.target.classList.add("visible");
                            },
                            Math.min(index * 90, 360),
                        );

                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -8% 0px",
            },
        );

        elements.forEach((element) => observer.observe(element));
    }

    function toggleMenu(forceClose = false) {
        const willOpen = forceClose
            ? false
            : !navigation.classList.contains("open");
        navigation.classList.toggle("open", willOpen);
        menuButton.classList.toggle("open", willOpen);
        body.classList.toggle("menu-open", willOpen);
        menuButton.setAttribute("aria-expanded", String(willOpen));
        menuButton.setAttribute(
            "aria-label",
            willOpen ? "Close navigation" : "Open navigation",
        );
    }

    menuButton.addEventListener("click", () => toggleMenu());

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => toggleMenu(true));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") toggleMenu(true);
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 820) toggleMenu(true);
    });

    if (scrollTopButton) {
        scrollTopButton.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? "auto" : "smooth",
            });
        });
    }

    document.querySelectorAll(".progress-dot").forEach((dot) => {
        dot.addEventListener("click", () => {
            document.getElementById(dot.dataset.target).scrollIntoView({
                behavior: reducedMotion ? "auto" : "smooth",
            });
        });
    });

    const chapters = Array.from(document.querySelectorAll(".chapter"));
    const dots = Array.from(document.querySelectorAll(".progress-dot"));
    const navLinks = Array.from(navigation.querySelectorAll("a"));

    function updatePageState() {
        const scrollY = window.scrollY;
        const pageHeight = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight,
        );
        const scrollProgress = scrollY / pageHeight;

        header.classList.toggle("scrolled", scrollY > 40);
        if (scrollTopButton) {
            scrollTopButton.classList.toggle("visible", scrollY > 300);
            scrollTopButton.disabled = scrollY <= 300;
        }

        let activeIndex = 0;
        let smallestDistance = Infinity;

        chapters.forEach((chapter, index) => {
            const rect = chapter.getBoundingClientRect();
            const distance = Math.abs(
                rect.top + rect.height * 0.45 - window.innerHeight * 0.5,
            );

            if (distance < smallestDistance) {
                smallestDistance = distance;
                activeIndex = index;
            }
        });

        dots.forEach((dot, index) => {
            dot.classList.toggle("active", index === activeIndex);
        });

        navLinks.forEach((link) => {
            link.classList.toggle(
                "active",
                link.getAttribute("href") === "#" + chapters[activeIndex].id,
            );
        });

        updateScene(scrollProgress, activeIndex);
    }

    window.addEventListener("scroll", updatePageState, {
        passive: true,
    });

    window.addEventListener(
        "pointermove",
        (event) => {
            document.documentElement.style.setProperty(
                "--mouse-x",
                event.clientX + "px",
            );
            document.documentElement.style.setProperty(
                "--mouse-y",
                event.clientY + "px",
            );

            pointerTarget.x = (event.clientX / window.innerWidth - 0.5) * 2;
            pointerTarget.y = -(event.clientY / window.innerHeight - 0.5) * 2;
        },
        { passive: true },
    );

    let renderer;
    let scene;
    let camera;
    let world;
    let particles;
    let globe;
    let globeGroup;
    let energyRings;
    let saturn;
    let floatingBlocks;
    let finalShield;
    let city;
    let animationFrame;

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const cameraTarget = window.THREE
        ? new THREE.Vector3(0, 0, 18)
        : null;
    const cameraLookTarget = window.THREE
        ? new THREE.Vector3(0, 0, 0)
        : null;
    const clock = window.THREE ? new THREE.Clock() : null;

    function initialiseScene() {
        if (!window.THREE) return;

        const canvas = document.getElementById("scene");

        renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: window.devicePixelRatio < 2,
        });

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setClearColor(0x030304, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x030304, 0.029);

        camera = new THREE.PerspectiveCamera(
            52,
            window.innerWidth / window.innerHeight,
            0.1,
            240,
        );

        camera.position.set(
    0,
    0,
    window.innerWidth <= 768 ? 26 : 18
);

        world = new THREE.Group();
        scene.add(world);

        const ambientLight = new THREE.AmbientLight(0xff2230, 0.14);
        scene.add(ambientLight);

        const keyLight = new THREE.PointLight(0xff2632, 5.5, 70);
        keyLight.position.set(-8, 7, 9);
        scene.add(keyLight);

        const distantLight = new THREE.PointLight(0xff5b62, 3, 90);
        distantLight.position.set(12, -3, -42);
        scene.add(distantLight);

        createParticles();
        createGlobe();
        createSaturn();
        createFloatingBlocks();
        createEnergyTunnel();
        createCyberCity();
        createFinalShield();
        createGridFloor();

        resizeScene();
        animateScene();
    }

    function createParticles() {
        const count = window.innerWidth < 700 ? 1800 : 5200;
        const positions = new Float32Array(count * 3);
        const colours = new Float32Array(count * 3);
        const colour = new THREE.Color();

        for (let index = 0; index < count; index++) {
            const i = index * 3;

            positions[i] = (Math.random() - 0.5) * 56;
            positions[i + 1] = (Math.random() - 0.5) * 34;
            positions[i + 2] = 18 - Math.random() * 105;

            const brightness = Math.random() > 0.84 ? 1 : 0.46;
            colour.setRGB(brightness, brightness * 0.07, brightness * 0.09);

            colours[i] = colour.r;
            colours[i + 1] = colour.g;
            colours[i + 2] = colour.b;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
            "position",
            new THREE.BufferAttribute(positions, 3),
        );
        geometry.setAttribute("color", new THREE.BufferAttribute(colours, 3));

        const material = new THREE.PointsMaterial({
            size: window.innerWidth < 700 ? 0.06 : 0.075,
            transparent: true,
            opacity: 0.72,
            vertexColors: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });

        particles = new THREE.Points(geometry, material);
        world.add(particles);
    }

    function createGlobe() {
        globeGroup = new THREE.Group();
        globeGroup.position.set(6.8, 0.2, -2);
        world.add(globeGroup);

        const globeGeometry = new THREE.SphereGeometry(4.8, 32, 24);

        globe = new THREE.Mesh(
            globeGeometry,
            new THREE.MeshBasicMaterial({
                color: 0x8f1018,
                wireframe: true,
                transparent: true,
                opacity: 0.22,
            }),
        );

        globeGroup.add(globe);

        const innerGlobe = new THREE.Mesh(
            new THREE.SphereGeometry(4.7, 32, 24),
            new THREE.MeshBasicMaterial({
                color: 0x140306,
                transparent: true,
                opacity: 0.56,
                side: THREE.BackSide,
            }),
        );

        globeGroup.add(innerGlobe);

        const dotCount = 520;
        const dotPositions = new Float32Array(dotCount * 3);

        for (let index = 0; index < dotCount; index++) {
            const phi = Math.acos(2 * Math.random() - 1);
            const theta = Math.random() * Math.PI * 2;
            const radius = 4.88;
            const i = index * 3;

            dotPositions[i] = radius * Math.sin(phi) * Math.cos(theta);
            dotPositions[i + 1] = radius * Math.cos(phi);
            dotPositions[i + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }

        const dotsGeometry = new THREE.BufferGeometry();
        dotsGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(dotPositions, 3),
        );

        const dots = new THREE.Points(
            dotsGeometry,
            new THREE.PointsMaterial({
                color: 0xff3c45,
                size: 0.055,
                transparent: true,
                opacity: 0.88,
                blending: THREE.AdditiveBlending,
            }),
        );

        globeGroup.add(dots);

        for (let index = 0; index < 17; index++) {
            const pointA = randomSpherePoint(4.9);
            const pointB = randomSpherePoint(4.9);
            const midpoint = pointA
                .clone()
                .add(pointB)
                .multiplyScalar(0.5)
                .normalize()
                .multiplyScalar(6.4);

            const curve = new THREE.QuadraticBezierCurve3(
                pointA,
                midpoint,
                pointB,
            );
            const geometry = new THREE.BufferGeometry().setFromPoints(
                curve.getPoints(28),
            );

            const line = new THREE.Line(
                geometry,
                new THREE.LineBasicMaterial({
                    color: 0xff313b,
                    transparent: true,
                    opacity: 0.34,
                    blending: THREE.AdditiveBlending,
                }),
            );

            globeGroup.add(line);
        }
    }

    function randomSpherePoint(radius) {
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = Math.random() * Math.PI * 2;

        return new THREE.Vector3(
            radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta),
        );
    }

    function createEnergyTunnel() {
        energyRings = new THREE.Group();
        world.add(energyRings);

        for (let index = 0; index < 28; index++) {
            const radius = 8.7 + Math.sin(index * 0.7) * 0.8;
            const geometry = new THREE.TorusGeometry(radius, 0.018, 5, 90);

            const material = new THREE.MeshBasicMaterial({
                color: index % 4 === 0 ? 0xff414a : 0x721017,
                transparent: true,
                opacity: index % 4 === 0 ? 0.24 : 0.1,
                blending: THREE.AdditiveBlending,
            });

            const ring = new THREE.Mesh(geometry, material);
            ring.position.z = 2 - index * 3.8;
            ring.rotation.z = index * 0.19;
            ring.scale.y = 0.62;
            energyRings.add(ring);
        }
    }

    function createSaturn() {
        saturn = new THREE.Group();
        saturn.position.set(-6.5, 6, -15);
        saturn.rotation.set(0.9, 0.15, -0.25);
        world.add(saturn);

        const planet = new THREE.Mesh(
            new THREE.SphereGeometry(1.05, 24, 18),
            new THREE.MeshBasicMaterial({
                color: 0x8d111b,
                transparent: true,
                opacity: 0.82,
            }),
        );
        saturn.add(planet);

        const atmosphere = new THREE.Mesh(
            new THREE.SphereGeometry(1.13, 24, 18),
            new THREE.MeshBasicMaterial({
                color: 0xff303a,
                wireframe: true,
                transparent: true,
                opacity: 0.22,
                blending: THREE.AdditiveBlending,
            }),
        );
        saturn.add(atmosphere);

        [1.55, 1.9, 2.25].forEach((radius, index) => {
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(
                    radius,
                    index === 1 ? 0.055 : 0.025,
                    6,
                    80,
                ),
                new THREE.MeshBasicMaterial({
                    color: index === 1 ? 0xff3b45 : 0xb51e28,
                    transparent: true,
                    opacity: index === 1 ? 0.66 : 0.38,
                    blending: THREE.AdditiveBlending,
                }),
            );
            saturn.add(ring);
        });
    }

    function createFloatingBlocks() {
        floatingBlocks = new THREE.Group();
        world.add(floatingBlocks);

        const count = window.innerWidth < 700 ? 22 : 38;
        for (let index = 0; index < count; index++) {
            const size = 0.12 + Math.random() * 0.24;
            const geometry = new THREE.BoxGeometry(size, size, size);
            const block = new THREE.Group();
            const fill = new THREE.Mesh(
                geometry,
                new THREE.MeshBasicMaterial({
                    color: index % 4 === 0 ? 0xff303a : 0x9f1822,
                    transparent: true,
                    opacity: 0.22 + Math.random() * 0.28,
                }),
            );
            const edges = new THREE.LineSegments(
                new THREE.EdgesGeometry(geometry),
                new THREE.LineBasicMaterial({
                    color: 0xff424b,
                    transparent: true,
                    opacity: 0.56,
                    blending: THREE.AdditiveBlending,
                }),
            );

            block.add(fill, edges);
            block.position.set(
                (Math.random() - 0.5) * 28,
                (Math.random() - 0.5) * 18,
                4 - Math.random() * 78,
            );
            block.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI,
            );
            block.userData.floatOffset = Math.random() * Math.PI * 2;
            block.userData.floatSpeed = 0.25 + Math.random() * 0.7;
            block.userData.baseY = block.position.y;
            block.userData.spin = 0.0015 + Math.random() * 0.003;
            floatingBlocks.add(block);
        }
    }

    function createCyberCity() {
        city = new THREE.Group();
        city.position.set(0, -7.7, -39);
        world.add(city);

        const material = new THREE.MeshBasicMaterial({
            color: 0x170609,
            transparent: true,
            opacity: 0.85,
        });

        const edgeMaterial = new THREE.LineBasicMaterial({
            color: 0x8a151c,
            transparent: true,
            opacity: 0.23,
        });

        for (let index = 0; index < 85; index++) {
            const width = 0.7 + Math.random() * 1.8;
            const depth = 0.7 + Math.random() * 1.8;
            const height = 2 + Math.random() * 12;
            const geometry = new THREE.BoxGeometry(width, height, depth);
            const tower = new THREE.Mesh(geometry, material);

            tower.position.set(
                (Math.random() - 0.5) * 38,
                height * 0.5,
                (Math.random() - 0.5) * 30,
            );

            city.add(tower);

            if (index % 3 === 0) {
                const edges = new THREE.LineSegments(
                    new THREE.EdgesGeometry(geometry),
                    edgeMaterial,
                );

                edges.position.copy(tower.position);
                city.add(edges);
            }
        }
    }

    function createGridFloor() {
        const grid = new THREE.GridHelper(90, 70, 0x8d141b, 0x26070a);
        grid.position.set(0, -7.5, -34);
        grid.material.transparent = true;
        grid.material.opacity = 0.24;
        world.add(grid);
    }

    function createFinalShield() {
        finalShield = new THREE.Group();
        finalShield.position.set(0, 0, -66);
        finalShield.scale.setScalar(0.01);
        world.add(finalShield);

        const shape = new THREE.Shape();
        shape.moveTo(0, 5.8);
        shape.lineTo(5, 3.8);
        shape.lineTo(4.5, -1.6);
        shape.quadraticCurveTo(3.7, -5.2, 0, -7);
        shape.quadraticCurveTo(-3.7, -5.2, -4.5, -1.6);
        shape.lineTo(-5, 3.8);
        shape.closePath();

        const outlinePoints = shape
            .getPoints(80)
            .map((point) => new THREE.Vector3(point.x, point.y, 0));

        const shieldOutline = new THREE.LineLoop(
            new THREE.BufferGeometry().setFromPoints(outlinePoints),
            new THREE.LineBasicMaterial({
                color: 0xff313b,
                transparent: true,
                opacity: 0.9,
                blending: THREE.AdditiveBlending,
            }),
        );

        finalShield.add(shieldOutline);

        const shieldFill = new THREE.Mesh(
            new THREE.ShapeGeometry(shape),
            new THREE.MeshBasicMaterial({
                color: 0x3b080c,
                transparent: true,
                opacity: 0.16,
                side: THREE.DoubleSide,
            }),
        );

        shieldFill.position.z = -0.06;
        finalShield.add(shieldFill);

        for (let index = 0; index < 4; index++) {
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(7.5 + index * 1.35, 0.025, 5, 90),
                new THREE.MeshBasicMaterial({
                    color: 0xff2f38,
                    transparent: true,
                    opacity: 0.28 - index * 0.045,
                    blending: THREE.AdditiveBlending,
                }),
            );

            ring.rotation.x = index * 0.08;
            finalShield.add(ring);
        }
    }

    function resizeScene() {
        if (!renderer || !camera) return;

        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    window.addEventListener("resize", resizeScene);

    function updateScene(progress, activeIndex) {
        if (!camera) return;

        const totalDepth = 82;
        cameraTarget.z = 18 - progress * totalDepth;
        cameraTarget.x = Math.sin(progress * Math.PI * 4) * 2.2;
        cameraTarget.y = Math.cos(progress * Math.PI * 3) * 0.65;

        if (activeIndex === 0) {
            cameraLookTarget.set(2.1, 0, -3);
        } else if (activeIndex === 1) {
            cameraLookTarget.set(-1.8, 0, cameraTarget.z - 13);
        } else if (activeIndex === 2) {
            cameraLookTarget.set(1.2, 0.5, cameraTarget.z - 15);
        } else if (activeIndex === 3) {
            cameraLookTarget.set(-1.4, -0.8, cameraTarget.z - 14);
        } else if (activeIndex === 4) {
            cameraLookTarget.set(0, -1.5, -42);
        } else if (activeIndex === 5) {
            cameraLookTarget.set(0.8, 0, cameraTarget.z - 14);
        } else {
            cameraLookTarget.set(0, 0, -66);
        }

        if (finalShield) {
            const activation = Math.max(0, (progress - 0.82) / 0.18);
            const scale = 0.01 + activation * 0.99;
            finalShield.scale.setScalar(scale);
        }
    }

   let lastFrameTime = 0;
const targetFPS = window.innerWidth <= 768 ? 30 : 60;
const frameInterval = 1000 / targetFPS;

function animateScene(timestamp = 0) {
    animationFrame = window.requestAnimationFrame(animateScene);

    if (timestamp - lastFrameTime < frameInterval) {
        return;
    }

    lastFrameTime = timestamp;

    const elapsed = clock.getElapsedTime();

        pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.035;
        pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.035;

        camera.position.x +=
            (cameraTarget.x + pointerCurrent.x * 0.52 - camera.position.x) *
            0.038;

        camera.position.y +=
            (cameraTarget.y + pointerCurrent.y * 0.34 - camera.position.y) *
            0.038;

        camera.position.z += (cameraTarget.z - camera.position.z) * 0.048;

        camera.lookAt(
            cameraLookTarget.x + pointerCurrent.x * 0.2,
            cameraLookTarget.y + pointerCurrent.y * 0.13,
            cameraLookTarget.z,
        );

        if (particles) {
            particles.rotation.y = elapsed * 0.012;
            particles.position.x = pointerCurrent.x * 0.35;
        }

        if (globeGroup) {
            globeGroup.rotation.y = elapsed * 0.085;
            globeGroup.rotation.x = Math.sin(elapsed * 0.3) * 0.08;
            globeGroup.position.y = 0.2 + Math.sin(elapsed * 0.55) * 0.22;
        }

        if (saturn) {
            saturn.rotation.y = 0.15 + Math.sin(elapsed * 0.18) * 0.12;
            saturn.position.y = 6 + Math.sin(elapsed * 0.42) * 0.28;
        }

        if (floatingBlocks) {
            floatingBlocks.children.forEach((block) => {
                block.position.y =
                    block.userData.baseY +
                    Math.sin(
                        elapsed * block.userData.floatSpeed +
                            block.userData.floatOffset,
                    ) *
                        0.32;
                block.rotation.x += block.userData.spin;
                block.rotation.y += block.userData.spin * 0.8;
            });
        }

        if (energyRings) {
            energyRings.rotation.z = elapsed * 0.012;

            energyRings.children.forEach((ring, index) => {
                ring.rotation.z += 0.0005 * (index % 2 ? 1 : -1);
                ring.material.opacity =
                    (index % 4 === 0 ? 0.2 : 0.075) +
                    Math.sin(elapsed * 1.2 + index) * 0.025;
            });
        }

        if (city) {
            city.position.y = -7.7 + Math.sin(elapsed * 0.24) * 0.08;
        }

        if (finalShield) {
            finalShield.rotation.z = Math.sin(elapsed * 0.34) * 0.045;

            finalShield.children.forEach((child, index) => {
                if (child.geometry && child.geometry.type === "TorusGeometry") {
                    child.rotation.z =
                        elapsed *
                        (0.045 + index * 0.011) *
                        (index % 2 ? -1 : 1);
                    child.scale.setScalar(
                        1 + Math.sin(elapsed * 1.3 + index) * 0.025,
                    );
                }
            });
        }

        renderer.render(scene, camera);
    }

    document.addEventListener("visibilitychange", () => {
        if (!renderer) return;

        if (document.hidden) {
            window.cancelAnimationFrame(animationFrame);
        } else {
            animateScene();
        }
    });

    runLoader();
    initialiseScene();
    updatePageState();
})();
