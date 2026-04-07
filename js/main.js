document.addEventListener('DOMContentLoaded', () => {
    if(typeof lucide !== 'undefined') { lucide.createIcons(); }

    const navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) { navbar.classList.add('scrolled'); } 
            else { navbar.classList.remove('scrolled'); }
        });
    }


    const menuBtn = document.getElementById('menu-btn');
    const navLinks = document.getElementById('nav-links');
    if (menuBtn && navLinks) {
        const closeMenu = () => {
            navLinks.classList.remove('active');
            const icon = menuBtn.querySelector('i');
            if (icon) {
                icon.setAttribute('data-lucide', 'menu');
                menuBtn.style.transform = 'rotate(0deg)';
                lucide.createIcons();
            }
        };

        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation(); 
            navLinks.classList.toggle('active');
            const icon = menuBtn.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.setAttribute('data-lucide', 'x');
                menuBtn.style.transform = 'rotate(90deg)';
            } else {
                icon.setAttribute('data-lucide', 'menu');
                menuBtn.style.transform = 'rotate(0deg)';
            }
            lucide.createIcons();
        });

        navLinks.querySelectorAll('a').forEach(link => { link.addEventListener('click', closeMenu); });
        
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('active') && !navLinks.contains(e.target) && !menuBtn.contains(e.target)) {
                closeMenu();
            }
        });
        window.addEventListener('scroll', () => {
            if (navLinks.classList.contains('active')) { closeMenu(); }
        }, { passive: true }); 
    }

    if(typeof Auth !== 'undefined') {
        const navAuthBtn = document.getElementById('nav-auth-btn');
        if(navAuthBtn && Auth.isLoggedIn()) {
            navAuthBtn.innerText = 'Dashboard'; navAuthBtn.href = 'dashboard.html';
            navAuthBtn.classList.remove('btn-secondary'); navAuthBtn.classList.add('btn-primary');
        }
    }
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetEl = document.getElementById(targetId);
            if(targetEl) {
                const offset = 100;
                window.scrollTo({ top: targetEl.offsetTop - offset, behavior: 'smooth' });
            }
        });
    });

    
    const codeBody = document.querySelector('.code-body');
    if (codeBody) {
        const rawHTML = codeBody.innerHTML;
        codeBody.innerHTML = '';
        let isTyping = false;

        function typeWriterHTML(element, htmlString, speed) {
            let i = 0; let isTag = false; let textBuffer = '';
            function type() {
                if (i < htmlString.length) {
                    const char = htmlString.charAt(i);
                    textBuffer += char;
                    element.innerHTML = textBuffer + '<span class="typing-cursor"></span>';
                    
                    if (char === '<') isTag = true;
                    if (char === '>') isTag = false;
                    i++;
                    if (isTag) { type(); } else {
                        setTimeout(type, char === ' ' ? speed / 2 : speed + (Math.random() * 20 - 10));
                    }
                } else {
                    element.innerHTML = textBuffer + '<span class="typing-cursor"></span>';
                }
            }
            type();
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !isTyping) {
                    isTyping = true;
                    setTimeout(() => { typeWriterHTML(codeBody, rawHTML, 20); }, 500); 
                }
            });
        }, { threshold: 0.5 }); 
        observer.observe(document.querySelector('.code-card'));
    }
});


window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    const statusText = document.getElementById('loader-status');
    if (preloader && statusText) {
        statusText.innerText = 'SYSTEM READY.';
        statusText.style.color = 'var(--team-cyan)'; 
        statusText.style.textShadow = '0 0 10px rgba(0, 240, 255, 0.5)';
        setTimeout(() => { preloader.classList.add('loaded'); }, 500);
    }
});