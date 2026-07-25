(function () {
  var STORAGE_KEY = "site-lang";
  var currentLang = "zh";

  var nav = document.getElementById("nav");
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  var langButtons = document.querySelectorAll(".lang-btn");
  var musicBtn = document.getElementById("musicBtn");
  var audio = null;
  var isPlaying = false;

  var lastScrollY = window.scrollY;
  var ticking = false;

  function calculateAge(birthday) {
    var birthDate = new Date(birthday);
    var today = new Date();
    var age = today.getFullYear() - birthDate.getFullYear();
    var monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  function updateAgeDisplay() {
    var dict = window.I18N[currentLang];
    if (!dict || !dict["about.birthday"]) return;
    var age = calculateAge(dict["about.birthday"]);
    var ageElements = document.querySelectorAll("[data-i18n=\"about.age.value\"]");
    ageElements.forEach(function(el) {
      el.textContent = age.toString();
    });
  }

  function detectLang() {
    var params = new URLSearchParams(window.location.search);
    var fromUrl = params.get("lang");
    if (fromUrl === "zh" || fromUrl === "en") return fromUrl;

    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "zh" || saved === "en") return saved;

    var browser = (navigator.language || "").toLowerCase();
    if (browser.startsWith("zh")) return "zh";
    return "en";
  }

  function setLanguage(lang) {
    if (!window.I18N || !window.I18N[lang]) return;
    currentLang = lang;

    var dict = window.I18N[lang];
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";

    document.title = dict["meta.title"];
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", dict["meta.description"]);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-alt");
      if (dict[key] !== undefined) el.setAttribute("alt", dict[key]);
    });

    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      var attr = el.getAttribute("data-i18n-attr");
      if (dict[key] !== undefined && attr) el.setAttribute(attr, dict[key]);
    });

    langButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    var heroName = document.querySelector(".hero-name");
    if (heroName && dict["hero.name"]) {
      heroName.setAttribute("data-text", dict["hero.name"]);
    }

    localStorage.setItem(STORAGE_KEY, lang);

    if (window.history.replaceState) {
      var url = new URL(window.location.href);
      url.searchParams.set("lang", lang);
      window.history.replaceState({}, "", url);
    }
  }

  function updateNavVisibility() {
    var scrollY = window.scrollY;
    
    if (scrollY > 100) {
      nav.classList.add("scrolled");
      
      if (scrollY > lastScrollY && scrollY > 200) {
        nav.classList.remove("pinned");
        nav.classList.add("unpinned");
      } else {
        nav.classList.remove("unpinned");
        nav.classList.add("pinned");
      }
    } else {
      nav.classList.remove("scrolled");
      nav.classList.remove("unpinned");
      nav.classList.add("pinned");
    }
    
    lastScrollY = scrollY;
    ticking = false;
  }

  function requestTick() {
    if (!ticking) {
      window.requestAnimationFrame(updateNavVisibility);
      ticking = true;
    }
  }

  langButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setLanguage(btn.getAttribute("data-lang"));
    });
  });

  window.addEventListener("scroll", requestTick, { passive: true });

  navToggle.addEventListener("click", function () {
    navLinks.classList.toggle("open");
    navToggle.classList.toggle("opened");
  });

  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("open");
      navToggle.classList.remove("opened");
    });
  });

  function initAudio() {
    if (!audio) {
      audio = new Audio("bjyy.mp3");
      audio.loop = true;
      audio.volume = 0.3;
      
      audio.addEventListener("ended", function() {
        audio.currentTime = 0;
        audio.play().catch(function() {});
      });
      
      audio.addEventListener("error", function(e) {
        console.error("Audio load error:", e);
        musicBtn.style.display = "none";
      });
    }
  }

  function toggleMusic() {
    initAudio();
    
    if (isPlaying) {
      audio.pause();
      musicBtn.classList.remove("playing");
      isPlaying = false;
    } else {
      audio.play().then(function() {
        musicBtn.classList.add("playing");
        isPlaying = true;
      }).catch(function() {
        musicBtn.classList.remove("playing");
        isPlaying = false;
      });
    }
  }

  musicBtn.addEventListener("click", toggleMusic);

  function initParticles() {
    var canvas = document.getElementById("particles");
    if (!canvas) return;
    
    var ctx = canvas.getContext("2d");
    var width, height;
    var particles = [];
    
    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    
    function createParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.5 + 0.2
      };
    }
    
    function animate() {
      ctx.clearRect(0, 0, width, height);
      
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        
        p.x += p.speedX;
        p.y += p.speedY;
        
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(212, 175, 55, " + p.opacity + ")";
        ctx.fill();
      }
      
      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var dx = particles[i].x - particles[j].x;
          var dy = particles[i].y - particles[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = "rgba(212, 175, 55, " + (0.1 * (1 - dist / 120)) + ")";
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      
      requestAnimationFrame(animate);
    }
    
    resize();
    for (var i = 0; i < 60; i++) {
      particles.push(createParticle());
    }
    animate();
    
    window.addEventListener("resize", resize);
  }

  function updateHeroNameText() {
    var heroName = document.querySelector(".hero-name");
    if (heroName) {
      var dict = window.I18N[currentLang];
      if (dict && dict["hero.name"]) {
        heroName.setAttribute("data-text", dict["hero.name"]);
      }
    }
  }

  initParticles();
  setLanguage(detectLang());
  updateHeroNameText();
  updateAgeDisplay();
})();