import { inject } from '@vercel/analytics';
inject();

import { translations } from './translations.js';
import { projectTechDetails, cyberProjectsData } from './projects-details.js';
import { getCyberInteractiveLabHtml, attachCyberLabEvents } from './cyber-labs.js';

function escapeText(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Função de sanitização defensiva para prevenção de DOM XSS
function sanitizeHtml(htmlString) {
  if (typeof htmlString !== 'string') return '';
  let clean = htmlString.replace(/<\s*(script|iframe|object|embed|applet|base|form|input|button|link|meta)[^>]*>.*?<\s*\/\s*\1\s*>/gis, '');
  clean = clean.replace(/<\s*(script|iframe|object|embed|applet|base|form|input|button|link|meta)[^>]*>/gis, '');
  clean = clean.replace(/\s+on[a-z]+\s*=\s*(['"]).*?\1/gis, '');
  clean = clean.replace(/\s+on[a-z]+\s*=\s*[^ >]+/gis, '');
  clean = clean.replace(/href\s*=\s*(['"])\s*(javascript|data|vbscript):.*?\1/gis, 'href="#"');
  clean = clean.replace(/src\s*=\s*(['"])\s*(javascript|vbscript):.*?\1/gis, 'src=""');
  return clean;
}

function initPortfolio() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const applyTheme = (theme) => {
    if (theme === 'light') {
      document.documentElement.classList.add('light-mode');
      document.body.classList.add('light-mode');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.classList.remove('light-mode');
      document.body.classList.remove('light-mode');
      localStorage.setItem('theme', 'dark');
    }
  };

  const initialTheme = localStorage.getItem('theme') || 'dark';
  applyTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isCurrentlyLight = document.body.classList.contains('light-mode');
      applyTheme(isCurrentlyLight ? 'dark' : 'light');
    });
  }

  const calcOverlay = document.getElementById('calcOverlay');
  const calcOpenBtn = document.getElementById('calcOpenBtn');
  const calcCloseBtn = document.getElementById('calcCloseBtn');
  const calcWhatsBtn = document.getElementById('calcWhatsBtn');
  const calcTargetNumber = document.getElementById('calcTargetNumber');
  const calcResInfra = document.getElementById('calcResInfra');
  const calcResDev = document.getElementById('calcResDev');
  let calcLastFocus = null;

  const projectsContainer = document.getElementById('projects-container');
  const cyberShowcaseOverlay = document.getElementById('cyberShowcaseOverlay');
  const cyberShowcaseCloseBtn = document.getElementById('cyberShowcaseCloseBtn');
  const cyberProjectsGrid = document.getElementById('cyber-projects-grid');
  const projectDetailsOverlay = document.getElementById('projectDetailsOverlay');
  const detailsModalCloseBtn = document.getElementById('detailsModalCloseBtn');
  const detailsModalTitle = document.getElementById('detailsModalTitle');
  const detailsModalCategory = document.getElementById('detailsModalCategory');
  const detailsModalIcon = document.getElementById('detailsModalIcon');
  const detailsModalBody = document.getElementById('detailsModalBody');
  let activeDetailsContext = null;

  const canvas = document.getElementById('cursor-trail');
  if (canvas && window.matchMedia("(pointer: fine)").matches) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let currentMode = 4;  
    
    const cursorOptions = document.querySelectorAll('.cursor-option');
    if (cursorOptions.length > 0) {
      cursorOptions.forEach(option => {
        option.addEventListener('click', function(e) {
          e.preventDefault();
          cursorOptions.forEach(opt => opt.classList.remove('active'));
          this.classList.add('active');
          currentMode = parseInt(this.getAttribute('data-mode'));
          particles = [];
        });
      });
    }

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    window.addEventListener('mousemove', (e) => {
      if (currentMode === 1) { 
        for (let i = 0; i < 3; i++) {
          particles.push({
            x: e.clientX, y: e.clientY,
            vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5,
            life: 1, size: Math.random() * 2.5 + 1.5, hue: 240 + Math.random() * 50
          });
        }
      } 
      else if (currentMode === 2) {
        if (particles.length === 0 || Math.random() > 0.3) {
          particles.push({ 
            x: e.clientX, y: e.clientY, 
            vx: 0, vy: Math.random() * 1.5 + 1,
            life: 1, 
            text: Math.random() > 0.5 ? '0' : '1', 
            hue: 120
          });
        }
      }
      else if (currentMode === 3) { 
        for (let i = 0; i < 2; i++) {
          particles.push({
            x: e.clientX + (Math.random() - 0.5) * 10, y: e.clientY + (Math.random() - 0.5) * 10,
            vx: 0, vy: Math.random() * 2 + 1,
            life: 1, size: Math.floor(Math.random() * 4 + 2), hue: 160 + Math.random() * 40
          });
        }
      }
      else if (currentMode === 4) { 
        particles.push({
          x: e.clientX, y: e.clientY,
          vx: (Math.random() - 0.5) * 1, vy: (Math.random() - 0.5) * 1,
          life: 1, size: 1.5, hue: 200
        });
      }
      else if (currentMode === 5) { 
        if (particles.length === 0 || particles[particles.length-1].life < 0.9) {
          particles.push({ x: e.clientX, y: e.clientY, life: 1, size: 2 });
        }
      }
    });

    const animateTrail = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (currentMode === 1) {
        for (let i = 0; i < particles.length; i++) {
          let p = particles[i];
          p.x += p.vx; p.y += p.vy; p.life -= 0.03;
          if (p.life <= 0) { particles.splice(i, 1); i--; continue; }
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, 100%, 65%, ${p.life})`;
          ctx.fill();
        }
      } 
      else if (currentMode === 2) {
        ctx.font = "bold 14px monospace";
        ctx.textAlign = "center";
        for (let i = 0; i < particles.length; i++) {
          let p = particles[i];
          p.y += p.vy; 
          p.life -= 0.02;
          if (p.life <= 0) { particles.splice(i, 1); i--; continue; }
          ctx.fillStyle = `rgba(34, 197, 94, ${p.life})`;
          ctx.fillText(p.text, p.x, p.y);
        }
      }
      else if (currentMode === 3) {
        for (let i = 0; i < particles.length; i++) {
          let p = particles[i];
          p.x += p.vx; p.y += p.vy; p.life -= 0.02;
          if (p.life <= 0) { particles.splice(i, 1); i--; continue; }
          ctx.fillStyle = `hsla(${p.hue}, 100%, 50%, ${p.life})`;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      }
      else if (currentMode === 4) {
        for (let i = 0; i < particles.length; i++) {
          let p = particles[i];
          p.x += p.vx; p.y += p.vy; p.life -= 0.02;
          if (p.life <= 0) { particles.splice(i, 1); i--; continue; }
          
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, 100%, 65%, ${p.life})`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            let p2 = particles[j];
            let dx = p.x - p2.x; let dy = p.y - p2.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < 50) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `hsla(${p.hue}, 100%, 65%, ${p.life * (1 - dist/50)})`;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          }
        }
      }
      else if (currentMode === 5) {
        for (let i = 0; i < particles.length; i++) {
          let p = particles[i];
          p.size += 1.5; p.life -= 0.03;
          if (p.life <= 0) { particles.splice(i, 1); i--; continue; }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(34, 211, 238, ${p.life})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      
      requestAnimationFrame(animateTrail);
    };
    animateTrail();
  }

  const loadingScreen = document.querySelector('.loading-screen');
  if (loadingScreen) {
    setTimeout(() => {
      loadingScreen.classList.add('hidden');
    }, 1000);
  }

  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 1000,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50
    });
  }

  if (typeof particlesJS !== 'undefined' && document.getElementById('particles-js')) {
    particlesJS('particles-js', {
      "particles": {
        "number": { "value": 80, "density": { "enable": true, "value_area": 800 } },
        "color": { "value": "#6366f1" },
        "shape": { "type": "circle" },
        "opacity": { "value": 0.5, "random": true },
        "size": { "value": 3, "random": true },
        "line_linked": { "enable": true, "distance": 150, "color": "#6366f1", "opacity": 0.2, "width": 1 },
        "move": { "enable": true, "speed": 2, "direction": "none", "random": false, "straight": false, "out_mode": "out", "bounce": false }
      },
      "interactivity": {
        "detect_on": "canvas",
        "events": { "onhover": { "enable": true, "mode": "grab" }, "onclick": { "enable": true, "mode": "push" }, "resize": true }
      },
      "retina_detect": true
    });
  }

  const professions = [
    "Full Stack Developer",
    "Systems Analyst",
    "Web Designer",
    "Tech Enthusiast"
  ];
  let professionIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const professionElement = document.querySelector('.profession');

  function typeWriter() {
    if (!professionElement) return;
    const currentProfession = professions[professionIndex];

    if (isDeleting) {
      professionElement.textContent = currentProfession.substring(0, charIndex - 1);
      charIndex--;
    } else {
      professionElement.textContent = currentProfession.substring(0, charIndex + 1);
      charIndex++;
    }

    if (!isDeleting && charIndex === currentProfession.length) {
      isDeleting = true;
      setTimeout(typeWriter, 2000);
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      professionIndex = (professionIndex + 1) % professions.length;
      setTimeout(typeWriter, 500);
    } else {
      const typingSpeed = isDeleting ? 70 : 120;
      setTimeout(typeWriter, typingSpeed);
    }
  }

  setTimeout(typeWriter, 1500);

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  const observerOptions = {
    rootMargin: '-80px 0px -50% 0px',
  };

  const sectionObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const currentId = entry.target.id;
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href').includes(currentId)) {
            link.classList.add('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => {
    sectionObserver.observe(section);
  });

  const throttle = (func, limit) => {
    let inThrottle;
    return function () {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    }
  };

  const handleScroll = () => {
    const backToTopBtn = document.getElementById('backToTop');
    if (backToTopBtn) {
      if (window.pageYOffset > 500) {
        backToTopBtn.classList.add('active');
      } else {
        backToTopBtn.classList.remove('active');
      }
    }
  };

  window.addEventListener('scroll', throttle(handleScroll, 100));

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || !targetId) return;

      e.preventDefault();
      const targetElement = document.querySelector(targetId);

      if (targetElement) {
        const offset = 80;
        const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  const languageSwitcher = document.querySelector('.language-switcher');
  const selectedLanguage = document.querySelector('.selected-language');
  const languageDropdown = document.getElementById('language-dropdown');
  const selectedFlag = document.getElementById('selected-flag');
  const selectedLangText = document.getElementById('selected-lang-text');

  const applyLanguageToDOM = (lang) => {
    if (typeof translations === 'undefined' || !translations[lang]) {
      console.error(`Translations for language "${lang}" not found.`);
      return;
    }

    const langNames = { 'pt-br': 'BR', 'en': 'EN', 'es': 'ES' };
    const flags = {
      'pt-br': 'https://flagcdn.com/w40/br.png',
      'en': 'https://flagcdn.com/w40/us.png',
      'es': 'https://flagcdn.com/w40/es.png'
    };

    if (selectedFlag) selectedFlag.src = flags[lang];
    if (selectedLangText) selectedLangText.textContent = langNames[lang];

    const currentTranslations = translations[lang];

    document.querySelectorAll('[data-key-placeholder]').forEach(el => {
      const key = el.getAttribute('data-key-placeholder');
      el.placeholder = currentTranslations[key] || el.placeholder;
    });

    document.querySelectorAll('[data-key]').forEach(el => {
      const key = el.getAttribute('data-key');
      // nosemgrep: javascript.browser.security.insecure-document-method.insecure-document-method
      el.innerHTML = sanitizeHtml(currentTranslations[key] || el.innerHTML);
    });

    document.querySelectorAll('[data-key-title]').forEach(el => {
      const key = el.getAttribute('data-key-title');
      if (currentTranslations[key]) {
        el.setAttribute('title', currentTranslations[key]);
      }
    });

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    localStorage.setItem('language', lang);
  };

  const setLanguage = (lang) => {
    applyLanguageToDOM(lang);
    if (typeof updateCalculatorUI === 'function') {
      updateCalculatorUI(lang);
    }
    const activeFilterBtn = document.querySelector('.filter-btn.active');
    if (activeFilterBtn && activeFilterBtn.getAttribute('data-filter') === 'cyber' && typeof renderProjects === 'function') {
      renderProjects('cyber');
    }
    if (cyberProjectsGrid && typeof renderCyberShowcaseGrid === 'function') {
      const activeCyberTrackBtn = document.querySelector('.cyber-tab-btn.active');
      const track = activeCyberTrackBtn ? activeCyberTrackBtn.getAttribute('data-cyber-track') : 'all';
      renderCyberShowcaseGrid(track);
    }
    if (typeof refreshOpenDetailsModal === 'function') {
      refreshOpenDetailsModal(lang);
    }
  };

  if (selectedLanguage && languageDropdown) {
    selectedLanguage.addEventListener('click', (e) => {
      e.stopPropagation();
      languageDropdown.classList.toggle('show');
    });
  }

  if (languageDropdown) {
    languageDropdown.querySelectorAll('.language-option').forEach(option => {
      option.addEventListener('click', () => {
        const lang = option.getAttribute('data-lang');
        setLanguage(lang);
        languageDropdown.classList.remove('show');
      });
    });
  }

  document.addEventListener('click', (e) => {
    if (languageDropdown && languageSwitcher && !languageSwitcher.contains(e.target)) {
      languageDropdown.classList.remove('show');
    }
  });

  const savedLang = localStorage.getItem('language') || 'pt-br';
  setLanguage(savedLang);

  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const navLinksContainer = document.querySelector('.nav-links');

  if (mobileMenuBtn && navLinksContainer) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinksContainer.classList.toggle('active');
    });

    navLinksContainer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinksContainer.classList.remove('active');
      });
    });
  }

  const skillTabs = document.querySelectorAll('.skill-tab');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const stackContainer = document.querySelector('.skills-grid');
  const skillCards = stackContainer ? stackContainer.querySelectorAll('.skill-card') : [];

  skillTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      skillTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const category = tab.getAttribute('data-tab');
      skillCards.forEach(card => {
        if (card.getAttribute('data-category') === category || category === 'all') {
          card.classList.remove('hidden-card');
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  });

  const activeSkillTab = document.querySelector('.skill-tab.active');
  if (activeSkillTab) activeSkillTab.click();

  const projectsData = [
    { key: 35, category: ["institucional", "sistema"], featured: true, badgeKey: "proj35Badge", badgeIcon: "fas fa-award", badgeDefault: "Destaque • Engenharia Global", image: "/dimcontrol-preview.jpg", link: "https://dimcontrol.com.br/" },
    { key: 32, category: "sistema", featured: true, badgeKey: "proj32Badge", badgeIcon: "fas fa-star", badgeDefault: "Destaque • Gestão de Frotas", image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80&w=800", link: "https://meuqueridogerente.web.app/" },
    { key: 1, category: "sistema", image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=800", link: "https://cafeteria-nine-mu.vercel.app/" },
    { key: 2, category: "institucional", image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800", link: "https://ampla-bvt7.vercel.app/" },
    { key: 3, category: "sistema", image: "https://plus.unsplash.com/premium_photo-1699387204388-120141c76d51?q=80&w=1978&auto=format&fit=crop", link: "https://steptodischarge.vercel.app/" },
    { key: 4, category: "sistema", image: "https://images.unsplash.com/photo-1611996575749-79a3a250f948?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D", link: "https://makeamove-murex.vercel.app/" },
    { key: 5, category: "sistema", image: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=800", link: "https://me-conteai.vercel.app/" },
    { key: 6, category: "ecommerce", image: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&q=80&w=800", link: "https://anapaulabordados.vercel.app/" },
    { key: 7, category: "ecommerce", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800", link: "https://lojavitor-psi.vercel.app/" },
    { key: 8, category: "institucional", image: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=800", link: "https://rcc-vert.vercel.app/" },
    { key: 9, category: "ecommerce", image: "https://images.unsplash.com/photo-1557821552-17105176677c?auto=format&fit=crop&w=800&q=80", link: "https://mercadolivreby-unijorge.vercel.app/" },
    { key: 10, category: "sistema", image: "https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&w=800&q=80", link: "https://hgysmhc4hnktm5svteurqg.streamlit.app/" },
    { key: 11, category: "sistema", image: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=800", link: "https://cash-ou-milhas.vercel.app/" },
    { key: 12, category: "sistema", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800", link: "https://cadastroleads.vercel.app/" },
    { key: 13, category: "sistema", image: "https://images.unsplash.com/photo-1763736809873-79ff9eb96f8a?auto=format&fit=crop&q=80&w=800", link: "https://suacompracomtroco.vercel.app/" },
    { key: 14, category: "institucional", image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800", link: "https://espaco-terapeutico.vercel.app/" },
    { key: 15, category: "institucional", image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&q=80&w=800", link: "https://podcast-teatro.vercel.app/" },
    { key: 16, category: "ecommerce", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800", link: "https://lojavitor-psi.vercel.app/" },
    { key: 17, category: "institucional", image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=800", link: "https://barbearia-mu-sandy.vercel.app/" },
    { key: 18, category: "institucional", image: "https://images.unsplash.com/photo-1614935151651-0bea6508db6b?auto=format&fit=crop&q=80&w=800", link: "https://biomedlucelia.com.br/" },
    { key: 19, category: "sistema", image: "https://images.unsplash.com/photo-1607538563957-27ae51a73c5f?auto=format&fit=crop&q=80&w=800", link: "https://crowd8.vercel.app/" },
    { key: 20, category: "sistema", image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=800", link: "https://eletropostow.vercel.app/" },
    { key: 21, category: "ecommerce", image: "https://images.unsplash.com/photo-1630398777649-cdfc7c5e8a24?auto=format&fit=crop&q=80&w=800", link: "https://hibonita.com.br/" },
    { key: 22, category: "sistema", image: "https://images.unsplash.com/photo-1672264416172-7fc1886d1b8c?auto=format&fit=crop&q=80&w=800", link: "https://fastsheet.vercel.app/" },
    { key: 23, category: "institucional", image: "https://images.unsplash.com/photo-1475319122043-5ca9eeceefaf?auto=format&fit=crop&q=80&w=800", link: "https://frutosdosenhor-a0070.web.app/" },
    { key: 24, category: "ecommerce", image: "https://images.unsplash.com/photo-1737748612418-e39bcd6503a2?auto=format&fit=crop&q=80&w=800", link: "https://oguiimports-2f94d.web.app/" },
    { key: 25, category: "sistema", image: "https://plus.unsplash.com/premium_photo-1718674394245-9f270c5fd2b3?auto=format&fit=crop&q=80&w=800", link: "https://eventoseencontros.web.app" },
    { key: 26, category: "sistema", image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80", link: "https://rh-three-tau.vercel.app/" },
    { key: 27, category: "ecommerce", image: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=80", link: "https://lojadaconstrucao.vercel.app/" },
    { key: 28, category: "sistema", image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80", link: "https://bybluetooth.vercel.app/" },
    { key: 29, category: "sistema", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80", link: "https://quedadesinal.web.app/" },
    { key: 30, category: "sistema", image: "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?auto=format&fit=crop&w=800&q=80", link: "https://qualquerbet.netlify.app/" },
    { key: 31, category: "institucional", image: "https://images.unsplash.com/photo-1589578527966-fdac0f44566c?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", link: "https://neriemantuano.web.app/" },
    { key: 33, category: "sistema", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=800", link: "https://rentalmanager8-ca6thi4re-devleocarvalhoprojects.vercel.app/" },
    { key: 34, category: "sistema", image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=800", link: "https://care-azure.vercel.app/" }
  ];

  function createCyberProjectCard(cProj, currentLang) {
    const langData = cProj[currentLang] || cProj['pt-br'];
    const card = document.createElement('div');
    card.className = 'project-card cyber-project-card';
    const previewTags = (cProj.stack || []).slice(0, 3).map(t => `<span class="tech-tag-mini">${escapeText(t)}</span>`).join('');
    const extraCount = (cProj.stack || []).length > 3 ? `<span class="tech-tag-mini">+${cProj.stack.length - 3}</span>` : '';

    card.innerHTML = `
      <div class="project-image cyber-project-image">
        <img src="${cProj.image}" alt="${escapeText(langData.title)}" loading="lazy">
        <span class="cyber-card-badge"><i class="fas fa-shield-halved"></i> ${escapeText(cProj.badge)}</span>${cProj.caseStudyUrl ? `\n        <a href="${escapeText(cProj.caseStudyUrl)}" class="cyber-casestudy-pill" target="_blank" rel="noopener noreferrer" title="${escapeText(translations[currentLang]?.viewFullCaseStudy || 'Case Study Interativo Completo')}"><i class="fas fa-arrow-up-right-from-square"></i> Case Study</a>` : ''}
      </div>
      <div class="project-body">
        <h3>${escapeText(langData.title)}</h3>
        <p>${escapeText(langData.shortDesc)}</p>
        <div class="project-mini-tags">${previewTags}${extraCount}</div>
        <div class="project-footer">
          <button type="button" class="btn btn-primary btn-cyber-dossier" data-cyber-id="${cProj.id}">
            <i class="fas fa-eye"></i> <span data-key="viewProject">Ver Projeto</span>
          </button>
          <button type="button" class="btn btn-outline btn-cyber-details" data-cyber-id="${cProj.id}">
            <i class="fas fa-project-diagram"></i> <span data-key="cyberDemoBtn">${escapeText(translations[currentLang]?.cyberDemoBtn || 'Fluxograma & Demo Interativa')}</span>
          </button>
        </div>
      </div>
    `;
    return card;
  }

  function renderCyberShowcaseGrid(track = 'all') {
    if (!cyberProjectsGrid) return;
    cyberProjectsGrid.innerHTML = '';
    const currentLang = localStorage.getItem('language') || 'pt-br';
    const currentTranslations = translations[currentLang] || translations['pt-br'];

    cyberProjectsData.forEach((cProj) => {
      if (track === 'all' || cProj.track === track) {
        const card = createCyberProjectCard(cProj, currentLang);
        card.querySelectorAll('[data-key]').forEach(el => {
          const k = el.getAttribute('data-key');
          if (currentTranslations[k]) el.textContent = currentTranslations[k];
        });
        cyberProjectsGrid.appendChild(card);
      }
    });
  }

  function openCyberShowcaseModal() {
    if (!cyberShowcaseOverlay) return;
    renderCyberShowcaseGrid('all');
    document.querySelectorAll('.cyber-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-cyber-track') === 'all');
    });
    cyberShowcaseOverlay.classList.add('is-open');
    cyberShowcaseOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('calc-no-scroll');
  }

  function closeCyberShowcaseModal() {
    if (!cyberShowcaseOverlay) return;
    cyberShowcaseOverlay.classList.remove('is-open');
    cyberShowcaseOverlay.setAttribute('aria-hidden', 'true');
    if (!projectDetailsOverlay?.classList.contains('is-open') && !calcOverlay?.classList.contains('is-open')) {
      document.body.classList.remove('calc-no-scroll');
    }
  }

  document.querySelectorAll('.cyber-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.cyber-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderCyberShowcaseGrid(btn.getAttribute('data-cyber-track'));
    });
  });

  if (cyberShowcaseCloseBtn) {
    cyberShowcaseCloseBtn.addEventListener('click', closeCyberShowcaseModal);
  }
  if (cyberShowcaseOverlay) {
    cyberShowcaseOverlay.addEventListener('click', (e) => {
      if (e.target === cyberShowcaseOverlay) closeCyberShowcaseModal();
    });
  }

  function openProjectDetailsModal(projectKey) {
    if (!projectDetailsOverlay) return;
    const currentLang = localStorage.getItem('language') || 'pt-br';
    const t = translations[currentLang] || translations['pt-br'];
    const proj = projectsData.find(p => p.key === Number(projectKey));
    const details = projectTechDetails[Number(projectKey)];
    if (!proj || !details) return;

    activeDetailsContext = { type: 'project', key: Number(projectKey) };
    const langDetails = details[currentLang] || details['pt-br'];
    const title = t[`proj${proj.key}Title`] || `Projeto ${proj.key}`;
    const desc = t[`proj${proj.key}Desc`] || '';

    if (detailsModalIcon) detailsModalIcon.innerHTML = '<i class="fas fa-laptop-code"></i>';
    if (detailsModalCategory) detailsModalCategory.textContent = langDetails.category;
    if (detailsModalTitle) detailsModalTitle.textContent = title;

    const stackBadges = (details.stack || []).map(tech => `<span class="details-stack-pill"><i class="fas fa-check-circle"></i> ${escapeText(tech)}</span>`).join('');
    const highlightsList = (langDetails.highlights || []).map(item => `<li><i class="fas fa-angle-right"></i> <span>${escapeText(item)}</span></li>`).join('');

    detailsModalBody.innerHTML = `
      <p class="details-lead-desc">${escapeText(desc)}</p>

      <div class="details-section-block">
        <h4><i class="fas fa-microchip"></i> ${escapeText(t.detailsModalStackTitle)}</h4>
        <div class="details-stack-grid">${stackBadges}</div>
      </div>

      <div class="details-section-block">
        <h4><i class="fas fa-sitemap"></i> ${escapeText(t.detailsModalArchTitle)}</h4>
        <p class="details-arch-text">${escapeText(langDetails.architecture)}</p>
      </div>

      <div class="details-section-block">
        <h4><i class="fas fa-bolt"></i> ${escapeText(t.detailsModalHighlightsTitle)}</h4>
        <ul class="details-highlights-list">${highlightsList}</ul>
      </div>

      <div class="details-modal-footer">
        <a href="${proj.link}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
          <i class="fas fa-external-link-alt"></i> ${escapeText(t.viewProject)}
        </a>
      </div>
    `;

    projectDetailsOverlay.classList.add('is-open');
    projectDetailsOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('calc-no-scroll');
  }

  function openCyberDetailsModal(cyberId, mode = 'dossier') {
    if (!projectDetailsOverlay) return;
    const currentLang = localStorage.getItem('language') || 'pt-br';
    const t = translations[currentLang] || translations['pt-br'];
    const cProj = cyberProjectsData.find(c => c.id === cyberId);
    if (!cProj) return;

    activeDetailsContext = { type: 'cyber', id: cyberId, mode };
    const langData = cProj[currentLang] || cProj['pt-br'];

    const stackBadges = (cProj.stack || []).map(tech => `<span class="details-stack-pill cyber-stack-pill"><i class="fas fa-terminal"></i> ${escapeText(tech)}</span>`).join('');

    const labels = {
      'pt-br': {
        stepTitle: 'Solução Técnica & O que foi executado',
        statusBadge: 'Projeto de Engenharia de Segurança Concluído & Validado',
        switchToDetails: 'Ver Fluxograma Animado & Arquitetura',
        switchToProject: 'Voltar à Apresentação do Projeto',
        labTitle: 'Fluxograma Explicativo Animado & Arquitetura',
        labBadge: 'Simulação Interativa em Tempo Real'
      },
      'en': {
        stepTitle: 'Technical Solution & Execution Steps',
        statusBadge: 'Security Engineering Project Completed & Validated',
        switchToDetails: 'View Animated Flowchart & Architecture',
        switchToProject: 'Back to Project Presentation',
        labTitle: 'Animated Explanatory Flowchart & Architecture',
        labBadge: 'Real-Time Interactive Simulation'
      },
      'es': {
        stepTitle: 'Solución Técnica y Pasos de Ejecución',
        statusBadge: 'Proyecto de Ingeniería de Seguridad Completado y Validado',
        switchToDetails: 'Ver Diagrama Animado y Arquitectura',
        switchToProject: 'Volver a la Presentación del Proyecto',
        labTitle: 'Diagrama Explicativo Animado y Arquitectura',
        labBadge: 'Simulación Interactiva en Tiempo Real'
      }
    }[currentLang] || {
      stepTitle: 'Solução Técnica & O que foi executado',
      statusBadge: 'Projeto de Engenharia de Segurança Concluído & Validado',
      switchToDetails: 'Ver Fluxograma Animado & Arquitetura',
      switchToProject: 'Voltar à Apresentação do Projeto',
      labTitle: 'Fluxograma Explicativo Animado & Arquitetura',
      labBadge: 'Simulação Interativa em Tempo Real'
    };

    const caseStudyBtnHtml = cProj.caseStudyUrl
      ? `<a href="${escapeText(cProj.caseStudyUrl)}" class="btn btn-primary btn-cyber-casestudy" target="_blank" rel="noopener noreferrer">
           <i class="fas fa-arrow-up-right-from-square"></i> ${escapeText(t.viewFullCaseStudy || 'Case Study Interativo Completo')}
         </a>`
      : '';

    if (mode === 'details') {
      // MODO 2: Fluxograma Explicativo Animado + Arquitetura Técnica
      if (detailsModalIcon) detailsModalIcon.innerHTML = '<i class="fas fa-project-diagram"></i>';
      if (detailsModalCategory) detailsModalCategory.textContent = `${labels.labTitle} • ${cProj.badge}`;
      if (detailsModalTitle) detailsModalTitle.textContent = langData.title;

      const labHtml = getCyberInteractiveLabHtml(cProj.id, currentLang);

      detailsModalBody.innerHTML = `
        <p class="details-lead-desc cyber-lead-desc">${escapeText(langData.shortDesc)}</p>

        ${labHtml}

        <div class="details-section-block">
          <h4><i class="fas fa-microchip"></i> ${escapeText(t.detailsModalStackTitle)}</h4>
          <div class="details-stack-grid">${stackBadges}</div>
        </div>

        <div class="details-section-block">
          <h4><i class="fas fa-network-wired"></i> ${escapeText(t.detailsModalArchTitle)}</h4>
          <p class="details-arch-text">${escapeText(langData.architecture)}</p>
        </div>

        <div class="details-modal-footer">
          ${caseStudyBtnHtml}
          <button type="button" class="btn btn-outline btn-cyber-dossier" data-cyber-id="${cProj.id}">
            <i class="fas fa-arrow-left"></i> ${escapeText(labels.switchToProject)}
          </button>
        </div>
      `;

      attachCyberLabEvents(cProj.id, currentLang);
    } else {
      // MODO 1 (Botão "Ver Projeto"): Apresentação Visual Clara, Contextualizada e Profissional
      if (detailsModalIcon) detailsModalIcon.innerHTML = '<i class="fas fa-shield-halved"></i>';
      if (detailsModalCategory) detailsModalCategory.textContent = cProj.badge;
      if (detailsModalTitle) detailsModalTitle.textContent = langData.title;

      const stepsCards = (langData.highlights || []).map((item, idx) => `
        <div class="cyber-step-card">
          <span class="cyber-step-num">0${idx + 1}</span>
          <p>${escapeText(item)}</p>
        </div>
      `).join('');

      detailsModalBody.innerHTML = `
        <p class="details-lead-desc cyber-lead-desc">${escapeText(langData.shortDesc)}</p>

        <div class="details-section-block">
          <h4><i class="fas fa-bullseye"></i> ${escapeText(t.detailsModalScenarioTitle)}</h4>
          <p class="details-arch-text">${escapeText(langData.scenario)}</p>
        </div>

        <div class="details-section-block">
          <h4><i class="fas fa-list-check"></i> ${escapeText(labels.stepTitle)}</h4>
          <div class="cyber-steps-grid">${stepsCards}</div>
        </div>

        <div class="details-section-block">
          <h4><i class="fas fa-microchip"></i> ${escapeText(t.detailsModalStackTitle)}</h4>
          <div class="details-stack-grid">${stackBadges}</div>
        </div>

        <div class="cyber-metrics-banner">
          <i class="fas fa-award"></i>
          <div>
            <strong>${escapeText(t.detailsModalMetricsTitle)}:</strong>
            <span>${escapeText(langData.metrics)}</span>
          </div>
        </div>

        <div class="cyber-status-badge">
          <i class="fas fa-shield-halved"></i>
          <span>${escapeText(labels.statusBadge)}</span>
        </div>

        <div class="details-modal-footer">
          ${caseStudyBtnHtml}
          <button type="button" class="btn btn-outline btn-cyber-details" data-cyber-id="${cProj.id}">
            <i class="fas fa-project-diagram"></i> ${escapeText(labels.switchToDetails)}
          </button>
        </div>
      `;
    }

    projectDetailsOverlay.classList.add('is-open');
    projectDetailsOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('calc-no-scroll');
  }

  function closeProjectDetailsModal() {
    if (!projectDetailsOverlay) return;
    projectDetailsOverlay.classList.remove('is-open');
    projectDetailsOverlay.setAttribute('aria-hidden', 'true');
    activeDetailsContext = null;
    if (!cyberShowcaseOverlay?.classList.contains('is-open') && !calcOverlay?.classList.contains('is-open')) {
      document.body.classList.remove('calc-no-scroll');
    }
  }

  function refreshOpenDetailsModal() {
    if (!activeDetailsContext || !projectDetailsOverlay?.classList.contains('is-open')) return;
    if (activeDetailsContext.type === 'project') {
      openProjectDetailsModal(activeDetailsContext.key);
    } else if (activeDetailsContext.type === 'cyber') {
      openCyberDetailsModal(activeDetailsContext.id, activeDetailsContext.mode);
    }
  }

  if (detailsModalCloseBtn) {
    detailsModalCloseBtn.addEventListener('click', closeProjectDetailsModal);
  }
  if (projectDetailsOverlay) {
    projectDetailsOverlay.addEventListener('click', (e) => {
      if (e.target === projectDetailsOverlay) closeProjectDetailsModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (projectDetailsOverlay?.classList.contains('is-open')) {
        closeProjectDetailsModal();
      } else if (cyberShowcaseOverlay?.classList.contains('is-open')) {
        closeCyberShowcaseModal();
      }
    }
  });

  document.addEventListener('click', (e) => {
    const detailsBtn = e.target.closest('.btn-project-details');
    if (detailsBtn) {
      e.preventDefault();
      openProjectDetailsModal(detailsBtn.getAttribute('data-project-key'));
      return;
    }

    const cyberDossierBtn = e.target.closest('.btn-cyber-dossier');
    if (cyberDossierBtn) {
      e.preventDefault();
      openCyberDetailsModal(cyberDossierBtn.getAttribute('data-cyber-id'), 'dossier');
      return;
    }

    const cyberDetailsBtn = e.target.closest('.btn-cyber-details');
    if (cyberDetailsBtn) {
      e.preventDefault();
      openCyberDetailsModal(cyberDetailsBtn.getAttribute('data-cyber-id'), 'details');
      return;
    }

    const cyberHubTrigger = e.target.closest('.cyber-hub-open-trigger');
    if (cyberHubTrigger) {
      e.preventDefault();
      openCyberShowcaseModal();
    }
  });

  const renderProjects = (filter) => {
    if (!projectsContainer) return;
    projectsContainer.innerHTML = '';
    const currentLang = localStorage.getItem('language') || 'pt-br';

    let delay = 0;

    // Card Hub Especial de Cibersegurança & DevSecOps (exibido em 'all' e 'cyber')
    if (filter === 'all' || filter === 'cyber') {
      const hubCard = document.createElement('div');
      hubCard.className = 'project-card cyber-hub-card';
      hubCard.setAttribute('data-aos', 'fade-up');
      hubCard.innerHTML = `
        <div class="project-image cyber-hub-image cyber-hub-open-trigger" role="button" tabindex="0">
          <img src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=900" alt="Cybersecurity & DevSecOps Hub" loading="lazy">
          <span class="cyber-hub-badge"><i class="fas fa-shield-halved"></i> <span data-key="cyberHubBadge">12 Projetos & Laboratórios</span></span>
        </div>
        <div class="project-body">
          <h3 data-key="cyberHubTitle">Hub de Cibersegurança, Forense & DevSecOps</h3>
          <p data-key="cyberHubDesc"></p>
          <div class="project-mini-tags">
            <span class="tech-tag-mini">DevSecOps CI/CD</span>
            <span class="tech-tag-mini">TLS 1.3 & mTLS</span>
            <span class="tech-tag-mini">Purple Team / MITRE</span>
            <span class="tech-tag-mini">VeraCrypt Forensics</span>
            <span class="tech-tag-mini">OWASP ZAP / Lynis</span>
          </div>
          <div class="project-footer">
            <button type="button" class="btn btn-primary cyber-hub-open-trigger" style="width: 100%; justify-content: center;">
              <i class="fas fa-shield-halved"></i> <span data-key="cyberHubBtn">Acessar Projetos de Cibersegurança (12)</span>
            </button>
          </div>
        </div>
      `;
      projectsContainer.appendChild(hubCard);
    }

    // Quando o filtro 'cyber' está ativo, renderiza também os 12 projetos de Cibersegurança diretamente na grade
    if (filter === 'cyber') {
      cyberProjectsData.forEach((cProj) => {
        const card = createCyberProjectCard(cProj, currentLang);
        card.setAttribute('data-aos', 'fade-up');
        projectsContainer.appendChild(card);
      });
    } else {
      projectsData.forEach((proj) => {
        const matchesFilter = filter === 'all' || (Array.isArray(proj.category) ? proj.category.includes(filter) : proj.category === filter);
        if (matchesFilter) {
          const div = document.createElement('div');
          div.className = `project-card${proj.featured ? ' project-card-featured' : ''}`;
          div.setAttribute('data-aos', 'fade-up');
          if (delay > 0) div.setAttribute('data-aos-delay', delay.toString());
          delay += 100;
          if (delay > 200) delay = 0;

          const details = projectTechDetails[proj.key];
          const previewTags = details && details.stack
            ? `<div class="project-mini-tags">${details.stack.slice(0, 3).map(t => `<span class="tech-tag-mini">${escapeText(t)}</span>`).join('')}${details.stack.length > 3 ? `<span class="tech-tag-mini">+${details.stack.length - 3}</span>` : ''}</div>`
            : '';

          div.innerHTML = `
            <div class="project-image">
              <img src="${proj.image}" alt="Projeto ${proj.key}" loading="lazy">
              ${proj.badgeKey ? `<span class="project-card-badge"><i class="${escapeText(proj.badgeIcon || 'fas fa-star')}"></i> <span data-key="${escapeText(proj.badgeKey)}">${escapeText(proj.badgeDefault || 'Destaque')}</span></span>` : ''}
            </div>
            <div class="project-body">
              <h3 data-key="proj${proj.key}Title"></h3>
              <p data-key="proj${proj.key}Desc"></p>
              ${previewTags}
              <div class="project-footer">
                <a href="${proj.link}" class="btn btn-primary" data-key="viewProject" target="_blank" rel="noopener noreferrer"></a>
                <button type="button" class="btn btn-outline btn-project-details" data-project-key="${proj.key}" data-key="viewDetails"></button>
              </div>
            </div>
          `;
          if (typeof gsap !== 'undefined') {
            gsap.fromTo(div,
              { opacity: 0, y: 30 },
              { opacity: 1, y: 0, duration: 0.6, delay: (delay / 100) * 0.1, ease: "power2.out" }
            );
          }
          projectsContainer.appendChild(div);
        }
      });
    }

    applyLanguageToDOM(currentLang);
  };

  if (projectsContainer) {
    renderProjects('all');
  }

  const projectFilterBtns = document.querySelectorAll('.filter-btn');
  projectFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      projectFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      renderProjects(filter);
    });
  });

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const submitBtn = this.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Enviando...';
      submitBtn.disabled = true;

      const formData = new FormData(this);
      const data = Object.fromEntries(formData.entries());

      fetch(this.action, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })
        .then(async response => {
          if (response.ok) {
            alert('Mensagem enviada com sucesso! Obrigado pelo contato.');
            this.reset();
          } else {
            const errData = await response.json().catch(() => ({}));
            alert(errData.error || 'Ocorreu um erro ao enviar. Tente novamente mais tarde.');
          }
        })
        .catch(error => {
          console.error('Error:', error);
          alert('Ocorreu um erro ao enviar. Verifique sua conexão e tente novamente.');
        })
        .finally(() => {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
        });
    });
  }

  if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll(".skill-card"), {
      max: 15,
      speed: 400,
      glare: true,
      "max-glare": 0.2,
      perspective: 1000,
      scale: 1.05
    });
  }

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    gsap.to(".about-image-container", {
      y: 50,
      ease: "none",
      scrollTrigger: {
        trigger: "#about",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });

    gsap.to(".about-info", {
      y: -30,
      ease: "none",
      scrollTrigger: {
        trigger: "#about",
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });

    gsap.fromTo(".about-p", 
      { opacity: 0.3 },
      {
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: "#about",
          start: "top center",
          end: "center center",
          scrub: true
        }
      }
    );
  }

  function formatCurrency(value, lang) {
    if (lang === 'pt-br') {
      return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    return value.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
  }

  function getOptionName(input) {
    const parent = input.closest('.calc-option');
    if (!parent) return '';
    const nameEl = parent.querySelector('.calc-opt-name');
    return nameEl ? nameEl.textContent.trim() : '';
  }

  function updateCalculatorUI(lang) {
    if (!calcOverlay) return;
    const currentLang = lang || localStorage.getItem('language') || 'pt-br';
    const isBrl = (currentLang === 'pt-br');

    calcOverlay.querySelectorAll('.calc-badge-price').forEach(badge => {
      const priceBrl = badge.getAttribute('data-price-brl');
      const priceEur = badge.getAttribute('data-price-eur');
      if (!priceBrl) return;

      const input = badge.closest('.calc-option')?.querySelector('input');
      const isInfra = input && input.classList.contains('calc-input-infra');
      const isRadioBase = input && input.type === 'radio' && input.name === 'calc_project_type';

      const formattedVal = isBrl 
        ? `R$ ${parseInt(priceBrl, 10).toLocaleString('pt-BR')}` 
        : `€ ${parseInt(priceEur, 10)}`;

      if (isRadioBase) {
        if (currentLang === 'pt-br') badge.textContent = `a partir de ${formattedVal}`;
        else if (currentLang === 'en') badge.textContent = `from ${formattedVal}`;
        else badge.textContent = `a partir de ${formattedVal}`;
      } else if (isInfra) {
        if (currentLang === 'pt-br') badge.textContent = `+ ${formattedVal}/ano`;
        else if (currentLang === 'en') badge.textContent = `+ ${formattedVal}/year`;
        else badge.textContent = `+ ${formattedVal}/año`;
      } else {
        badge.textContent = `+ ${formattedVal}`;
      }
    });

    if (calcTargetNumber && !calcTargetNumber.dataset?.userChanged) {
      if (currentLang === 'pt-br') {
        calcTargetNumber.value = '5571991338859';
      } else {
        calcTargetNumber.value = '34603370153';
      }
    }

    calculateTotal(currentLang);
  }

  function calculateTotal(lang) {
    if (!calcOverlay) return;
    const currentLang = lang || localStorage.getItem('language') || 'pt-br';
    const isBrl = (currentLang === 'pt-br');

    let devBase = 0;
    let infraTotal = 0;

    calcOverlay.querySelectorAll('.calc-input-dev:checked').forEach(input => {
      const val = isBrl ? parseFloat(input.value) : parseFloat(input.getAttribute('data-eur') || input.value);
      devBase += isNaN(val) ? 0 : val;
    });

    calcOverlay.querySelectorAll('.calc-input-infra:checked').forEach(input => {
      const val = isBrl ? parseFloat(input.value) : parseFloat(input.getAttribute('data-eur') || input.value);
      infraTotal += isNaN(val) ? 0 : val;
    });

    const prazoEl = calcOverlay.querySelector('.calc-input-prazo:checked');
    const multiplier = prazoEl ? parseFloat(prazoEl.value) : 1;
    const devTotal = Math.round(devBase * multiplier);

    if (calcResInfra) calcResInfra.textContent = formatCurrency(infraTotal, currentLang);
    if (calcResDev) calcResDev.textContent = formatCurrency(devTotal, currentLang);

    updateWhatsAppLink(infraTotal, devTotal, currentLang);
  }

  function updateWhatsAppLink(infraTotal, devTotal, lang) {
    if (!calcWhatsBtn || !calcOverlay) return;
    const currentLang = lang || localStorage.getItem('language') || 'pt-br';
    const targetNumber = calcTargetNumber ? calcTargetNumber.value : '5571991338859';

    const projectTypeEl = calcOverlay.querySelector('.calc-input-dev[type="radio"]:checked');
    const projectTypeName = projectTypeEl ? getOptionName(projectTypeEl) : '';

    const extraFeatures = [];
    calcOverlay.querySelectorAll('.calc-input-dev[type="checkbox"]:checked').forEach(el => {
      extraFeatures.push(getOptionName(el));
    });

    const infraItems = [];
    calcOverlay.querySelectorAll('.calc-input-infra:checked').forEach(el => {
      infraItems.push(getOptionName(el));
    });

    const prazoEl = calcOverlay.querySelector('.calc-input-prazo:checked');
    const prazoName = prazoEl ? getOptionName(prazoEl) : '';

    let message = '';
    const formattedDev = formatCurrency(devTotal, currentLang);
    const formattedInfra = formatCurrency(infraTotal, currentLang);

    if (currentLang === 'pt-br') {
      message = `Olá Leo! Realizei uma simulação de projeto pelo seu portfólio:\n\n` +
        `📌 *Tipo de Projeto:*\n- ${projectTypeName}\n\n` +
        (extraFeatures.length ? `✨ *Recursos Extras:*\n${extraFeatures.map(f => `- ${f}`).join('\n')}\n\n` : '') +
        (infraItems.length ? `⚙️ *Infraestrutura (Anual):*\n${infraItems.map(i => `- ${i}`).join('\n')}\n\n` : '') +
        `⏱️ *Prazo Desejado:* ${prazoName}\n\n` +
        `💰 *Estimativa Base:*\n` +
        `- Desenvolvimento: a partir de ${formattedDev}\n` +
        `- Infraestrutura anual: ${formattedInfra}\n\n` +
        `Gostaria de agendar uma conversa para detalharmos o escopo e darmos início!`;
    } else if (currentLang === 'es') {
      message = `¡Hola Leo! He realizado una simulación de proyecto en tu portafolio:\n\n` +
        `📌 *Tipo de Proyecto:*\n- ${projectTypeName}\n\n` +
        (extraFeatures.length ? `✨ *Recursos Adicionales:*\n${extraFeatures.map(f => `- ${f}`).join('\n')}\n\n` : '') +
        (infraItems.length ? `⚙️ *Infraestructura (Anual):*\n${infraItems.map(i => `- ${i}`).join('\n')}\n\n` : '') +
        `⏱️ *Plazo Deseado:* ${prazoName}\n\n` +
        `💰 *Estimación Base:*\n` +
        `- Desarrollo: a partir de ${formattedDev}\n` +
        `- Infraestructura anual: ${formattedInfra}\n\n` +
        `¡Me gustaría agendar una reunión breve para afinar los detalles técnicos!`;
    } else {
      message = `Hi Leo! I just configured a project estimate on your portfolio:\n\n` +
        `📌 *Project Type:*\n- ${projectTypeName}\n\n` +
        (extraFeatures.length ? `✨ *Extra Features:*\n${extraFeatures.map(f => `- ${f}`).join('\n')}\n\n` : '') +
        (infraItems.length ? `⚙️ *Infrastructure (Annual):*\n${infraItems.map(i => `- ${i}`).join('\n')}\n\n` : '') +
        `⏱️ *Timeline:* ${prazoName}\n\n` +
        `💰 *Base Estimate:*\n` +
        `- Development: from ${formattedDev}\n` +
        `- Annual Infrastructure: ${formattedInfra}\n\n` +
        `I'd like to schedule a quick chat to discuss technical details and get started!`;
    }

    calcWhatsBtn.href = `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
  }

  function openCalcModal() {
    if (!calcOverlay) return;
    calcLastFocus = document.activeElement;
    calcOverlay.classList.add('is-open');
    calcOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('calc-no-scroll');
    if (calcCloseBtn) calcCloseBtn.focus();
    updateCalculatorUI();
    document.addEventListener('keydown', handleCalcKeydown);
  }

  function closeCalcModal() {
    if (!calcOverlay) return;
    calcOverlay.classList.remove('is-open');
    calcOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('calc-no-scroll');
    document.removeEventListener('keydown', handleCalcKeydown);
    if (calcLastFocus && typeof calcLastFocus.focus === 'function') {
      calcLastFocus.focus();
    }
  }

  function handleCalcKeydown(e) {
    if (e.key === 'Escape') {
      closeCalcModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = calcOverlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  if (calcOpenBtn) calcOpenBtn.addEventListener('click', openCalcModal);
  if (calcCloseBtn) calcCloseBtn.addEventListener('click', closeCalcModal);
  if (calcOverlay) {
    calcOverlay.addEventListener('click', (e) => {
      if (e.target === calcOverlay) closeCalcModal();
    });
    calcOverlay.querySelectorAll('input').forEach(input => {
      input.addEventListener('change', () => calculateTotal());
    });
  }

  if (calcTargetNumber) {
    calcTargetNumber.addEventListener('change', () => {
      if (calcTargetNumber.dataset) calcTargetNumber.dataset.userChanged = 'true';
      calculateTotal();
    });
  }

  updateCalculatorUI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolio);
} else {
  initPortfolio();
}

