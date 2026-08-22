/* Hafizuddin Portfolio — Interactive JavaScript */
document.addEventListener('DOMContentLoaded', function () {

    // ====================================================
    // Reduced Motion Detection
    // ====================================================
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ====================================================
    // Header Scroll Effect
    // ====================================================
    const header = document.getElementById('header');
    let headerTicking = false;

    // ====================================================
    // Active Nav Link on Scroll
    // ====================================================
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('header nav a');
    let navTicking = false;

    function updateActiveNav() {
        const headerHeight = header?.offsetHeight || 0;
        const scrollY = window.scrollY + headerHeight + 20;

        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const top = rect.top + window.scrollY;
            const height = rect.height;
            const id = section.getAttribute('id');

            if (scrollY >= top && scrollY < top + height) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // Combined scroll handler
    window.addEventListener('scroll', () => {
        // Header scroll effect
        if (!headerTicking && header) {
            headerTicking = true;
            window.requestAnimationFrame(() => {
                if (window.scrollY > 80) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }
                headerTicking = false;
            });
        }

        // Active nav
        if (!navTicking) {
            navTicking = true;
            window.requestAnimationFrame(() => {
                updateActiveNav();
                navTicking = false;
            });
        }
    }, { passive: true });

    // ====================================================
    // Mobile Menu with Focus Trap
    // ====================================================
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('nav');
    let lastFocusedElement = null;
    let focusableElements = [];

    function getFocusableElements() {
        return nav.querySelectorAll('a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])');
    }

    function trapFocus(e) {
        if (e.key !== 'Tab') return;
        const elements = focusableElements;
        if (elements.length === 0) return;

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }

    function openMenu() {
        lastFocusedElement = document.activeElement;
        nav.classList.add('mobile-open');
        mobileMenuBtn.classList.add('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';

        focusableElements = Array.from(getFocusableElements());
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        }
        document.addEventListener('keydown', trapFocus);
    }

    function closeMenu() {
        nav.classList.remove('mobile-open');
        mobileMenuBtn.classList.remove('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        document.removeEventListener('keydown', trapFocus);
        lastFocusedElement?.focus();
    }

    mobileMenuBtn?.addEventListener('click', () => {
        const isOpen = nav.classList.contains('mobile-open');
        isOpen ? closeMenu() : openMenu();
    });

    // Close mobile menu when clicking a link
    nav?.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (nav.classList.contains('mobile-open')) {
                closeMenu();
            }
        });
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav?.classList.contains('mobile-open')) {
            closeMenu();
        }
    });

    // ====================================================
    // Skills Tabs
    // ====================================================
    const skillTabs = document.querySelectorAll('.skills-tab');
    const skillPanels = document.querySelectorAll('.skills-panel');

    skillTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tab;

            // Update tabs
            skillTabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');

            // Update panels
            skillPanels.forEach(panel => {
                if (panel.id === `skills-${target}`) {
                    panel.hidden = false;
                    panel.classList.add('active');
                } else {
                    panel.hidden = true;
                    panel.classList.remove('active');
                }
            });
        });

        // Keyboard navigation
        tab.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const index = Array.from(skillTabs).indexOf(tab);
                const nextIndex = e.key === 'ArrowRight'
                    ? (index + 1) % skillTabs.length
                    : (index - 1 + skillTabs.length) % skillTabs.length;
                skillTabs[nextIndex].click();
                skillTabs[nextIndex].focus();
            }
        });
    });

    // ====================================================
    // Counter Animation for Stats
    // ====================================================
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    let countersAnimated = false;

    function animateCounters() {
        statNumbers.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            const duration = 1500;
            const start = performance.now();

            function update(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const easeOut = 1 - Math.pow(1 - progress, 3);
                counter.textContent = Math.floor(easeOut * target);

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = target;
                }
            }

            requestAnimationFrame(update);
        });
    }

    // ====================================================
    // Scroll Reveal (IntersectionObserver)
    // ====================================================
    const revealElements = document.querySelectorAll(
        '.glass-card, .timeline-item, .stat-card, .edu-card, .cert-card, .about-text, .about-details, .contact-info, .contact-form, .project-card, .skill-category'
    );

    revealElements.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                const delay = prefersReducedMotion ? 0 : (entry.target.dataset.revealDelay || index * 80);
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach((el, i) => {
        el.dataset.revealDelay = i * 80;
        revealObserver.observe(el);
    });

    // Observe stats section for counter animation
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersAnimated) {
                    countersAnimated = true;
                    animateCounters();
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        statsObserver.observe(aboutSection);
    }

    // ====================================================
    // Smooth Scroll for Nav Links
    // ====================================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                const headerHeight = header?.offsetHeight || 0;
                const top = targetEl.offsetTop - headerHeight - 10;
                window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            }
        });
    });

    // ====================================================
    // Contact Form (Formspree)
    // ====================================================
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function (e) {
            // Let Formspree handle the submission naturally
            // We just add loading state and handle response
            const submitBtn = contactForm.querySelector('.btn-primary');
            const originalHTML = submitBtn.innerHTML;

            // Validate before submit
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !message) {
                e.preventDefault();
                showFormMessage('Please fill in all fields.', 'error');
                return;
            }

            if (!email.includes('@') || !email.includes('.')) {
                e.preventDefault();
                showFormMessage('Please enter a valid email address.', 'error');
                return;
            }

            submitBtn.innerHTML = '<span>Sending...</span>';
            submitBtn.disabled = true;

            try {
                const formData = new FormData(contactForm);
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    showFormMessage('Message sent! Thank you for reaching out.', 'success');
                    contactForm.reset();
                } else {
                    throw new Error('Form submission failed');
                }
            } catch (err) {
                showFormMessage('Failed to send message. Please try again or contact me directly.', 'error');
            } finally {
                submitBtn.innerHTML = originalHTML;
                submitBtn.disabled = false;
            }
        });
    }

    function showFormMessage(message, type) {
        if (!contactForm) return;
        const existing = contactForm.querySelector('.form-message');
        if (existing) existing.remove();

        const msgDiv = document.createElement('div');
        msgDiv.className = `form-message ${type}`;
        msgDiv.setAttribute('role', 'alert');
        msgDiv.textContent = message;
        contactForm.appendChild(msgDiv);

        setTimeout(() => msgDiv.remove(), 5000);
    }

    // ====================================================
    // Mobile Resume CTA Button
    // ====================================================
    if (window.innerWidth <= 768) {
        const mobileCta = document.createElement('div');
        mobileCta.className = 'mobile-resume-cta';
        mobileCta.innerHTML = `
            <a href="Nik_Hafizuddin_Resume.pdf" class="btn-primary" download>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                <span>Download Resume</span>
            </a>
        `;
        document.body.appendChild(mobileCta);
    }

    // ====================================================
    // Cleanup on Page Unload
    // ====================================================
    window.addEventListener('beforeunload', () => {
        revealObserver?.disconnect();
        // Stats observer cleanup handled by unobserve
    });

    // ====================================================
    // Performance: Preload Resume PDF on Hover
    // ====================================================
    const resumeLinks = document.querySelectorAll('a[href="Nik_Hafizuddin_Resume.pdf"]');
    resumeLinks.forEach(link => {
        link.addEventListener('mouseenter', () => {
            const preloadLink = document.createElement('link');
            preloadLink.rel = 'preload';
            preloadLink.href = 'Nik_Hafizuddin_Resume.pdf';
            preloadLink.as = 'document';
            document.head.appendChild(preloadLink);
        }, { once: true });
    });
});