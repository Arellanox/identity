// Esperar a que todo el DOM y scripts carguen
window.addEventListener('load', () => {

    // ==========================================
    // 1. LÓGICA DE WHATSAPP Y QR (CON QRIOUS)
    // ==========================================
    try {
        const telefono = "529932282923"; 
        
        // Mensaje para el botón (puede ser largo)
        const mensajeBoton = encodeURIComponent("¡Hola Marleny! Vi tu CV interactivo y me impresionó tu perfil. Me encantaría que te unieras a mi equipo. 🧪🔬");
        const urlWhatsAppBoton = `https://wa.me/${telefono}?text=${mensajeBoton}`;

        // Mensaje para el QR (corto para evitar error de desbordamiento)
        const mensajeQR = encodeURIComponent("¡Hola Marleny! Te quiero en mi equipo.");
        const urlWhatsAppQR = `https://wa.me/${telefono}?text=${mensajeQR}`;

        const qrCanvas = document.getElementById("qrcode-canvas");
        const btnWhatsapp = document.getElementById('btnWhatsapp');
        const qrPopup = document.getElementById('qrPopup');

        // Generar QR con Qrious (soporta textos más largos)
        if (qrCanvas && typeof QRious !== 'undefined') {
            new QRious({
                element: qrCanvas,
                value: urlWhatsAppQR, // Usamos el enlace corto
                size: 140,
                background: '#ffffff',
                foreground: '#2d3748',
                level: 'H'
            });
        }

        // Evento del botón de WhatsApp
        if (btnWhatsapp) {
            btnWhatsapp.addEventListener('click', (e) => {
                e.preventDefault();
                window.open(urlWhatsAppBoton, '_blank');
            });
        }

        // Mostrar/Ocultar QR
        if (btnWhatsapp && qrPopup && window.innerWidth > 768) {
            btnWhatsapp.addEventListener('mouseenter', () => qrPopup.classList.add('active'));
            btnWhatsapp.addEventListener('mouseleave', () => {
                setTimeout(() => { qrPopup.classList.remove('active'); }, 500);
            });
        }
    } catch (error) {
        console.error("Error en el módulo de WhatsApp/QR:", error);
        // Si falla el QR, aseguramos que el botón siga funcionando
        const btnWhatsapp = document.getElementById('btnWhatsapp');
        if (btnWhatsapp) {
            btnWhatsapp.addEventListener('click', (e) => {
                e.preventDefault();
                window.open(`https://wa.me/529932282923`, '_blank');
            });
        }
    }

    // ==========================================
    // 2. EFECTO 3D TILT
    // ==========================================
    try {
        if (window.innerWidth > 1024 && typeof VanillaTilt !== 'undefined') {
            VanillaTilt.init(document.querySelectorAll(".tilt-card"), {
                max: 6,
                speed: 400,
                glare: true,
                "max-glare": 0.2,
                scale: 1.02,
            });
        }
    } catch (error) {
        console.error("Error en VanillaTilt:", error);
    }

    // ==========================================
    // 3. BARRA DE PROGRESO
    // ==========================================
    const progressBar = document.getElementById("progressBar");
    if (progressBar) {
        window.addEventListener('scroll', () => {
            const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (winScroll / height) * 100;
            progressBar.style.width = scrolled + "%";
        });
    }

    // ==========================================
    // 4. ANIMACIONES SCROLLTELLING (GSAP)
    // ==========================================
    try {
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);

            // Animación de entrada del Hero (Inicio)
            const heroTl = gsap.timeline();
            heroTl.from('.foto-contenedor', { scale: 0, opacity: 0, duration: 1, ease: 'elastic.out(1, 0.5)' })
                  .from('.hero-nombre', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.5')
                  .from('.hero-titulo', { y: 20, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
                  .from('.hero-subtitulo', { y: 20, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
                  .from('.hero-badges span', { y: 20, opacity: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }, '-=0.5');

            // Animación de flotación infinita para la foto (Levitación)
            gsap.to('.foto-contenedor', {
                y: -15,
                duration: 2,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut'
            });

            // Animación de Títulos de Sección
            gsap.utils.toArray('.section-title').forEach(title => {
                gsap.from(title, {
                    scrollTrigger: { trigger: title, start: 'top 85%' },
                    y: 30,
                    opacity: 0,
                    duration: 0.8,
                    ease: 'power3.out'
                });
            });

            // Animación de Tarjetas (Zoom + Blur)
            gsap.utils.toArray('.story-card, .grid-formacion .glossy-card, .card-referencia, .capacitaciones-container, .skill-card').forEach(card => {
                gsap.from(card, {
                    scrollTrigger: { 
                        trigger: card, 
                        start: 'top 88%',
                        toggleActions: 'play none none none'
                    },
                    y: 50,
                    scale: 0.95,
                    opacity: 0,
                    filter: 'blur(10px)',
                    duration: 0.8,
                    ease: 'power3.out',
                    clearProps: "all"
                });
            });

            // Animación de la Línea de Tiempo (Lados opuestos)
            gsap.utils.toArray('.timeline-item').forEach((item, index) => {
                const isLeft = index % 2 === 0;
                gsap.from(item, {
                    scrollTrigger: { 
                        trigger: item, 
                        start: 'top 85%',
                        toggleActions: 'play none none none'
                    },
                    x: isLeft ? -60 : 60,
                    opacity: 0,
                    duration: 0.8,
                    ease: 'power3.out',
                    clearProps: "all"
                });
            });

            // 5. ANIMACIÓN DE GRÁFICOS CIRCULARES (CONTADOR DE 0 AL %)
            gsap.utils.toArray('.progress-ring').forEach(ring => {
                const percentStr = ring.dataset.percent;
                const percentNum = parseInt(percentStr, 10);
                const color = percentNum > 90 ? '#38b2ac' : '#9f7aea';
                const span = ring.querySelector('span');
                
                let counter = { val: 0 };

                gsap.to(ring, {
                    scrollTrigger: { trigger: ring, start: 'top 90%' },
                    background: `conic-gradient(${color} ${percentNum}%, transparent ${percentNum}%)`,
                    duration: 2,
                    ease: 'power2.out',
                    delay: 0.2
                });

                gsap.to(counter, {
                    scrollTrigger: { trigger: ring, start: 'top 90%' },
                    val: percentNum,
                    duration: 2,
                    ease: 'power2.out',
                    delay: 0.2,
                    onUpdate: () => {
                        span.textContent = Math.round(counter.val) + '%';
                    }
                });
            });
        }
    } catch (error) {
        console.error("Error en GSAP:", error);
    }
});