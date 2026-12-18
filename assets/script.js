/* ArJai · ДоСи — поведение сайта: анкета, WhatsApp-заявки, меню, клавиатура ДО–СИ, видео. */
(function () {
  "use strict";
  var SCRIPT_URL = document.currentScript ? document.currentScript.src : null;

  /* ===== НАСТРОЙКИ =====

     Основной номер — 8 707 653 62 50. Меняется только здесь. */
  var WA_PHONE = "77076536250";

  /* Google Apps Script в таблице «ArJai — афиша на сайте»: отдаёт афишу и принимает статистику посещений. */
  var ARJAI_API = "https://script.google.com/macros/s/AKfycbwB8ZJdHIuNXk5qFYsZPO2UkxU3fRlS_X5HpyecrMJOBE-Q_1Z-NJXejnzO7mcsIgo-/exec";

  /* Язык страницы: русская версия в корне, казахская — в папке kk/ */
  var LANG = (document.documentElement.lang || "ru").slice(0, 2) === "kk" ? "kk" : "ru";

  var MESSAGES = {
    ru: {
      lesson: "Здравствуйте! Хочу записаться на занятие в ArJai.",
      diagnostic: "Здравствуйте! Хочу пройти диагностику.",
      dosi: "Здравствуйте! Хочу получить программу ДоСи для педагогов.",
      repetitor: "Здравствуйте! Интересует курс «Успешный репетитор ДоСи».",
      school: "Здравствуйте! Я представляю музыкальный центр или студию. Хочу записаться на диагностику центра для внедрения ДоСи.",
      question: "Здравствуйте! У меня вопрос.",
      review: "Здравствуйте! Хочу оставить отзыв.",
      workshop: "Здравствуйте! Нужен ремонт или настройка инструмента.",
      studio: "Здравствуйте! Хочу записаться в студию звукозаписи."
    },
    kk: {
      lesson: "Сәлеметсіз бе! ArJai-да сабаққа жазылғым келеді.",
      diagnostic: "Сәлеметсіз бе! Диагностикадан өткім келеді.",
      dosi: "Сәлеметсіз бе! Педагогтерге арналған ДоСи бағдарламасын алғым келеді.",
      repetitor: "Сәлеметсіз бе! «Табысты репетитор ДоСи» курсы қызықтырады.",
      school: "Сәлеметсіз бе! Мен музыкалық орталықтың немесе студияның өкілімін. ДоСи-ді енгізу үшін орталық диагностикасына жазылғым келеді.",
      question: "Сәлеметсіз бе! Менің сұрағым бар.",
      review: "Сәлеметсіз бе! Пікір қалдырғым келеді.",
      workshop: "Сәлеметсіз бе! Аспапты жөндеу немесе баптау керек.",
      studio: "Сәлеметсіз бе! Дыбыс жазу студиясына жазылғым келеді."
    }
  }[LANG];

  var UI = {
    ru: { menu: "Меню", close: "Закрыть", video: "Видео", nameErr: "Напишите, как к вам обращаться.", hello: "Здравствуйте!", myName: "Меня зовут ", topic: "Тема: ", phone: "Мой телефон: " },
    kk: { menu: "Мәзір", close: "Жабу", video: "Бейне", nameErr: "Сізге қалай жүгінуге болатынын жазыңыз.", hello: "Сәлеметсіз бе!", myName: "Менің атым ", topic: "Тақырып: ", phone: "Телефоным: " }
  }[LANG];

  var IMG = function (id, w) { return "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=" + (w || 900) + "&q=75"; };
  var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var ICON_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var ICON_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

  function waLink(text) { return "https://wa.me/" + WA_PHONE + "?text=" + encodeURIComponent(text); }

  /* ===== Цены из Google Таблицы =====
     Сауле меняет цены на листе «Цены» (колонка «Цена»), сайт подставляет их везде:
     элементы <span data-price="код"> на страницах и {код} в текстах анкеты.
     Значения ниже — запасные, если таблица не ответила. Код в таблице = код здесь. */
  var Prices = (function () {
    var P = {
      lesson_offline_1: "10 000", lesson_online_1: "8 000", lesson_offline_2: "8 000", lesson_online_2: "6 000",
      abon_offline: "64 000", abon_online: "48 000", stage: "15 000",
      piano_tune: "20 000", guitar_full: "25 000", guitar_neck: "15 000", guitar_scale: "10 000",
      strings_all: "3 000", string_one: "500", guitar_consult: "2 000",
      rec_base: "10 000", rec_students: "10 000–15 000", rec_all: "25 000",
      dosi_mk: "25 000", dosi_course: "50 000"
    };
    var CACHE = "arjai-prices";
    /* «10000» → «10 000», «10000-15000» → «10 000–15 000», текст вроде «по запросу» — как есть */
    function fmt(v) {
      v = String(v == null ? "" : v).replace(/₸|тг\.?|тенге/gi, "").replace(/\s+/g, " ").trim();
      return v.replace(/\d[\d ]*\d|\d/g, function (n) { return n.replace(/ /g, "").replace(/\B(?=(\d{3})+(?!\d))/g, " "); })
              .replace(/\s*[-–—]\s*/g, "–");
    }
    function money(k) { var v = P[k]; return /\d/.test(v) ? v + " ₸" : v; }
    function fill(t) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return P[k] != null ? money(k) : m; }); }
    function apply() {
      document.querySelectorAll("[data-price]").forEach(function (el) {
        var k = el.getAttribute("data-price");
        if (P[k] == null) return;
        var v = el.hasAttribute("data-nocur") ? P[k] : money(k);
        /* data-from: «от 10 000 ₸», по-казахски «10 000 ₸-ден» */
        if (el.hasAttribute("data-from") && /\d/.test(P[k]) && !/^от\s/i.test(P[k])) v = LANG === "kk" ? v + "-ден" : "от " + v;
        el.textContent = v;
      });
    }
    function take(o) {
      if (!o) return false;
      var ch = false;
      Object.keys(o).forEach(function (k) { var v = fmt(o[k]); if (v && P[k] != null && P[k] !== v) { P[k] = v; ch = true; } });
      return ch;
    }
    try { take(JSON.parse(localStorage.getItem(CACHE) || "null")); } catch (e) { /* без памяти */ }
    function start() {
      apply();
      if (!ARJAI_API || !window.fetch) return;
      fetch(ARJAI_API + "?part=prices&t=" + Math.floor(Date.now() / 60000)).then(function (r) { return r.json(); }).then(function (o) {
        if (!o || !o.prices) return;
        try { localStorage.setItem(CACHE, JSON.stringify(o.prices)); } catch (e) { /* без памяти */ }
        if (take(o.prices)) apply();
      }).catch(function () { /* остаются цены со страницы */ });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
    return { fill: fill };
  })();

  /* ===== Статистика посещений =====
     Сколько людей зашло, сколько времени пробыли на сайте, как идут по анкете и за сколько оформляют заявку.
     События уходят в Apps Script и пишутся на лист «Статистика» в таблице афиши, итоги — на листе «Сводка».
     Без имён и телефонов: только случайные номера посетителя и визита.
     ?nostat=1 в адресе — больше не считать этот браузер (для Амира и Сауле), ?nostat=0 — снова считать. */
  var Stat = (function () {
    var off = { ev: function () {}, quizStart: function () {}, quizSecs: function () { return ""; } };
    var q = /[?&]nostat=([01])\b/.exec(location.search);
    try { if (q) localStorage.setItem("arjai-nostat", q[1]); if (localStorage.getItem("arjai-nostat") === "1") return off; } catch (e) { /* без памяти */ }
    if (!ARJAI_API || !navigator.sendBeacon || navigator.webdriver) return off;
    function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
    function store(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* без памяти */ } }
    function read(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
    var vid, isNew = false;
    try { vid = localStorage.getItem("arjai-vid"); if (!vid) { vid = rid(); localStorage.setItem("arjai-vid", vid); isNew = true; } } catch (e) { vid = "-"; }
    var sid = read("arjai-sid"), first = !sid;
    if (first) { sid = rid(); store("arjai-sid", sid); store("arjai-acc", "0"); }
    /* время считаем только пока вкладка на экране */
    var acc = +read("arjai-acc") || 0, since = document.visibilityState === "visible" ? Date.now() : 0;
    function secs() { return Math.round((acc + (since ? Date.now() - since : 0)) / 1000); }
    var ref = "";
    try { ref = document.referrer ? new URL(document.referrer).host : ""; } catch (e) { /* без адреса */ }
    if (ref === location.host) ref = "";
    var utm = (/[?&]utm_source=([^&]+)/.exec(location.search) || [])[1] || "";
    if (/instagram/i.test(ref + utm)) ref = ref || "instagram";
    /* ссылка с меткой ?utm_source=tiktok и т. п.: приложение не сообщило, откуда человек, берём из метки */
    if (!ref && utm) { try { ref = decodeURIComponent(utm); } catch (e) { ref = utm; } }
    var dev = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "телефон" : (/iPad|Tablet/i.test(navigator.userAgent) ? "планшет" : "компьютер");
    var page = location.pathname.replace(/^.*\//, "") || "index.html";
    if (LANG === "kk") page = "kk/" + page;
    function quizSecs() { var t = +read("arjai-qt") || 0; return t ? Math.round((Date.now() - t) / 1000) : ""; }
    function ev(name, det) {
      try {
        var body = JSON.stringify({ vid: vid, sid: sid, ev: name, det: det || "", page: page, s: secs(), q: quizSecs(), dev: dev, ref: first ? (ref || "прямой заход") : "", utm: decodeURIComponent(utm), lang: LANG, isNew: isNew && first });
        navigator.sendBeacon(ARJAI_API, new Blob([body], { type: "text/plain;charset=UTF-8" }));
      } catch (e) { /* статистика не должна мешать сайту */ }
    }
    function pause() {
      if (!since) return;
      acc += Date.now() - since; since = 0; store("arjai-acc", String(acc));
      ev("Время");
    }
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") pause(); else if (!since) since = Date.now();
    });
    window.addEventListener("pagehide", function () { if (since) { acc += Date.now() - since; since = 0; store("arjai-acc", String(acc)); } });
    setTimeout(function () { ev(first ? "Заход" : "Страница", first ? (isNew ? "новый посетитель" : "уже заходил раньше") : ""); }, 0);
    /* Instagram и Facebook часто закрывают страницу, не сообщая об уходе. Поэтому время отмечаем
       ещё и на 10-й, 30-й и 90-й секунде, иначе такие заходы выглядят как «0 секунд» */
    [10, 30, 90].forEach(function (t) { setTimeout(function () { if (since) ev("Время"); }, t * 1000); });
    return { ev: ev, quizSecs: quizSecs, quizStart: function () { store("arjai-qt", String(Date.now())); } };
  })();

  /* Черновые пометки для согласования: только по адресу с ?draft=1 */
  try {
    if (new URLSearchParams(location.search).get("draft") === "1") document.documentElement.classList.add("draft");
  } catch (e) { /* старые браузеры */ }

  /* ===== Язык: выбор при первом входе и переключатель в шапке =====
     Выбор запоминается в браузере. Ссылки на другую версию берутся из переключателя .lang-switch. */
  var LANG_KEY = "arjai-lang";
  function getLang() { try { return localStorage.getItem(LANG_KEY); } catch (e) { return null; } }
  function setLang(v) { try { localStorage.setItem(LANG_KEY, v); } catch (e) { /* без памяти */ } }
  function langHref(code) {
    var a = document.querySelector('.lang-switch a[hreflang="' + code + '"]');
    return a ? a.getAttribute("href") : null;
  }
  document.querySelectorAll(".lang-switch a").forEach(function (a) {
    a.addEventListener("click", function () { setLang(a.getAttribute("hreflang")); });
  });
  (function askLanguage() {
    var params = new URLSearchParams(location.search);
    var force = params.get("lang") === "ask";
    if (!force && (getLang() || navigator.webdriver || location.hash.indexOf("#quiz") === 0)) return;
    if (!document.querySelector(".lang-switch")) return;
    var prefersKk = (navigator.languages || [navigator.language || ""]).some(function (l) { return /^kk/i.test(l); });
    var d = document.createElement("dialog");
    d.className = "lang-dlg";
    d.setAttribute("aria-labelledby", "lang-title");
    d.innerHTML =
      '<div class="lang-inner">' +
      '<img class="arjai-logo" src="' + (SCRIPT_URL ? new URL("img/arjai-logo.png?v=3", SCRIPT_URL).href : "assets/img/arjai-logo.png?v=3") + '" alt="ArJai" width="111" height="72">' +
      '<h2 id="lang-title">Тілді таңдаңыз<br>Выберите язык</h2>' +
      '<p>Сайт қазақ және орыс тілдерінде · Сайт на казахском и русском</p>' +
      '<div class="lang-choices">' +
      '<button type="button" data-lang="kk" lang="kk"' + (prefersKk ? ' class="suggest"' : "") + '>Қазақша <span>KZ</span></button>' +
      '<button type="button" data-lang="ru" lang="ru"' + (!prefersKk ? ' class="suggest"' : "") + '>Русский <span>RU</span></button>' +
      "</div></div>";
    document.body.appendChild(d);
    d.addEventListener("cancel", function (e) { e.preventDefault(); });
    d.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lang]");
      if (!b) return;
      var code = b.getAttribute("data-lang");
      setLang(code);
      if (code === LANG) { d.close(); d.remove(); return; }
      var href = langHref(code);
      if (href) location.href = href + location.hash; else { d.close(); d.remove(); }
    });
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  })();


  /* Вступительный ролик на главной: быстрый монтаж настоящих фото студии (ритм, фортепиано, гитара, вокал, сцена),
     потом логотип и «занавес» уходит вверх. Один раз за визит; по клику или «Пропустить» — сразу сайт.
     ?intro=1 в адресе — показать ещё раз. */
  (function () {
    var sp = document.getElementById("splash");
    if (!sp) return;
    var force = /[?&]intro=1\b/.test(location.search);
    var seen = false;
    try { seen = sessionStorage.getItem("arjai-splash") === "1"; sessionStorage.setItem("arjai-splash", "1"); } catch (e) { /* без памяти */ }
    if (!force && (seen || navigator.webdriver || location.hash)) { sp.remove(); return; }
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var root = document.documentElement;
    var done = false, timers = [];
    root.classList.add("film-lock");
    function hide() {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      sp.classList.add("out");
      root.classList.remove("film-lock");
      setTimeout(function () { sp.remove(); }, 900);
    }
    sp.addEventListener("click", hide);
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { hide(); document.removeEventListener("keydown", k); } });

    var v = (window.innerWidth < 760 || window.matchMedia("(orientation: portrait)").matches) ? "m" : "d";
    function src(n) { return SCRIPT_URL ? new URL("img/intro/" + n + "-" + v + ".jpg", SCRIPT_URL).href : "assets/img/intro/" + n + "-" + v + ".jpg"; }
    var shots = [].slice.call(sp.querySelectorAll(".film-shot"));
    var end = sp.querySelector(".film-end");
    var loaded = {};
    /* номер фото берётся из data-n у кадра: порядок кадров задаётся в HTML, 6 — фон финала */
    var order = shots.map(function (el) { return +el.getAttribute("data-n"); });
    order.concat([6]).forEach(function (n, i) {
      var im = new Image();
      im.decoding = "async";
      im.onload = function () { loaded[n] = true; };
      im.src = src(n);
      im.alt = "";
      if (n === 6) { im.className = "film-bg"; end.insertBefore(im, end.firstChild); }
      else shots[i].insertBefore(im, shots[i].firstChild);
    });

    var SHOT = 620, END = 1500;
    function flash() {
      sp.classList.remove("flash");
      void sp.offsetWidth;
      sp.classList.add("flash");
    }
    function play(fast) {
      sp.classList.add("play");
      var t = 0;
      if (!fast) {
        shots.forEach(function (el, i) {
          timers.push(setTimeout(function () {
            if (i) shots[i - 1].classList.remove("on");
            if (loaded[order[i]] !== false) { el.classList.add("on"); flash(); }
          }, t));
          t += SHOT;
        });
      }
      timers.push(setTimeout(function () {
        shots.forEach(function (el) { el.classList.remove("on"); });
        end.classList.add("on");
        if (!fast) flash();
      }, t));
      sp.style.setProperty("--intro-total", (t + END) + "ms");
      timers.push(setTimeout(hide, t + END));
    }
    if (reduce) { play(true); return; }
    /* ждём первые кадры не дольше 1,2 с; на медленном интернете — сразу короткий финал с логотипом */
    var waited = 0;
    (function wait() {
      if (loaded[order[0]] && loaded[order[1]]) return play(false);
      if ((waited += 100) >= 1200) return play(true);
      timers.push(setTimeout(wait, 100));
    })();
  })();

  /* Ссылки data-wa ведут в WhatsApp с готовым текстом */
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.setAttribute("href", waLink(MESSAGES[a.getAttribute("data-wa")] || MESSAGES.question));
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener");
    a.addEventListener("click", function () { Stat.ev("Нажал WhatsApp", a.getAttribute("data-wa")); });
  });

  /* Мобильное меню */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? UI.close : UI.menu;
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.textContent = UI.menu; });
    });
  }

  /* Окно «Записаться» */
  var enroll = document.getElementById("enroll");
  document.querySelectorAll("[data-enroll]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      if (enroll && typeof enroll.showModal === "function") { e.preventDefault(); enroll.showModal(); }
    });
  });
  if (enroll) {
    enroll.addEventListener("click", function (e) {
      if (e.target === enroll || e.target.closest("[data-close]") || e.target.closest("a, [data-quiz]")) enroll.close();
    });
  }

  /* Вкладки отзывов */
  document.querySelectorAll("[role='tablist']").forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll("[role='tab']"));
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var next = e.key === "ArrowRight" ? tabs[(i + 1) % tabs.length] : e.key === "ArrowLeft" ? tabs[(i - 1 + tabs.length) % tabs.length] : null;
        if (next) { e.preventDefault(); select(next); next.focus(); }
      });
    });
  });

  /* Клавиатура ДО–СИ: настоящий рояль (Salamander Grand Piano, CC BY 3.0, Alexander Holm).
     Ноты лежат в assets/audio и подгружаются, только когда посетитель подводит курсор к клавишам. */
  var NOTE_FILES = ["do", "re", "mi", "fa", "sol", "la", "si"];
  var NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88];
  var audioCtx = null, buffers = [], loading = null;
  function ctx() {
    if (!audioCtx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) audioCtx = new AC(); }
    return audioCtx;
  }
  function loadNotes() {
    if (loading || !ctx() || !window.fetch || !SCRIPT_URL) return loading;
    loading = Promise.all(NOTE_FILES.map(function (n, i) {
      return fetch(new URL("audio/" + n + ".mp3", SCRIPT_URL).href)
        .then(function (r) { return r.arrayBuffer(); })
        .then(function (data) { return new Promise(function (res, rej) { audioCtx.decodeAudioData(data, res, rej); }); })
        .then(function (buf) { buffers[i] = buf; })
        .catch(function () { /* без этой ноты — сработает запасной звук */ });
    }));
    return loading;
  }
  function synth(freq) {
    var c = ctx(); if (!c) return;
    var now = c.currentTime, gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    gain.connect(c.destination);
    var o = c.createOscillator(); o.type = "triangle"; o.frequency.value = freq; o.connect(gain); o.start(now); o.stop(now + 1.5);
  }
  function playNote(i) {
    var c = ctx(); if (!c) return;
    if (c.state === "suspended") c.resume();
    if (!buffers[i]) {
      var p = loadNotes();
      if (p) p.then(function () { if (buffers[i]) playNote(i); else synth(NOTES[i]); }); else synth(NOTES[i]);
      return;
    }
    var src = c.createBufferSource(), g = c.createGain(), now = c.currentTime;
    src.buffer = buffers[i];
    g.gain.setValueAtTime(0.28, now);
    src.connect(g); g.connect(c.destination);
    src.start(now);
  }
  var keysBox = document.querySelector(".keys");
  if (keysBox) ["pointerenter", "touchstart", "focusin"].forEach(function (ev) { keysBox.addEventListener(ev, loadNotes, { once: true, passive: true }); });
  document.querySelectorAll(".key").forEach(function (key, i) {
    key.addEventListener("click", function () {
      playNote(i);
      key.classList.add("is-down");
      setTimeout(function () { key.classList.remove("is-down"); }, 180);
    });
  });

  /* Видео YouTube грузится только по нажатию */
  document.querySelectorAll(".video .play").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var frame = btn.closest(".frame");
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + btn.getAttribute("data-yt") + "?autoplay=1&rel=0";
      iframe.title = btn.getAttribute("aria-label") || UI.video;
      iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      iframe.allowFullscreen = true;
      frame.innerHTML = "";
      frame.appendChild(iframe);
    });
  });

  /* Форма в контактах → WhatsApp */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim(), err = form.querySelector(".error");
      if (!name) { err.textContent = UI.nameErr; form.elements.name.focus(); return; }
      err.textContent = "";
      var phone = form.elements.phone.value.trim(), msg = form.elements.message.value.trim();
      Stat.ev("Отправил заявку", "форма записи: " + form.elements.topic.value);
      window.open(waLink(UI.hello + " " + UI.myName + name + ".\n" + UI.topic + form.elements.topic.value + "." + (phone ? "\n" + UI.phone + phone + "." : "") + (msg ? "\n" + msg : "")), "_blank", "noopener");
    });
  }

  /* =================== АНКЕТА ===================
     Маршруты: ребёнок, взрослый, подготовка к сцене, мастерская, звукозапись (ArJai)
     и педагог школы, самозанятый педагог, владелец (ДоСи). В каждом вопросе есть «Другое»
     с полем для своего ответа. Ответы уходят в WhatsApp, затем показывается экран «Спасибо». */
  var T = {
    ru: {
      count: function (n, t) { return "Вопрос " + n + " из " + t; },
      other: "Другое", otherNote: "опишу своими словами", otherPh: "Опишите своими словами", next: "Далее",
      start: { title: "Что вас интересует?", sub: "Выберите нужную вам услугу.", arjai: "ArJai — музыкальные занятия для детей и взрослых", dosi: "ДоСи — система обучения", arjaiCap: "музыкальные занятия для детей и взрослых", dosiCap: "система обучения", learnTitle: "Кто будет учиться?", learnSub: "Выберите свой вариант, заполните анкету и получите в подарок музыкальную диагностику с индивидуальным планом обучения.",
        guide: { learn: ["Хочу учиться", "вокал, фортепиано, гитара, теория музыки, дирижирование, хор"], recording: ["Записать звук", "вокал и инструменты в студии"], workshop: ["Ремонт инструментов", "гитара, фортепиано, синтезатор"], staff: ["Я педагог музыкального центра или студии", "методика и пособия ДоСи"], teacher: ["Я репетитор", "курс «Успешный репетитор ДоСи»"], owner: ["Я руководитель музыкального центра", "единый стандарт для педагогов"] } },
      route: "Запрос", done: "Анкета пройдена", rec: "Ваша рекомендация", bonus: "За анкету — бесплатная диагностика",
      nameLabel: "Как к вам обращаться? (можно не заполнять)", namePh: "Например, Айгерим",
      sendSuffix: " в WhatsApp", again: "Пройти заново", sent: "Прошёл(ла) анкету на сайте:",
      routes: {
        kids: ["Занятия для ребёнка", "для родителей"], adult: ["Хочу учиться сам(а)", "взрослым — с нуля и с опытом"],
        stage: ["Подготовка к выступлению", "конкурсы, экзамены, поступление, кастинги"], workshop: ["Ремонт инструмента", "мастерская"],
        recording: ["Звукозапись", "вокал и инструменты"], staff: ["Я педагог музыкального центра или студии", "работаю в музыкальном центре или студии"],
        teacher: ["Я самозанятый педагог", "репетитор, веду своих учеников"], owner: ["Я руководитель музыкального центра или студии", "хочу единый стандарт для педагогов"],
        other: ["Другое", "опишу своими словами"]
      },
      steps: {
        dir: ["Предмет", "Выберите предмет обучения", "Выберите один предмет или опишите своими словами, если вас интересует другое или несколько предметов.", [["vocal", "Вокал", ""], ["piano", "Фортепиано / синтезатор", ""], ["guitar", "Гитара", "бас-гитара, укулеле"], ["theory", "Теория музыки", "сольфеджио, гармония, композиция"], ["conduct", "Дирижирование", ""], ["choir", "Хор", "пение в хоре"], ["help", "Помогите выбрать", "определим на диагностике"]]],
        ageKid: ["Возраст", "Сколько лет ребёнку?", "Программа строится под возраст.", [["k1", "3–6", "лет"], ["k2", "7–10", "лет"], ["k3", "11–14", "лет"], ["k4", "15–17", "лет"]]],
        needKid: ["Что важно", "Что сейчас важнее всего?", "Выберите пункт или опишите своими словами.", [["noresult", "Ребёнок занимается, а результата не видно", ""], ["interest", "Интерес к музыке пропадает", ""], ["admission", "Подготовить к поступлению в музыкальную школу или колледж, к конкурсу", ""], ["fear", "Ребёнок боится выступать", ""], ["talent", "Развитие и реализация способностей и талантов", ""], ["speech", "Задержка развития, заикание — исправить речь и дикцию", ""]]],
        style: ["Направление", "В каком направлении хотите развиваться?", "", [["pop", "Эстрадное", "современные жанры и стили исполнения"], ["acad", "Академическое", "классическая школа исполнения"], ["both", "Пока не знаю", "подскажем на диагностике"]]],
        program: ["Программа", "Какая программа вам ближе?", "Две программы ArJai — выберите свой темп.", [["tay", "«Тәй-тәй» — для начинающих", "пошагово: 2 раза в неделю, 8 месяцев"], ["samga", "«Самға» — интенсив", "ускоренный рост: 2–3 раза в неделю, 3 месяца"]]],
        level: ["Уровень", "С какого уровня начинаем?", "Подберём старт, чтобы было не скучно и не слишком сложно.", [["zero", "С нуля", "Никогда не занимался(ась) музыкой"], ["back", "Занимался(ась), но бросил(а)", "Хочу вернуться и не начинать заново"], ["now", "Занимаюсь сейчас", "Хочу расти быстрее и увереннее"], ["stage", "Уже выступаю", "Нужен следующий уровень"]]],
        needAdult: ["Что важно", "Что сейчас важнее всего для вас?", "Выберите пункт или опишите своими словами.", [["dream", "Давно мечтаю петь или играть", ""], ["alone", "Самому заниматься не получается", ""], ["ear", "Боюсь, что «нет слуха»", ""], ["quit", "Начинал(а), но терял(а) интерес и бросал(а)", ""], ["prep", "Хочу подготовиться к поступлению, выступлениям и конкурсам", ""]]],
        event: ["Событие", "К чему готовимся?", "Построим программу под ваше событие.", [["contest", "Конкурс", ""], ["admission", "Поступление", "подготовка к вступительным экзаменам в музыкальные учебные заведения"], ["exam", "Экзамен", ""], ["casting", "Кастинг", ""], ["concert", "Концерт или выступление", ""]]],
        age: ["Возраст", "Сколько лет ученику?", "Учим с 3 до 73 лет — программа строится под возраст.", [["a1", "3–6", "лет"], ["a2", "7–12", "лет"], ["a3", "13–17", "лет"], ["a4", "18–35", "лет"], ["a5", "36+", "лет"]]],
        format: ["Формат", "Как удобнее заниматься?", "Онлайн занимаются даже из других стран.", [["off", "Очно в Алматы", "Занятия в студии"], ["on", "Онлайн", "Из дома, из любого города"], ["unk", "Пока не знаю", "Подскажем на диагностике"]]],
        instrument: ["Инструмент", "Какой инструмент?", "", [["guitar", "Гитара", "классическая, акустическая, бас"], ["piano", "Фортепиано", ""], ["synth", "Синтезатор", ""]]],
        repair: ["Что нужно", "Что нужно сделать?", "", [["repair", "Ремонт", ""], ["tune", "Настройка", ""], ["strings", "Замена струн", ""], ["service", "Чистка и обслуживание", ""], ["choose", "Помочь выбрать инструмент", ""]]],
        recWhat: ["Запись", "Что записываем?", "", [["vocal", "Вокал", "голос под плюс или минус"], ["instr", "Инструмент", "инструмент под плюс или минус"], ["both", "Вокал и инструмент", ""]]],
        recStudent: ["Ученик ArJai", "Вы учитесь в ArJai?", "", [["yes", "Да, учусь", ""], ["no", "Нет", ""]]],
        exp: ["Опыт", "Какой у вас опыт преподавания?", "ДоСи подходит и новичкам, и опытным педагогам.", [["new", "Только начинаю", "Первые ученики или их пока нет"], ["mid", "От 1 до 5 лет", "Есть практика, хочется системы"], ["pro", "Больше 5 лет", "Хочу систематизировать опыт"]]],
        whom: ["Ученики", "Кого вы учите?", "Методика адаптируется под возраст учеников.", [["kids", "В основном детей", ""], ["teens", "Подростков", ""], ["adults", "Взрослых", ""], ["all", "Все возрасты", ""]]],
        needTeacher: ["Что важно", "Что сейчас важнее всего?", "Выберите пункт или опишите своими словами.", [["leave", "Ученики приходят и уходят", ""], ["explain", "Сложно объяснять материал разным детям", ""], ["system", "Нет единой системы уроков", ""], ["parents", "Сложно показывать родителям результат", ""], ["biz", "Хочется больше учеников и дохода", ""], ["grow", "Хочется стать сильнее как специалист", ""]]],
        fmtTeach: ["Формат", "Как удобнее учиться самому?", "Программа проходит в группе или индивидуально.", [["on", "Онлайн", "Из любого города"], ["off", "Очно в Алматы", "В студии ArJai"], ["unk", "Пока не знаю", "Обсудим вместе"]]],
        size: ["Педагогов", "Сколько педагогов в центре?", "От этого зависит формат внедрения.", [["s1", "до 5", "педагогов"], ["s2", "5–15", "педагогов"], ["s3", "15+", "педагогов"]]],
        needOwner: ["Задача", "Какая задача главная?", "Выберите пункт или опишите своими словами.", [["std", "Педагоги работают каждый по-своему — нет единого стандарта качества", ""], ["parents", "Родители не всегда видят результат", ""], ["churn", "Высокая текучесть учеников", ""], ["qa", "Сложно контролировать качество обучения педагогов", ""]]],
        fmtSchool: ["Формат", "Где удобнее обучать педагогов?", "", [["on", "Онлайн", "Вся команда из любой точки"], ["off", "Очно в Алматы", "Выезд или в студии"], ["mix", "Смешанный формат", "Часть онлайн, часть очно"]]],
        exp2: ["Опыт", "Сколько лет вы работаете в музыкальном образовании?", "", [["e1", "до 1", "года"], ["e2", "1–3", "года"], ["e3", "3–5", "лет"], ["e4", "5–10", "лет"], ["e5", "10+", "лет"]]],
        spec: ["Специальность", "Что вы в основном преподаёте?", "", [["vocal", "Вокал", ""], ["piano", "Фортепиано", ""], ["synth", "Синтезатор", ""], ["guitar", "Гитара", ""], ["ukulele", "Укулеле", ""], ["theory", "Теория музыки / сольфеджио", ""]]],
        studentsN: ["Учеников", "Сколько у вас учеников сейчас?", "", [["n1", "1–10", "учеников"], ["n2", "11–20", "учеников"], ["n3", "21–50", "учеников"], ["n4", "51–100", "учеников"], ["n5", "100+", "учеников"]]],
        rules: ["Единые требования", "Есть ли у вас единые требования к работе педагогов?", "", [["yes", "Да", ""], ["part", "Частично", ""], ["no", "Нет", ""]]],
        painsDosi: ["Проблемы", "Что сегодня самая большая проблема?", "Можно выбрать несколько вариантов.", [["nosys", "Нет единой пошаговой системы", ""], ["eachown", "Каждый педагог работает по-своему", ""], ["level", "Сложно определить уровень ученика на старте", ""], ["measure", "Сложно измерить результат обучения", ""], ["quit", "Ученики теряют интерес / прекращают обучение", ""], ["parents", "Родители не всегда видят результат", ""], ["control", "Сложно обучать и контролировать педагогов", ""], ["materials", "Не хватает готовых современных инструментов", ""], ["route", "Сложно выстроить индивидуальный маршрут ученика", ""], ["scale", "Сложно масштабировать деятельность студии", ""], ["tools", "Нужны новые инструменты для педагога", ""]]],
        dosiUse: ["Что полезно", "Что из ДоСи было бы для вас полезнее всего?", "Можно выбрать несколько вариантов.", [["diag", "Диагностика и запуск учеников", ""], ["system", "Готовая пошаговая система обучения учеников", ""], ["materials", "Методические материалы", ""], ["training", "Обучение педагогов", ""], ["cert", "Аттестация и сертификация педагогов", ""], ["routes", "Индивидуальные маршруты учеников", ""], ["criteria", "Критерии оценки результата", ""], ["quality", "Контроль качества обучения", ""], ["digital", "Цифровые инструменты / личный кабинет", ""], ["monitor", "Мониторинг динамики учеников", ""], ["grow", "Повышение профессионального уровня", ""], ["studio", "Помощь в систематизации работы студии", ""]]],
        nextStep: ["Следующий шаг", "Какой следующий шаг вам ближе?", "", [["info", "Получить информацию о ДоСи", ""], ["consult", "Пройти консультацию", ""], ["terms", "Обсудить условия сотрудничества", ""], ["contract", "Рассмотреть договор о сотрудничестве", ""], ["pilot", "Принять участие в пилотировании", ""], ["look", "Пока только ознакомиться", ""]]],
        otherOnly: ["Сообщение", "Расскажите, что вас интересует", "Напишите своими словами — ответим в WhatsApp.", []]
      },
      styleBy: {
        vocal: [["pop", "Эстрадное", "современные жанры и стили исполнения, постановка голоса и опоры, расширение диапазона, подбор репертуара, подготовка к выступлениям"], ["acad", "Академическое", "классическая школа вокального исполнительства, подготовка к поступлению и к конкурсам"]],
        piano: [["pop", "Современное и технологичное", "по системе без нот"], ["acad", "Академическое", "фортепианное исполнительство"]],
        guitar: [["pop", "Эстрадное", "современные жанры и стили исполнения"], ["acad", "Академическое", "классическая гитара"]]
      },
      levelAlt: { stage: ["stage", "Уже изучаю / занимаюсь", "нужен следующий уровень"] },
      levelConduct: [["zero", "С нуля — к вступительному экзамену на «Хоровое дирижирование»", "хочу подготовиться к поступлению"], ["zeroOrch", "С нуля — к вступительному экзамену на «Оркестровое дирижирование»", "хочу подготовиться к поступлению"], ["self", "Сам(а) занимался(ась), но не получается", ""], ["stage", "Уже изучаю / занимаюсь", "нужен следующий уровень"]],
      needAlt: { choir: { prep: ["prep", "Хочу выступать с хором", ""] }, theory: { dream: ["dream", "Давно мечтаю освоить основы теории музыки", ""] } },
      learn: {
        title: function (d) { return d + ": начнём с бесплатной диагностики"; },
        titleHelp: "Подберём направление на бесплатной диагностике",
        stageTitle: "Начинаем индивидуальную подготовку!",
        stagePts: ["Первый шаг — полная диагностика: ритм, слух, интонация, цели и задачи.", "Построим программу подготовки: постановка, техника, репертуар, уверенность на сцене.", "Подготовка к конкурсу, экзамену, поступлению или кастингу — {stage} за 60 минут (все материалы предоставляются)."],
        diag: "Первый шаг — бесплатная диагностика: ритм, слух, интонация, цели и ожидания.",
        prepConduct: "Построим программу под ваш запрос: репертуар и техника, уверенность на выступлении.",
        back: "Покажем, с какого места продолжить, чтобы не начинать всё заново.",
        zero: "Начинаем с нуля — слух и голос развиваются на занятиях.",
        stage: "Добавим подготовку к сцене — у студии больше 60 концертов с учениками.",
        prep: "Построим программу под ваш запрос: репертуар, голос и техника, уверенность на сцене.",
        speech: "Работу над речью и дикцией обсудим на диагностике — подберём занятия под задачу ребёнка.",
        fear: "Постепенно готовим к сцене — ученики выступают на концертах студии каждый сезон.",
        off: "Формат: очно в Алматы, индивидуально. Стоимость уточним после диагностики.",
        on: "Формат: онлайн, индивидуально. Стоимость уточним после диагностики.",
        unk: "Формат — очно в Алматы или онлайн — выберем вместе на диагностике.",
        stagePrice: "Подготовка к конкурсу, экзамену, поступлению или кастингу — {stage} за 60 минут.",
        styleP: function (t, d) { return "Направление: " + t + (d ? " — " + d : "") + "."; },
        tay: "Программа «Тәй-тәй»: пошаговый курс с нуля — 2 раза в неделю, 8 месяцев.",
        samga: "Программа «Самға»: интенсив для быстрого роста — 2–3 раза в неделю, 3 месяца.",
        cta: "Записаться на бесплатную диагностику", msg: "Хочу записаться на бесплатную диагностику.",
        alt: "Сразу записаться на занятие", altMsg: "Хочу записаться на занятие."
      },
      teach: {
        titleBiz: "Вам подойдёт курс «Успешный репетитор ДоСи»", title: "Вам подойдёт программа ДоСи для педагогов",
        diag: "Первый шаг — бесплатная консультация: определим ваши задачи и путь их решения.",
        modules: "Четыре модуля: диагностика вашей ситуации, пошаговая система повышения квалификации, практика с наглядными пособиями и современными инструментами, аттестация и сертификат.",
        materials: "Все пособия программы DoSi предоставляются во время обучения.",
        staff: "Единая логика обучающей системы от DoSi, которую легко применить в вашем центре или студии.",
        newbie: "Готовая логика обучающей системы от DoSi — с первых учеников.",
        pro: "Систематизируете опыт и вырастете в ценности как специалист.",
        biz: "Отдельный блок — как превратить знания в услугу, которая приводит учеников.",
        price: "Мастер-классы и интенсивы «Успешный репетитор ДоСи» — {dosi_mk} (90 минут). Полный курс для учителей: 5 блоков по 45 минут, практика, поддержка и сертификат — {dosi_course}.",
        fmt: { on: "Формат: онлайн, в группе или индивидуально.", off: "Формат: очно в Алматы, в группе или индивидуально.", unk: "Формат: онлайн или очно — подберём вместе." },
        cta: "Получить программу ДоСи", msg: "Хочу получить программу ДоСи.",
        more: "Подробнее о курсе", moreDosi: "Подробнее о ДоСи"
      },
      school: {
        title: "Внедрение ДоСи в ваш центр",
        path: "Путь: диагностика центра → обучение педагогов → внедрение → контроль → оценка результата.",
        goal: function (g) { return "Начнём с того, что для вас важнее всего: " + g + "."; },
        size: function (n) { return "Формат и стоимость рассчитаем после диагностики центра (" + n + ")."; },
        cta: "Записаться на диагностику центра", msg: "Я руководитель музыкального центра или студии, хочу записаться на диагностику центра для внедрения ДоСи.",
        more: "Подробнее для руководителей"
      },
      ws: {
        title: function (i) { return "Мастерская ArJai: " + i; }, titleAny: "Мастерская ArJai",
        guitar: "Гитара: ремонт, подбор и смена струн с настройкой — {guitar_full}. Отдельные работы: полная смена струн — {strings_all}, замена одной струны — {string_one}, настройка мензуры — {guitar_scale}, склейка грифа — {guitar_neck}.",
        piano: "Фортепиано: полная настройка — {piano_tune}.",
        synth: "Синтезаторы: диагностика, настройка и ремонт — цена по запросу.",
        choose: "Консультация по подбору гитары — {guitar_consult}.",
        exact: "Точную стоимость и сроки назовём, когда посмотрим инструмент.",
        cta: "Отправить заявку в мастерскую", msg: "Нужен ремонт или настройка инструмента.", more: "Цены мастерской"
      },
      rcd: {
        title: "Студия звукозаписи ArJai",
        student: "Для учеников ArJai — {rec_students}.",
        all: "Запись — от {rec_base} в час, для всех желающих — от {rec_all}.",
        exact: "Точную цену назовём после обсуждения задачи.",
        cta: "Записаться в студию", msg: "Хочу записаться в студию звукозаписи.", more: "Цены на запись"
      },
      oth: { title: "Расскажем, чем поможем", point: "Ваше сообщение придёт нам в WhatsApp — ответим и подскажем следующий шаг.", cta: "Отправить", msg: "" },
      thanks: {
        title: "Спасибо! Осталось нажать «Отправить»",
        sub: "В WhatsApp откроется сообщение с вашими ответами. Если не открылось — нажмите кнопку ниже.",
        next: "Что будет дальше", reopen: "Открыть WhatsApp ещё раз", close: "Вернуться на сайт",
        steps: {
          learn: ["Мы ответим в WhatsApp и уточним детали", "Договоримся о времени бесплатной диагностики", "Подберём программу и начнём занятия"],
          workshop: ["Мы ответим в WhatsApp", "Договоримся, когда принести инструмент", "Назовём точную стоимость и сроки"],
          recording: ["Мы ответим в WhatsApp", "Обсудим задачу и цену", "Договоримся о времени записи"],
          school: ["Мы ответим в WhatsApp", "Договоримся о диагностике центра", "Предложим формат внедрения"],
          other: ["Мы ответим в WhatsApp", "Подскажем следующий шаг"]
        }
      }
    },
    kk: {
      count: function (n, t) { return "Сұрақ " + n + " / " + t; },
      other: "Басқа", otherNote: "өз сөзіммен жазамын", otherPh: "Өз сөзіңізбен жазыңыз", next: "Әрі қарай",
      start: { title: "Сізді не қызықтырады?", sub: "Өзіңізге керек қызметті таңдаңыз.", arjai: "ArJai — балалар мен ересектерге арналған музыка сабақтары", dosi: "ДоСи — оқыту жүйесі", arjaiCap: "балалар мен ересектерге арналған музыка сабақтары", dosiCap: "оқыту жүйесі", learnTitle: "Кім оқиды?", learnSub: "Өз нұсқаңызды таңдап, анкетаны толтырыңыз да, сыйлыққа жеке оқу жоспары бар музыкалық диагностика алыңыз.",
        guide: { learn: ["Оқығым келеді", "вокал, фортепиано, гитара, музыка теориясы, дирижерлік, хор"], recording: ["Дыбыс жазу", "студияда вокал мен аспаптар"], workshop: ["Аспаптарды жөндеу", "гитара, фортепиано, синтезатор"], staff: ["Музыкалық орталықтың немесе студияның педагогімін", "ДоСи әдістемесі мен құралдары"], teacher: ["Мен репетитормын", "«Табысты репетитор ДоСи» курсы"], owner: ["Мен музыкалық орталықтың жетекшісімін", "педагогтерге бірыңғай стандарт"] } },
      route: "Сұраныс", done: "Анкета толтырылды", rec: "Сізге ұсыныс", bonus: "Анкета үшін — тегін диагностика",
      nameLabel: "Сізге қалай жүгінейік? (міндетті емес)", namePh: "Мысалы, Айгерім",
      sendSuffix: " — WhatsApp", again: "Қайта өту", sent: "Сайттағы анкетаны толтырдым:",
      routes: {
        kids: ["Балаға арналған сабақтар", "ата-аналарға"], adult: ["Өзім оқығым келеді", "ересектерге — нөлден және тәжірибемен"],
        stage: ["Сахнаға дайындық", "байқаулар, емтихандар, оқуға түсу, кастингтер"], workshop: ["Аспапты жөндеу", "шеберхана"],
        recording: ["Дыбыс жазу", "вокал және аспаптар"], staff: ["Музыкалық орталықтың немесе студияның педагогімін", "музыкалық орталықта немесе студияда жұмыс істеймін"],
        teacher: ["Өз бетімше жұмыс істейтін педагогпін", "репетитор, өз оқушыларым бар"], owner: ["Музыкалық орталықтың немесе студияның жетекшісімін", "педагогтерге бірыңғай стандарт керек"],
        other: ["Басқа", "өз сөзіммен жазамын"]
      },
      steps: {
        dir: ["Пән", "Оқу пәнін таңдаңыз", "Бір пәнді таңдаңыз немесе басқа не бірнеше пән қызықтырса, өз сөзіңізбен жазыңыз.", [["vocal", "Вокал", ""], ["piano", "Фортепиано / синтезатор", ""], ["guitar", "Гитара", "бас-гитара, укулеле"], ["theory", "Музыка теориясы", "сольфеджио, гармония, композиция"], ["conduct", "Дирижерлік", ""], ["choir", "Хор", "хорда ән айту"], ["help", "Таңдауға көмектесіңіз", "диагностикада анықтаймыз"]]],
        ageKid: ["Жасы", "Бала неше жаста?", "Бағдарлама жасқа қарай құрылады.", [["k1", "3–6", "жас"], ["k2", "7–10", "жас"], ["k3", "11–14", "жас"], ["k4", "15–17", "жас"]]],
        needKid: ["Маңыздысы", "Қазір ең маңыздысы не?", "Бір тармақты таңдаңыз немесе өз сөзіңізбен жазыңыз.", [["noresult", "Бала оқиды, бірақ нәтиже көрінбейді", ""], ["interest", "Музыкаға қызығушылық жоғалып барады", ""], ["admission", "Музыка мектебіне немесе колледжге түсуге, байқауға дайындау", ""], ["fear", "Бала сахнада өнер көрсетуден қорқады", ""], ["talent", "Қабілеттері мен дарынын дамыту және жүзеге асыру", ""], ["speech", "Дамудың кешігуі, тұтығу — сөйлеу мен дикцияны түзету", ""]]],
        style: ["Бағыт", "Қай бағытта дамығыңыз келеді?", "", [["pop", "Эстрадалық", "заманауи жанрлар мен орындау стильдері"], ["acad", "Академиялық", "классикалық орындаушылық мектебі"], ["both", "Әзірге білмеймін", "диагностикада кеңес береміз"]]],
        program: ["Бағдарлама", "Сізге қай бағдарлама жақын?", "ArJai-дың екі бағдарламасы — өз қарқыныңызды таңдаңыз.", [["tay", "«Тәй-тәй» — бастаушыларға", "біртіндеп: аптасына 2 рет, 8 ай"], ["samga", "«Самға» — интенсив", "жедел өсу: аптасына 2–3 рет, 3 ай"]]],
        level: ["Деңгей", "Қай деңгейден бастаймыз?", "Іш пыспайтын, бірақ тым қиын да емес бастауды таңдаймыз.", [["zero", "Нөлден", "Бұрын музыкамен айналыспадым"], ["back", "Оқыдым, бірақ тастап кеттім", "Басынан емес, жалғастырғым келеді"], ["now", "Қазір оқып жүрмін", "Тезірек әрі сенімдірек дамығым келеді"], ["stage", "Сахнада өнер көрсетемін", "Келесі деңгей керек"]]],
        needAdult: ["Маңыздысы", "Қазір сіз үшін ең маңыздысы не?", "Бір тармақты таңдаңыз немесе өз сөзіңізбен жазыңыз.", [["dream", "Ән айтуды немесе ойнауды көптен армандаймын", ""], ["alone", "Өз бетімше оқу шықпайды", ""], ["ear", "«Есту қабілетім жоқ» деп қорқамын", ""], ["quit", "Бастадым, бірақ қызығушылығым жоғалып, тастап кеттім", ""], ["prep", "Оқуға түсуге, сахнаға және байқауларға дайындалғым келеді", ""]]],
        event: ["Іс-шара", "Неге дайындаламыз?", "Іс-шараңызға арнап бағдарлама құрамыз.", [["contest", "Байқау", ""], ["admission", "Оқуға түсу", "музыкалық оқу орындарына түсу емтихандарына дайындық"], ["exam", "Емтихан", ""], ["casting", "Кастинг", ""], ["concert", "Концерт немесе сахнаға шығу", ""]]],
        age: ["Жасы", "Оқушы неше жаста?", "3 пен 73 жас аралығында оқытамыз — бағдарлама жасқа қарай құрылады.", [["a1", "3–6", "жас"], ["a2", "7–12", "жас"], ["a3", "13–17", "жас"], ["a4", "18–35", "жас"], ["a5", "36+", "жас"]]],
        format: ["Формат", "Қалай оқыған ыңғайлы?", "Онлайн басқа елдерден де оқиды.", [["off", "Алматыда, бетпе-бет", "Студиядағы сабақтар"], ["on", "Онлайн", "Үйден, кез келген қаладан"], ["unk", "Әзірге білмеймін", "Диагностикада кеңес береміз"]]],
        instrument: ["Аспап", "Қандай аспап?", "", [["guitar", "Гитара", "классикалық, акустикалық, бас"], ["piano", "Фортепиано", ""], ["synth", "Синтезатор", ""]]],
        repair: ["Не керек", "Не істеу керек?", "", [["repair", "Жөндеу", ""], ["tune", "Баптау", ""], ["strings", "Ішектерді ауыстыру", ""], ["service", "Тазалау және қызмет көрсету", ""], ["choose", "Аспап таңдауға көмектесу", ""]]],
        recWhat: ["Жазба", "Нені жазамыз?", "", [["vocal", "Вокал", "плюс немесе минус астында дауыс"], ["instr", "Аспап", "плюс немесе минус астында аспап"], ["both", "Вокал мен аспап", ""]]],
        recStudent: ["ArJai оқушысы", "ArJai-да оқисыз ба?", "", [["yes", "Иә, оқимын", ""], ["no", "Жоқ", ""]]],
        exp: ["Тәжірибе", "Сабақ беру тәжірибеңіз қандай?", "ДоСи жаңадан бастаған педагогтерге де, тәжірибелілерге де лайық.", [["new", "Енді бастап жатырмын", "Алғашқы оқушылар немесе әзірге жоқ"], ["mid", "1 жылдан 5 жылға дейін", "Тәжірибе бар, жүйе керек"], ["pro", "5 жылдан астам", "Тәжірибемді жүйелегім келеді"]]],
        whom: ["Оқушылар", "Кімдерді оқытасыз?", "Әдістеме оқушылардың жасына бейімделеді.", [["kids", "Негізінен балаларды", ""], ["teens", "Жасөспірімдерді", ""], ["adults", "Ересектерді", ""], ["all", "Барлық жастағыларды", ""]]],
        needTeacher: ["Маңыздысы", "Қазір ең маңыздысы не?", "Бір тармақты таңдаңыз немесе өз сөзіңізбен жазыңыз.", [["leave", "Оқушылар келіп, кетіп жатады", ""], ["explain", "Әртүрлі балаларға материалды түсіндіру қиын", ""], ["system", "Сабақтардың бірыңғай жүйесі жоқ", ""], ["parents", "Ата-аналарға нәтижені көрсету қиын", ""], ["biz", "Көбірек оқушы мен табыс керек", ""], ["grow", "Маман ретінде күшейгім келеді", ""]]],
        fmtTeach: ["Формат", "Өзіңізге қалай оқыған ыңғайлы?", "Бағдарлама топта немесе жеке өтеді.", [["on", "Онлайн", "Кез келген қаладан"], ["off", "Алматыда, бетпе-бет", "ArJai студиясында"], ["unk", "Әзірге білмеймін", "Бірге талқылаймыз"]]],
        size: ["Педагогтер", "Орталықта неше педагог бар?", "Енгізу форматы осыған байланысты.", [["s1", "5-ке дейін", "педагог"], ["s2", "5–15", "педагог"], ["s3", "15+", "педагог"]]],
        needOwner: ["Міндет", "Басты міндет қандай?", "Бір тармақты таңдаңыз немесе өз сөзіңізбен жазыңыз.", [["std", "Педагогтер әрқайсысы өзінше жұмыс істейді — бірыңғай сапа стандарты жоқ", ""], ["parents", "Ата-аналар нәтижені әрдайым көре бермейді", ""], ["churn", "Оқушылардың тұрақсыздығы жоғары", ""], ["qa", "Педагогтердің оқыту сапасын бақылау қиын", ""]]],
        fmtSchool: ["Формат", "Педагогтерді қалай оқытқан ыңғайлы?", "", [["on", "Онлайн", "Бүкіл команда кез келген жерден"], ["off", "Алматыда, бетпе-бет", "Мектепке барып немесе студияда"], ["mix", "Аралас формат", "Бір бөлігі онлайн, бір бөлігі бетпе-бет"]]],
        exp2: ["Тәжірибе", "Музыкалық білім беру саласында неше жыл жұмыс істейсіз?", "", [["e1", "1-ге дейін", "жыл"], ["e2", "1–3", "жыл"], ["e3", "3–5", "жыл"], ["e4", "5–10", "жыл"], ["e5", "10+", "жыл"]]],
        spec: ["Мамандық", "Негізінен нені оқытасыз?", "", [["vocal", "Вокал", ""], ["piano", "Фортепиано", ""], ["synth", "Синтезатор", ""], ["guitar", "Гитара", ""], ["ukulele", "Укулеле", ""], ["theory", "Музыка теориясы / сольфеджио", ""]]],
        studentsN: ["Оқушылар", "Қазір қанша оқушыңыз бар?", "", [["n1", "1–10", "оқушы"], ["n2", "11–20", "оқушы"], ["n3", "21–50", "оқушы"], ["n4", "51–100", "оқушы"], ["n5", "100+", "оқушы"]]],
        rules: ["Бірыңғай талаптар", "Педагогтер жұмысына бірыңғай талаптарыңыз бар ма?", "", [["yes", "Иә", ""], ["part", "Ішінара", ""], ["no", "Жоқ", ""]]],
        painsDosi: ["Мәселелер", "Бүгін ең үлкен мәселе не?", "Бірнеше нұсқаны таңдауға болады.", [["nosys", "Бірыңғай қадамдық жүйе жоқ", ""], ["eachown", "Әр педагог өзінше жұмыс істейді", ""], ["level", "Оқушының бастапқы деңгейін анықтау қиын", ""], ["measure", "Оқыту нәтижесін өлшеу қиын", ""], ["quit", "Оқушылар қызығушылығын жоғалтады / оқуды тастайды", ""], ["parents", "Ата-аналар нәтижені әрдайым көре бермейді", ""], ["control", "Педагогтерді оқыту және бақылау қиын", ""], ["materials", "Дайын заманауи құралдар жетіспейді", ""], ["route", "Оқушының жеке бағытын құру қиын", ""], ["scale", "Студия қызметін кеңейту қиын", ""], ["tools", "Педагогке жаңа құралдар керек", ""]]],
        dosiUse: ["Пайдалысы", "ДоСи-дің қай мүмкіндігі сізге ең пайдалы?", "Бірнеше нұсқаны таңдауға болады.", [["diag", "Оқушыларды диагностикалау және бастау", ""], ["system", "Оқушыларды оқытудың дайын қадамдық жүйесі", ""], ["materials", "Әдістемелік материалдар", ""], ["training", "Педагогтерді оқыту", ""], ["cert", "Педагогтерді аттестаттау және сертификаттау", ""], ["routes", "Оқушылардың жеке бағыттары", ""], ["criteria", "Нәтижені бағалау критерийлері", ""], ["quality", "Оқыту сапасын бақылау", ""], ["digital", "Цифрлық құралдар / жеке кабинет", ""], ["monitor", "Оқушылар динамикасын бақылау", ""], ["grow", "Кәсіби деңгейді арттыру", ""], ["studio", "Студия жұмысын жүйелеуге көмек", ""]]],
        nextStep: ["Келесі қадам", "Қай келесі қадам сізге жақын?", "", [["info", "ДоСи туралы ақпарат алу", ""], ["consult", "Кеңес алу", ""], ["terms", "Ынтымақтастық шарттарын талқылау", ""], ["contract", "Ынтымақтастық шартын қарастыру", ""], ["pilot", "Пилоттық жобаға қатысу", ""], ["look", "Әзірге тек танысу", ""]]],
        otherOnly: ["Хабарлама", "Сізді не қызықтыратынын жазыңыз", "Өз сөзіңізбен жазыңыз — WhatsApp-та жауап береміз.", []]
      },
      styleBy: {
        vocal: [["pop", "Эстрадалық", "заманауи жанрлар мен орындау стильдері, дауыс пен тынысты қою, диапазонды кеңейту, репертуар таңдау, сахнаға дайындық"], ["acad", "Академиялық", "вокалдық орындаушылықтың классикалық мектебі, оқуға түсу мен байқауларға дайындық"]],
        piano: [["pop", "Заманауи әрі технологиялық", "нотасыз жүйе бойынша"], ["acad", "Академиялық", "фортепианолық орындаушылық"]],
        guitar: [["pop", "Эстрадалық", "заманауи жанрлар мен орындау стильдері"], ["acad", "Академиялық", "классикалық гитара"]]
      },
      levelAlt: { stage: ["stage", "Қазір оқып / айналысып жүрмін", "келесі деңгей керек"] },
      levelConduct: [["zero", "Нөлден — «Хор дирижерлігі» бөліміне түсу емтиханына", "оқуға түсуге дайындалғым келеді"], ["zeroOrch", "Нөлден — «Оркестр дирижерлігі» бөліміне түсу емтиханына", "оқуға түсуге дайындалғым келеді"], ["self", "Өз бетімше айналыстым, бірақ шықпайды", ""], ["stage", "Қазір оқып / айналысып жүрмін", "келесі деңгей керек"]],
      needAlt: { choir: { prep: ["prep", "Хормен бірге өнер көрсеткім келеді", ""] }, theory: { dream: ["dream", "Музыка теориясының негіздерін меңгеруді көптен армандаймын", ""] } },
      learn: {
        title: function (d) { return d + ": тегін диагностикадан бастаймыз"; },
        titleHelp: "Бағытты тегін диагностикада таңдаймыз",
        stageTitle: "Жеке дайындықты бастаймыз!",
        stagePts: ["Алғашқы қадам — толық диагностика: ырғақ, есту, интонация, мақсаттар мен міндеттер.", "Дайындық бағдарламасын құрамыз: қою, техника, репертуар, сахнадағы сенімділік.", "Байқауға, емтиханға, оқуға түсуге немесе кастингке дайындық — 60 минут {stage} (барлық материалдар беріледі)."],
        diag: "Алғашқы қадам — тегін диагностика: ырғақ, есту, интонация, мақсаттар мен күтулер.",
        prepConduct: "Сұранысыңызға арнап бағдарлама құрамыз: репертуар мен техника, өнер көрсетудегі сенімділік.",
        back: "Басынан бастамау үшін қай жерден жалғастыру керегін көрсетеміз.",
        zero: "Нөлден бастаймыз — есту қабілеті мен дауыс сабақта дамиды.",
        stage: "Сахнаға дайындықты қосамыз — студияда оқушылармен 60-тан астам концерт өтті.",
        prep: "Сұранысыңызға арнап бағдарлама құрамыз: репертуар, дауыс пен техника, сахнадағы сенімділік.",
        speech: "Сөйлеу мен дикция бойынша жұмысты диагностикада талқылаймыз — баланың міндетіне қарай сабақ таңдаймыз.",
        fear: "Сахнаға біртіндеп дайындаймыз — оқушылар әр маусымда студия концерттерінде өнер көрсетеді.",
        off: "Формат: Алматыда бетпе-бет, жеке. Бағасын диагностикадан кейін нақтылаймыз.",
        on: "Формат: онлайн, жеке. Бағасын диагностикадан кейін нақтылаймыз.",
        unk: "Формат — Алматыда бетпе-бет немесе онлайн — диагностикада бірге таңдаймыз.",
        stagePrice: "Байқауға, емтиханға, оқуға түсуге немесе кастингке дайындық — 60 минут {stage}.",
        styleP: function (t, d) { return "Бағыт: " + t + (d ? " — " + d : "") + "."; },
        tay: "«Тәй-тәй» бағдарламасы: нөлден біртіндеп — аптасына 2 рет, 8 ай.",
        samga: "«Самға» бағдарламасы: жедел өсуге арналған интенсив — аптасына 2–3 рет, 3 ай.",
        cta: "Тегін диагностикаға жазылу", msg: "Тегін диагностикаға жазылғым келеді.",
        alt: "Бірден сабаққа жазылу", altMsg: "Сабаққа жазылғым келеді."
      },
      teach: {
        titleBiz: "Сізге «Табысты репетитор ДоСи» курсы лайық", title: "Сізге педагогтерге арналған ДоСи бағдарламасы лайық",
        diag: "Алғашқы қадам — тегін кеңес: міндеттеріңіз бен оларды шешу жолын анықтаймыз.",
        modules: "Төрт модуль: жағдайыңыздың диагностикасы, біліктілікті арттырудың қадамдық жүйесі, көрнекі құралдар мен заманауи құралдармен практика, аттестаттау және сертификат.",
        materials: "DoSi бағдарламасының барлық құралдары оқу барысында беріледі.",
        staff: "DoSi-дің бірыңғай оқыту жүйесінің логикасы — орталығыңызда немесе студияңызда қолдану оңай.",
        newbie: "DoSi-дің дайын оқыту жүйесінің логикасы — алғашқы оқушылардан бастап.",
        pro: "Тәжірибеңізді жүйелеп, маман ретінде құндылығыңызды арттырасыз.",
        biz: "Жеке блок — білімді оқушы әкелетін қызметке айналдыру.",
        price: "«Табысты репетитор ДоСи» шеберлік сыныптары мен интенсивтері — {dosi_mk} (90 минут). Мұғалімдерге арналған толық курс: 45 минуттан 5 блок, практика, қолдау және сертификат — {dosi_course}.",
        fmt: { on: "Формат: онлайн, топта немесе жеке.", off: "Формат: Алматыда бетпе-бет, топта немесе жеке.", unk: "Формат: онлайн немесе бетпе-бет — бірге таңдаймыз." },
        cta: "ДоСи бағдарламасын алу", msg: "ДоСи бағдарламасын алғым келеді.",
        more: "Курс туралы толығырақ", moreDosi: "ДоСи туралы толығырақ"
      },
      school: {
        title: "ДоСи-ді орталығыңызға енгізу",
        path: "Жол: орталық диагностикасы → педагогтерді оқыту → енгізу → бақылау → нәтижені бағалау.",
        goal: function (g) { return "Сіз үшін ең маңыздысынан бастаймыз: " + g + "."; },
        size: function (n) { return "Формат пен бағаны орталық диагностикасынан кейін есептейміз (" + n + ")."; },
        cta: "Орталық диагностикасына жазылу", msg: "Мен музыкалық орталықтың немесе студияның жетекшісімін, ДоСи-ді енгізу үшін орталық диагностикасына жазылғым келеді.",
        more: "Жетекшілерге толығырақ"
      },
      ws: {
        title: function (i) { return "ArJai шеберханасы: " + i; }, titleAny: "ArJai шеберханасы",
        guitar: "Гитара: жөндеу, ішектерді таңдау мен ауыстыру және баптау — {guitar_full}. Жеке жұмыстар: ішектерді толық ауыстыру — {strings_all}, бір ішекті ауыстыру — {string_one}, мензураны баптау — {guitar_scale}, мойнын желімдеу — {guitar_neck}.",
        piano: "Фортепиано: толық баптау — {piano_tune}.",
        synth: "Синтезаторлар: диагностика, баптау және жөндеу — бағасы сұрау бойынша.",
        choose: "Гитара таңдау бойынша кеңес — {guitar_consult}.",
        exact: "Нақты баға мен мерзімді аспапты көргеннен кейін айтамыз.",
        cta: "Шеберханаға өтінім жіберу", msg: "Аспапты жөндеу немесе баптау керек.", more: "Шеберхана бағалары"
      },
      rcd: {
        title: "ArJai дыбыс жазу студиясы",
        student: "ArJai оқушыларына — {rec_students}.",
        all: "Жазу — сағатына {rec_base}-ден, барлық қалаушыларға — {rec_all}-ден.",
        exact: "Нақты бағаны міндетті талқылағаннан кейін айтамыз.",
        cta: "Студияға жазылу", msg: "Дыбыс жазу студиясына жазылғым келеді.", more: "Жазу бағалары"
      },
      oth: { title: "Қалай көмектесетінімізді айтамыз", point: "Хабарламаңыз бізге WhatsApp-қа келеді — жауап беріп, келесі қадамды айтамыз.", cta: "Жіберу", msg: "" },
      thanks: {
        title: "Рахмет! «Жіберу» батырмасын басу ғана қалды",
        sub: "WhatsApp-та жауаптарыңыз жазылған хабарлама ашылады. Ашылмаса — төмендегі батырманы басыңыз.",
        next: "Әрі қарай не болады", reopen: "WhatsApp-ты қайта ашу", close: "Сайтқа оралу",
        steps: {
          learn: ["WhatsApp-та жауап беріп, мәліметтерді нақтылаймыз", "Тегін диагностика уақытын келісеміз", "Бағдарлама таңдап, сабақты бастаймыз"],
          workshop: ["WhatsApp-та жауап береміз", "Аспапты қашан әкелу керегін келісеміз", "Нақты баға мен мерзімді айтамыз"],
          recording: ["WhatsApp-та жауап береміз", "Міндет пен бағаны талқылаймыз", "Жазу уақытын келісеміз"],
          school: ["WhatsApp-та жауап береміз", "Орталық диагностикасын келісеміз", "Енгізу форматын ұсынамыз"],
          other: ["WhatsApp-та жауап береміз", "Келесі қадамды айтамыз"]
        }
      }
    }
  }[LANG];

  var ROUTES = {
    kids: { group: "arjai", path: "learn", img: "img/deti-vokal-sm.jpg", steps: ["dir", "style", "ageKid", "needKid", "format", "program"] },
    adult: { group: "arjai", path: "learn", img: "img/vokal-vzroslaya-sm.jpg", steps: ["dir", "style", "level", "needAdult", "format", "program"] },
    stage: { group: "arjai", path: "learn", img: "img/konkurs-medal-sm.jpg", steps: ["dir", "style", "event", "age", "format"] },
    workshop: { group: "arjai", path: "workshop", img: "img/masterskaya-foto.jpg", steps: ["instrument", "repair"] },
    recording: { group: "arjai", path: "recording", img: "photo-1531651008558-ed1740375b39", steps: ["recWhat", "recStudent"] },
    staff: { group: "dosi", path: "teach", img: "img/konkurs-pianistov-sm.jpg", steps: ["exp2", "spec", "studentsN", "painsDosi", "dosiUse", "nextStep"] },
    teacher: { group: "dosi", path: "teach", img: "img/duet-sm.jpg", steps: ["exp2", "spec", "studentsN", "painsDosi", "dosiUse", "nextStep"] },
    owner: { group: "dosi", path: "school", img: "img/otchetnyj-koncert-sm.jpg", steps: ["size", "rules", "painsDosi", "dosiUse", "nextStep"] },
    other: { group: "other", path: "other", img: "img/uchenitsa-vokal-sm.jpg", steps: ["otherOnly"] }
  };
  var ROUTE_ORDER = ["kids", "adult", "stage", "workshop", "recording", "staff", "teacher", "owner"];
  var DIR_IMG = { vocal: "img/vokal-paren-sm.jpg", piano: "img/fortepiano-devochka-sm.jpg", guitar: "img/kairat-gitara.jpg", theory: "photo-1717699841805-e80424b1be43", choir: "img/foto/hor2-sm.jpg", conduct: "photo-1568057609581-8556cf900d3c", help: "img/vokal-devushka-sm.jpg" };
  var SUBJECTS = ["vocal", "piano", "guitar", "theory", "conduct", "choir"];
  var CHIP_STEPS = ["ageKid", "age", "size", "exp2", "studentsN"];
  var MULTI_STEPS = ["painsDosi", "dosiUse"];

  function pic(id, w) {
    if (id.indexOf("img/") === 0) return SCRIPT_URL ? new URL(id, SCRIPT_URL).href : "assets/" + id;
    return IMG(id, w);
  }
  function stepDef(key, st) {
    var d = T.steps[key], opts = d[3];
    st = st || { answers: {} };
    var dir = st.answers.dir ? st.answers.dir.k : st.preset;
    /* у каждого предмета свои слова для эстрадного и академического */
    if (key === "style" && T.styleBy[dir]) opts = T.styleBy[dir].concat([opts[opts.length - 1]]);
    /* дирижирование детям не предлагаем */
    if (key === "dir" && st.route === "kids") opts = opts.filter(function (o) { return o[0] !== "conduct"; });
    if (key === "level" && dir === "theory") opts = opts.map(function (o) { return o[0] === "stage" ? T.levelAlt.stage : o; });
    /* дирижирование: только подготовка к поступлению с нуля, «сам не получается» или следующий уровень */
    if (key === "level" && dir === "conduct") opts = T.levelConduct;
    if (key === "needAdult" && T.needAlt[dir]) opts = opts.map(function (o) { return T.needAlt[dir][o[0]] || o; });
    /* вопросы про обучение и контроль педагогов — только руководителю */
    if (key === "painsDosi" && st.route !== "owner") opts = opts.filter(function (o) { return o[0] !== "control" && o[0] !== "eachown"; });
    return { key: key, name: d[0], title: d[1], sub: d[2], type: key === "dir" ? "photos" : CHIP_STEPS.indexOf(key) >= 0 ? "chips" : MULTI_STEPS.indexOf(key) >= 0 ? "cards multi" : "cards", multi: MULTI_STEPS.indexOf(key) >= 0,
      options: opts.map(function (o) { return { k: o[0], t: o[1], s: o[2] }; }) };
  }

  var dlg = document.getElementById("quiz");
  if (dlg) initQuiz();

  function initQuiz() {
    var body = dlg.querySelector(".qz-inner");
    var bodyScroll = dlg.querySelector(".qz-body");
    var bar = dlg.querySelector(".qz-progress");
    var backBtn = dlg.querySelector(".qz-back");
    var hint = dlg.querySelector(".kbd");
    var state, busy = false;

    function reset(filter, preset) { state = { step: 0, route: null, filter: filter || null, entry: filter || null, parent: null, preset: preset || null, answers: {}, startAt: 0, thanks: false }; }
    reset();

    function h(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

    function canUp() { return state.filter === "learn" && !state.preset && state.entry !== "learn"; }
    function flow() {
      if (!state.route) return [];
      var d = state.answers.dir ? state.answers.dir.k : state.preset;
      return ROUTES[state.route].steps.filter(function (k) {
        if (k === "dir" && state.preset) return false;
        /* вопрос про направление (эстрадное или академическое) убран: клиентам он непонятен, уточняем на диагностике */
        if (k === "style") return false;
        if (k === "needAdult" && d === "conduct") return false;
        if (k === "program" && d && ["vocal", "piano", "help", "other"].indexOf(d) < 0) return false;
        return true;
      });
    }
    /* Нумерация «Вопрос N из M»: стартовые экраны (что интересует, кто будет учиться) — тоже вопросы;
       «направление» идёт вместе с предметом, «программа» — вместе с форматом, под тем же номером. */
    var SUB_STEPS = ["style", "program"];
    function isLearnNow() { return state.route ? ROUTES[state.route].path === "learn" : state.filter === "learn"; }
    function pre() {
      if (state.startAt) return 0;
      return (state.entry === "learn" ? 0 : 1) + (isLearnNow() ? 1 : 0);
    }
    function numbered(f) { return f.filter(function (k, i) { return i === 0 || SUB_STEPS.indexOf(k) < 0; }); }
    function total() {
      if (state.route) return pre() + numbered(flow()).length;
      if (state.filter === "learn") return pre() + (state.preset ? 3 : 4);
      return 6;
    }
    function qNum() {
      if (!state.route || state.step === 0) return state.filter === "learn" && state.entry !== "learn" && !state.startAt ? 2 : 1;
      return pre() + numbered(flow().slice(0, state.step)).length;
    }

    function openQuiz(v) {
      v = v === "school" ? "owner" : v;
      if (ROUTES[v]) { reset(); state.route = v; state.step = 1; state.startAt = 1; }
      else if (v === "arjai" || v === "dosi" || v === "learn") reset(v);
      else if (SUBJECTS.indexOf(v) >= 0) reset("learn", v);
      else reset();
      Stat.quizStart();
      Stat.ev("Открыл анкету", v || "общая");
      render();
      if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
      document.documentElement.style.overflow = "hidden";
    }
    dlg.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
    dlg.querySelector(".qz-close").addEventListener("click", function () { dlg.close(); });
    backBtn.addEventListener("click", function () {
      if (state.thanks) { state.thanks = false; render(); return; }
      if (state.step === 0 && canUp()) { state.filter = state.parent || null; state.parent = null; render(); return; }
      if (state.step > state.startAt) { state.step -= 1; if (state.step === 0) state.route = null; render(); }
    });
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-quiz]");
      if (!t) return;
      e.preventDefault();
      if (!t.classList.contains("afisha-go")) QUIZ_NOTE.text = "";
      openQuiz(t.getAttribute("data-quiz") || null);
    });

    function progress() {
      var n = total(), cur = state.thanks || state.step > flow().length && state.route ? n : qNum();
      if (bar.children.length !== n) { bar.innerHTML = ""; for (var i = 0; i < n; i++) bar.appendChild(document.createElement("i")); }
      Array.prototype.forEach.call(bar.children, function (s, i) { s.classList.toggle("done", i < cur); });
    }

    function choose(btn, apply) {
      if (busy) return;
      busy = true;
      btn.classList.add("sel");
      setTimeout(function () { apply(); busy = false; render(); }, 240);
    }

    /* «Другое» — поле для своего ответа под вариантами */
    function otherBox(onDone, value, alone) {
      var box = h("div", "qz-other" + (alone ? " alone" : ""));
      box.innerHTML = '<textarea rows="3" placeholder="' + esc(T.otherPh) + '"></textarea><button type="button" class="btn btn-red">' + esc(T.next) + " " + ICON_ARROW + "</button>";
      var ta = box.querySelector("textarea");
      ta.value = value || "";
      box.querySelector("button").addEventListener("click", function () { onDone(ta.value.trim()); });
      ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onDone(ta.value.trim()); } });
      return box;
    }
    function otherOpt(n, selected, onOpen) {
      var b = h("button", "qz-opt other" + (selected ? " sel" : ""));
      b.type = "button";
      b.innerHTML = '<span class="key-hint"><span>' + n + "</span></span><b>" + esc(T.other) + "</b><small>" + esc(T.otherNote) + "</small>";
      b.addEventListener("click", onOpen);
      return b;
    }

    /* Путеводитель: ArJai (учиться · звук · ремонт) и ДоСи (педагог · репетитор · владелец) */
    var GUIDE = { arjai: ["learn", "recording", "workshop"], dosi: ["staff", "teacher", "owner"] };
    function renderGuide(wrap) {
      wrap.appendChild(h("p", "qz-count", T.count(qNum(), total())));
      wrap.appendChild(h("h2", null, esc(T.start.title)));
      wrap.appendChild(h("p", "qz-sub", esc(T.start.sub)));
      var n = 0;
      ["arjai", "dosi"].forEach(function (grp) {
        if (state.filter && state.filter !== grp) return;
        if (!state.filter) wrap.appendChild(h("p", "qz-group", esc(T.start[grp])));
        var grid = h("div", "qz-grid photos g3");
        GUIDE[grp].forEach(function (id) {
          n += 1;
          var img = id === "learn" ? "img/vokal-devushka-sm.jpg" : ROUTES[id].img;
          var b = h("button", "qz-opt" + (state.route === id ? " sel" : ""));
          b.type = "button";
          b.innerHTML = '<img src="' + pic(img, 700) + '" alt=""><span class="key-hint"><span>' + n + '</span></span><span class="lbl"><b>' + esc(T.start.guide[id][0]) + "</b><small>" + esc(T.start.guide[id][1]) + "</small></span>";
          b.addEventListener("click", function () {
            choose(b, function () {
              if (id === "learn") { state.parent = state.filter; state.filter = "learn"; return; }
              if (state.route !== id) state.answers = {};
              state.route = id; state.step = 1;
            });
          });
          grid.appendChild(b);
        });
        wrap.appendChild(grid);
      });
      var last = h("div", "qz-grid photos g3 qz-guide-other");
      var ob = otherOpt(n + 1, state.route === "other", function () {
        choose(ob, function () { state.route = "other"; state.answers = {}; state.step = 1; });
      });
      ob.classList.add("full");
      last.appendChild(ob);
      wrap.appendChild(last);
    }

    function renderStart(wrap) {
      if (state.filter !== "learn") { renderGuide(wrap); return; }
      wrap.appendChild(h("p", "qz-count", T.count(qNum(), total())));
      wrap.appendChild(h("h2", null, esc(T.start.learnTitle)));
      wrap.appendChild(h("p", "qz-sub", esc(T.start.learnSub)));
      var grid = h("div", "qz-grid photos"), n = 0;
      ROUTE_ORDER.forEach(function (id) {
        var r = ROUTES[id];
        if (state.filter === "learn" && r.path !== "learn") return;
        if (id === "kids" && state.preset === "conduct") return;
        if ((state.filter === "arjai" || state.filter === "dosi") && r.group !== state.filter) return;
        n += 1;
        var b = h("button", "qz-opt" + (state.route === id ? " sel" : ""));
        b.type = "button";
        b.innerHTML = '<img src="' + pic(r.img, 700) + '" alt=""><span class="key-hint"><span>' + n + '</span></span><span class="lbl"><b>' + esc(T.routes[id][0]) + "</b><small>" + esc(T.routes[id][1]) + "</small></span>";
        b.addEventListener("click", function () {
          choose(b, function () {
            if (state.route !== id) state.answers = {};
            state.route = id; state.step = 1;
            if (state.preset) state.answers.dir = { k: state.preset, t: T.steps.dir[3].filter(function (o) { return o[0] === state.preset; })[0][1] };
          });
        });
        grid.appendChild(b);
      });
      var ob = otherOpt(n + 1, state.route === "other", function () {
        choose(ob, function () { state.route = "other"; state.answers = {}; state.step = 1; });
      });
      ob.classList.add("full");
      grid.appendChild(ob);
      wrap.appendChild(grid);
    }

    function renderStep(wrap, s) {
      wrap.appendChild(h("p", "qz-count", T.count(qNum(), total()) + " · " + esc(T.routes[state.route][0])));
      wrap.appendChild(h("h2", null, esc(s.title)));
      if (s.sub) wrap.appendChild(h("p", "qz-sub", esc(s.sub)));
      else wrap.appendChild(h("div", null, "")).style.height = "24px";
      var cur = state.answers[s.key];
      function done(text) { state.answers[s.key] = { k: "other", t: T.other + (text ? ": " + text : ""), raw: text }; state.step += 1; render(); }
      if (!s.options.length) { wrap.appendChild(otherBox(done, cur && cur.raw, true)); return; }
      if (s.multi) { renderMulti(wrap, s, cur); return; }
      var g = h("div", "qz-grid " + s.type);
      s.options.forEach(function (o, i) {
        var b = h("button", "qz-opt" + (cur && cur.k === o.k ? " sel" : ""));
        b.type = "button";
        var inner = '<span class="key-hint"><span>' + (i + 1) + "</span></span>";
        if (s.type === "photos") inner = '<img src="' + pic(DIR_IMG[o.k], 600) + '" alt="">' + inner + '<span class="lbl"><b>' + esc(o.t) + "</b><small>" + esc(o.s) + "</small></span>";
        else inner += "<b>" + esc(o.t) + "</b>" + (o.s ? "<small>" + esc(o.s) + "</small>" : "");
        b.innerHTML = inner;
        b.addEventListener("click", function () {
          choose(b, function () { state.answers[s.key] = { k: o.k, t: s.type === "chips" ? o.t + " " + o.s : o.t + (o.s && s.key === "event" ? " " + o.s : "") }; state.step += 1; });
        });
        g.appendChild(b);
      });
      var slot = h("div", "qz-other-slot");
      var ob = otherOpt(s.options.length + 1, cur && cur.k === "other", function () {
        g.querySelectorAll(".qz-opt").forEach(function (x) { x.classList.remove("sel"); });
        ob.classList.add("sel");
        if (!slot.firstChild) slot.appendChild(otherBox(done, cur && cur.raw));
        var ta = slot.querySelector("textarea"); ta.focus();
        slot.scrollIntoView({ block: "nearest", behavior: "smooth" });
      });
      g.appendChild(ob);
      wrap.appendChild(g);
      wrap.appendChild(slot);
      if (cur && cur.k === "other") slot.appendChild(otherBox(done, cur.raw));
    }

    function renderMulti(wrap, s, cur) {
      var picked = cur && cur.list ? cur.list.slice() : [];
      var g = h("div", "qz-grid " + s.type);
      var otherText = cur && cur.raw ? cur.raw : "";
      var nextBtn = h("button", "btn btn-red qz-next", esc(T.next) + " " + ICON_ARROW);
      nextBtn.type = "button";
      function sync() { nextBtn.disabled = !picked.length && !(slot.querySelector("textarea") && slot.querySelector("textarea").value.trim()); }
      s.options.forEach(function (o, i) {
        var b = h("button", "qz-opt" + (picked.indexOf(o.k) >= 0 ? " sel" : ""));
        b.type = "button";
        b.innerHTML = '<span class="key-hint"><span>' + (i + 1) + "</span></span><b>" + esc(o.t) + "</b>";
        b.addEventListener("click", function () {
          var at = picked.indexOf(o.k);
          if (at >= 0) picked.splice(at, 1); else picked.push(o.k);
          b.classList.toggle("sel", at < 0);
          sync();
        });
        g.appendChild(b);
      });
      var slot = h("div", "qz-other-slot");
      var ob = otherOpt(s.options.length + 1, !!otherText, function () {
        if (slot.firstChild) { slot.innerHTML = ""; ob.classList.remove("sel"); sync(); return; }
        ob.classList.add("sel");
        var box = h("div", "qz-other");
        box.innerHTML = '<textarea rows="3" placeholder="' + esc(T.otherPh) + '"></textarea>';
        slot.appendChild(box);
        var ta = box.querySelector("textarea"); ta.value = otherText; ta.addEventListener("input", sync); ta.focus();
        sync();
      });
      g.appendChild(ob);
      wrap.appendChild(g);
      wrap.appendChild(slot);
      if (otherText) { ob.classList.remove("sel"); ob.click(); }
      var foot = h("div", "qz-multi-foot"); foot.appendChild(nextBtn); wrap.appendChild(foot);
      nextBtn.addEventListener("click", function () {
        var ta = slot.querySelector("textarea"), text = ta ? ta.value.trim() : "";
        var labels = s.options.filter(function (o) { return picked.indexOf(o.k) >= 0; }).map(function (o) { return o.t; });
        if (text) labels.push(T.other + ": " + text);
        if (!labels.length) return;
        state.answers[s.key] = { k: "multi", list: picked.slice(), raw: text, t: labels.join("; ") };
        state.step += 1; render();
      });
      sync();
    }

    var lastStat = "", lastDir = "", logged = {};
    /* направление для статистики: предмет из анкеты или раздел (ремонт, звукозапись, ДоСи) */
    var ROUTE_DIR = { workshop: "workshop", recording: "recording", staff: "dosi-teacher", teacher: "dosi-teacher", owner: "dosi-school", other: "other-q" };
    function dirKey() {
      if (!state.route) return state.preset || "";
      if (ROUTE_DIR[state.route]) return ROUTE_DIR[state.route];
      return (state.answers.dir ? state.answers.dir.k : state.preset) || "";
    }
    function statStep() {
      var f = flow(), name, det, dk = dirKey();
      if (dk && dk !== lastDir) { lastDir = dk; Stat.ev("Выбрал направление", dk); }
      /* ответы анкеты по-русски, чтобы в статистике было видно, что человек выбрал */
      Object.keys(state.answers).forEach(function (k) {
        var a = state.answers[k], line = (T.steps[k] ? T.steps[k][0] : k) + ": " + (a && a.t || "");
        if (!a || logged[k] === line) return;
        logged[k] = line;
        Stat.ev("Ответ анкеты", line);
      });
      if (state.thanks) return;
      if (state.step === 0) { name = "Шаг анкеты"; det = "выбор: " + (state.filter || "начало"); }
      else if (state.step <= f.length) { name = "Шаг анкеты"; det = state.route + " · " + f[state.step - 1] + " (" + qNum() + " из " + total() + ")"; }
      else { name = "Дошёл до результата"; det = state.route; }
      if (det === lastStat) return;
      lastStat = det;
      Stat.ev(name, det);
    }
    function render() {
      statStep();
      progress();
      backBtn.hidden = !state.thanks && state.step <= state.startAt && !(state.step === 0 && canUp());
      body.innerHTML = "";
      var wrap = h("div", "qz-step");
      var f = flow();
      if (state.thanks) { wrap.appendChild(thanks()); if (hint) hint.hidden = true; }
      else if (state.step === 0) { renderStart(wrap); if (hint) hint.hidden = false; }
      else if (state.step <= f.length) { renderStep(wrap, stepDef(f[state.step - 1], state)); if (hint) hint.hidden = false; }
      else { wrap.appendChild(result()); if (hint) hint.hidden = true; }
      body.appendChild(wrap);
      bodyScroll.scrollTop = 0;
      var first = wrap.querySelector(".qz-opt, .qz-other.alone textarea");
      if (first && window.matchMedia("(hover: hover)").matches) first.focus({ preventScroll: true });
    }

    function summary() {
      var lines = [T.route + " — " + T.routes[state.route][0]];
      ROUTES[state.route].steps.forEach(function (k) {
        var a = state.answers[k];
        if (a) lines.push(k === "otherOnly" ? (a.raw || T.other) : T.steps[k][0] + " — " + a.t);
      });
      return lines;
    }
    function A(k) { return state.answers[k] ? state.answers[k].k : ""; }

    var lastLink = "";
    function result() {
      var r = ROUTES[state.route], p = r.path, title, points = [], cta, ctaMsg, alt = null, X, bonus = false;
      if (p === "learn") {
        X = T.learn; bonus = true;
        var d = state.answers.dir;
        title = !d || d.k === "help" || d.k === "other" ? X.titleHelp : X.title(d.t);
        if (state.route === "stage") {
          /* подготовка к выступлению, поступлению, конкурсу — один понятный план для любого предмета */
          title = X.stageTitle;
          points = X.stagePts.slice();
        } else {
        points.push(X.diag);
        if (A("level") === "back") points.push(X.back);
        if (A("dir") === "conduct") points.push(X.prepConduct);
        else {
          if (A("level") === "zero") points.push(X.zero);
          if (A("needKid") === "admission" || A("needAdult") === "prep") points.push(X.prep);
          else if (A("level") === "stage") points.push(X.stage);
        }
        if (A("needKid") === "speech") points.push(X.speech);
        if (A("needKid") === "fear") points.push(X.fear);
        if (A("style") === "pop" || A("style") === "acad") {
          var so = stepDef("style", state).options.filter(function (o) { return o.k === A("style"); })[0];
          if (so) points.push(X.styleP(so.t, so.s));
        }
        points.push(X[A("format")] || X.unk);
        if (X[A("program")]) points.push(X[A("program")]);
        }
        cta = X.cta; ctaMsg = X.msg; alt = { text: X.alt, msg: X.altMsg };
      } else if (p === "teach") {
        X = T.teach; bonus = true;
        var pains = state.answers.painsDosi && state.answers.painsDosi.list || [];
        var biz = pains.indexOf("scale") >= 0;
        title = state.route === "teacher" ? X.titleBiz : X.title;
        points.push(X.diag);
        points.push(X.modules);
        points.push(X.materials);
        points.push(state.route === "staff" ? X.staff : A("exp2") === "e1" ? X.newbie : X.pro);
        if (biz) points.push(X.biz);
        points.push(X.price);
        cta = X.cta; ctaMsg = X.msg;
        alt = state.route === "teacher" ? { text: X.more, href: "repetitor.html" } : { text: X.moreDosi, href: "dosi.html" };
      } else if (p === "school") {
        X = T.school;
        title = X.title;
        points.push(X.path);
        if (state.answers.painsDosi) points.push(X.goal(state.answers.painsDosi.t));
        if (state.answers.size) points.push(X.size(state.answers.size.t));
        cta = X.cta; ctaMsg = X.msg; alt = { text: X.more, href: "shkolam.html" };
      } else if (p === "workshop") {
        X = T.ws;
        var ins = state.answers.instrument;
        title = ins && ins.k !== "other" ? X.title(ins.t) : X.titleAny;
        if (X[A("instrument")]) points.push(X[A("instrument")]);
        if (A("repair") === "choose") points.push(X.choose);
        points.push(X.exact);
        cta = X.cta; ctaMsg = X.msg; alt = { text: X.more, href: "masterskaya.html" };
      } else if (p === "recording") {
        X = T.rcd;
        title = X.title;
        points.push(A("recStudent") === "yes" ? X.student : X.all);
        points.push(X.exact);
        cta = X.cta; ctaMsg = X.msg; alt = { text: X.more, href: "zvukozapis.html" };
      } else {
        X = T.oth;
        title = X.title; points.push(X.point);
        cta = X.cta; ctaMsg = X.msg;
      }
      var sum = summary();
      var box = h("div", "qz-result");
      box.innerHTML =
        '<div class="pic"><img src="' + pic(r.img, 1000) + '" alt=""><span class="stamp"><i>✓</i>' + esc(T.done) + "</span>" + (bonus ? '<span class="stamp gift">' + esc(T.bonus) + "</span>" : "") + "</div>" +
        '<div><p class="qz-count">' + esc(T.rec) + "</p><h2>" + esc(title) + "</h2>" +
        '<ul class="qz-points">' + points.map(function (t) { return "<li>" + ICON_CHECK + "<span>" + esc(Prices.fill(t)) + "</span></li>"; }).join("") + "</ul>" +
        '<div class="qz-answers">' + sum.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" +
        '<div class="qz-name"><label for="qz-name">' + esc(T.nameLabel) + '</label><input id="qz-name" type="text" autocomplete="name" placeholder="' + esc(T.namePh) + '"></div>' +
        '<button type="button" class="quiz-cta qz-send">' + esc(cta) + esc(T.sendSuffix) + '<span class="arrow">' + ICON_ARROW + "</span></button>" +
        '<div class="qz-alt"></div></div>';
      var input = box.querySelector("#qz-name");
      function compose(msg) {
        var name = input.value.trim();
        return UI.hello + (name ? " " + UI.myName + name + "." : "") + (msg ? " " + msg : "") + (QUIZ_NOTE.text ? " " + QUIZ_NOTE.text : "") + "\n" + T.sent + "\n" + sum.join("\n");
      }
      function send(msg) { Stat.ev("Отправил заявку", state.route + " · " + (dirKey() || "learn")); lastLink = waLink(compose(msg)); window.open(lastLink, "_blank", "noopener"); state.thanks = true; render(); }
      box.querySelector(".qz-send").addEventListener("click", function () { send(ctaMsg); });
      var altBox = box.querySelector(".qz-alt");
      if (alt) {
        var altEl = h(alt.href ? "a" : "button", null, esc(alt.text));
        if (alt.href) altEl.href = alt.href; else { altEl.type = "button"; altEl.addEventListener("click", function () { send(alt.msg); }); }
        altBox.appendChild(altEl);
      }
      var again = h("button", null, esc(T.again)); again.type = "button";
      again.addEventListener("click", function () { reset(); render(); });
      altBox.appendChild(again);
      return box;
    }

    function thanks() {
      var p = ROUTES[state.route].path;
      var steps = T.thanks.steps[p === "teach" ? "learn" : p] || T.thanks.steps.other;
      var box = h("div", "qz-thanks");
      box.innerHTML =
        '<span class="th-ic" aria-hidden="true">' + ICON_CHECK + "</span>" +
        "<h2>" + esc(T.thanks.title) + "</h2><p class=\"qz-sub\">" + esc(T.thanks.sub) + "</p>" +
        "<h3>" + esc(T.thanks.next) + "</h3><ol>" + steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" +
        '<div class="btns"><a class="btn btn-red" target="_blank" rel="noopener" href="' + esc(lastLink) + '">' + esc(T.thanks.reopen) + '</a><button type="button" class="btn btn-line th-close">' + esc(T.thanks.close) + "</button></div>";
      box.querySelector(".th-close").addEventListener("click", function () { dlg.close(); });
      return box;
    }

    /* Цифры на клавиатуре выбирают вариант */
    dlg.addEventListener("keydown", function (e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      var n = parseInt(e.key, 10);
      if (n >= 1 && n <= 9) {
        var opts = body.querySelectorAll(".qz-opt");
        if (opts[n - 1]) { e.preventDefault(); opts[n - 1].click(); }
      }
      if (e.key === "Backspace" && !backBtn.hidden) { e.preventDefault(); backBtn.click(); }
    });

    /* Открыть анкету сразу по ссылке …#quiz или #quiz-teacher, #quiz-kids и т. п. */
    if (location.hash.indexOf("#quiz") === 0) openQuiz(location.hash.split("-")[1] || null);
  }

  /* Плавающая кнопка на телефоне: прячется на первом экране и в контактах */
  var floatBtn = document.querySelector(".float-cta");
  if (floatBtn && "IntersectionObserver" in window) {
    var hidden = { hero: true, contacts: false };
    var upd = function () { floatBtn.classList.toggle("hide", hidden.hero || hidden.contacts); };
    var hero = document.querySelector(".hero, .page-hero");
    var contacts = document.getElementById("kontakty");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target === hero) hidden.hero = en.isIntersecting;
        if (en.target === contacts) hidden.contacts = en.isIntersecting;
      });
      upd();
    }, { threshold: 0.15 });
    if (hero) io.observe(hero); else hidden.hero = false;
    if (contacts) io.observe(contacts);
    upd();
  }

  /* ===== Афиша из Google Таблицы =====
     Сауле меняет таблицу «ArJai — афиша на сайте» (лист «Афиша»), сайт читает её при каждом входе.
     При каждом открытии любой страницы — окно на весь экран, после закрытия — карточка сбоку.
     ?afisha=1 в адресе показывает афишу, даже если в таблице стоит «нет». */
  /* Афишу отдаёт Apps Script. Сама таблица закрыта: её адреса в коде сайта нет. */
  var AFISHA_API = ARJAI_API;
  /* Анкета, открытая из афиши, дописывает в сообщение WhatsApp, на какое событие человек хочет попасть */
  var QUIZ_NOTE = { text: "" };
  (function afisha() {
    if (!AFISHA_API || !window.fetch) return;
    var preview = /[?&]afisha=1\b/.test(location.search);
    var T = LANG === "kk"
      ? { tag: "Афиша", close: "Жабу", open: "Афишаны ашу", msg: "Сәлеметсіз бе! Келгім келеді: ", want: "Қатысқым келеді: ", btn: "Барғым келеді", map: "Картадан ашу", qr: "Телефон камерасымен сканерлеңіз",
          more: function (n) { return "+" + n; }, moreLabel: "Тағы оқиғалар",
          rText: "Жаңа жылдық концерттегі ұтыс ойынына қатысушы нөміріңізді алыңыз", rGet: "Ұтысқа қатысу", rYours: "Сіздің қатысушы нөміріңіз", rKeep: "Скриншот жасап алыңыз да, нөмірді концертте көрсетіңіз", rChip: "Нөмір" }
      : { tag: "Афиша", close: "Закрыть", open: "Открыть афишу", msg: "Здравствуйте! Хочу прийти: ", want: "Хочу участвовать: ", btn: "Хочу прийти", map: "Открыть на карте", qr: "Наведите камеру телефона",
          more: function (n) { return "+" + n; }, moreLabel: "Ещё события",
          rText: "Получите свой номер участника в розыгрыше на новогоднем концерте", rGet: "Участвовать в розыгрыше", rYours: "Ваш номер участника", rKeep: "Сделайте скриншот и покажите номер на концерте", rChip: "Номер" };

    /* Раздел сайта, где сейчас человек: на страницах ДоСи главным считается событие с «ДоСи» в колонке «Раздел сайта» */
    var PAGE = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
    var SECTION = /^(dosi|repetitor|shkolam)$/.test(PAGE) ? "доси" : "студия";

    function parseDate(s) {
      var m = /Date\((\d+),(\d+),(\d+)/.exec(s);
      if (m) return new Date(+m[1], +m[2], +m[3]);
      m = /^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})$/.exec(s);
      if (m) return new Date(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[2] - 1, +m[1]);
      m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
      if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
      return null;
    }
    function isLink(s) { return /^https?:\/\//.test(s || ""); }
    function imgUrl(s) {
      if (!s) return "";
      /* ссылки на Диск и на Google Документ с картинкой — берём превью файла */
      var m = /\/d\/([\w-]{20,})/.exec(s) || /[?&]id=([\w-]{20,})/.exec(s);
      if (m) return "https://drive.google.com/thumbnail?id=" + m[1] + "&sz=w1600";
      if (isLink(s)) return s;
      /* просто имя файла — картинка лежит на сайте в assets/img */
      return SCRIPT_URL ? new URL("img/" + s.replace(/^.*\//, ""), SCRIPT_URL).href : "assets/img/" + s;
    }
    function el(tag, cls, text) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text) e.textContent = text;
      return e;
    }

    /* Афиши отдаёт Google Apps Script: каждая строка листа «Афиша» — отдельное событие (?part=list).
       Картинки догружаются следом (?part=imgrow&row=N). Последние афиши хранятся в браузере,
       поэтому при повторном заходе всё появляется сразу, а свежие данные приходят следом. */
    var CACHE = "arjai-afisha-v3";
    function apiUrl(q) { return AFISHA_API + (AFISHA_API.indexOf("?") < 0 ? "?" : "&") + q + "&t=" + Date.now(); }
    function lower(o) {
      var low = {};
      Object.keys(o || {}).forEach(function (k) { low[k.trim().toLowerCase()] = o[k] == null ? "" : String(o[k]).trim(); });
      return low;
    }
    function load() {
      return fetch(apiUrl("part=list")).then(function (r) { return r.json(); }).then(function (o) {
        if (o && o.items) return o.items.map(function (it) { return { f: lower(it), row: it.__row }; });
        /* старая версия скрипта отдаёт только одну строку */
        return fetch(apiUrl("part=data")).then(function (r) { return r.json(); }).then(function (one) {
          if (!one || one.error) throw new Error("afisha api");
          return [{ f: lower(one), row: 2, single: true }];
        });
      });
    }
    function readCache() { try { return JSON.parse(localStorage.getItem(CACHE) || "null"); } catch (e) { return null; } }
    function writeCache(list) {
      try { localStorage.setItem(CACHE, JSON.stringify(list)); }
      catch (e) { try { localStorage.setItem(CACHE, JSON.stringify(list.map(function (s) { return { f: s.f, row: s.row }; }))); } catch (e2) { /* без памяти */ } }
    }
    function links(f) { return { img: f["картинка (ссылка)"] || "", qr: f["qr-код (ссылка на картинку)"] || f["qr-код"] || "" }; }
    function key(st) { return (st.f["заголовок"] || "") + "|" + (st.f["дата и время"] || ""); }

    function toView(st) {
      var f = st.f || {};
      var get = function (name) { return f[name.toLowerCase()] || ""; };
      var on = /^(да|иә|yes|1|true)$/i.test(get("Показывать на сайте"));
      var until = parseDate(get("Убрать после"));
      if (until) until.setDate(until.getDate() + 1);
      if (!preview && (!on || (until && new Date() >= until))) return null;
      var kk = LANG === "kk";
      var L = links(f);
      var d = {
        key: key(st),
        title: (kk && get("Заголовок (каз)")) || get("Заголовок"),
        when: get("Дата и время"),
        place: get("Место"),
        address: get("Адрес"),
        qr: st.qr || (isLink(L.qr) ? "" : imgUrl(L.qr)),
        qrText: (kk && get("Подпись к QR (каз)")) || get("Подпись к QR"),
        text: (kk && get("Описание (каз)")) || get("Описание"),
        /* картинка по ссылке приходит из скрипта, имя файла с сайта берём сразу */
        img: st.image || (isLink(L.img) ? "" : imgUrl(L.img)),
        imgWait: isLink(L.img) && !st.image,
        btn: (kk && get("Текст кнопки (каз)")) || get("Текст кнопки") || T.btn,
        href: get("Ссылка кнопки"),
        section: /доси|dosi/i.test(get("Раздел сайта")) ? "доси" : "студия",
        until: until ? until.getTime() : Infinity,
        /* кнопка розыгрыша есть, пока в колонке «Розыгрыш (да/нет)» не написано «нет» */
        raffle: !/^(нет|жоқ|no|0|false)$/i.test(get("Розыгрыш (да/нет)")),
        raffleText: (kk && get("Текст про розыгрыш (каз)")) || (!kk && get("Текст про розыгрыш")) || T.rText
      };
      if (!d.title) return null;
      /* ссылка вида #quiz-teacher открывает анкету прямо поверх страницы */
      d.quiz = /^#quiz/.test(d.href) ? (d.href.split("-")[1] || "") : null;
      if (!d.href) d.href = waLink(T.msg + d.title + (d.when ? ", " + d.when : ""));
      return d;
    }

    /* Сколько раз человеку уже показывали окно с каждым событием — чтобы в следующий заход открылось другое */
    var SEEN = "arjai-afisha-seen";
    function seen() { try { return JSON.parse(localStorage.getItem(SEEN) || "{}") || {}; } catch (e) { return {}; } }
    function markSeen(k) { try { var s = seen(); s[k] = (s[k] || 0) + 1; localStorage.setItem(SEEN, JSON.stringify(s)); } catch (e) { /* без памяти */ } }
    /* Главное событие: сначала подходящее разделу сайта, потом то, что человек видел реже, потом ближайшее по дате */
    function order(views) {
      var s = seen();
      return views.slice().sort(function (a, b) {
        return ((b.section === SECTION) - (a.section === SECTION)) || ((s[a.key] || 0) - (s[b.key] || 0)) || (a.until - b.until);
      });
    }

    /* Окно открывается само только один раз за заход на сайт, и только с одним событием.
       Остальные события — в карточке в углу и переключателем внутри окна. */
    var POPPED = "arjai-afisha-popped";
    function popped() { try { return sessionStorage.getItem(POPPED) === "1"; } catch (e) { return false; } }
    function setPopped() { try { sessionStorage.setItem(POPPED, "1"); } catch (e) { /* без памяти */ } }

    var ui = null, views = [], cur = 0, list = readCache() || [];
    function refresh() {
      var fresh = list.map(toView).filter(Boolean);
      if (!fresh.length) { if (ui) { if (ui.dlg.open) ui.dlg.close(); ui.dlg.remove(); ui.chip.remove(); ui = null; } views = []; return; }
      var curKey = views[cur] && views[cur].key;
      var sig = JSON.stringify(fresh);
      if (ui && ui.sig === sig) return;
      views = ui ? fresh : order(fresh);
      if (ui) {
        /* при обновлении оставляем на экране то же событие и тот же порядок */
        var prev = ui.keys || [];
        views.sort(function (a, b) { var ia = prev.indexOf(a.key), ib = prev.indexOf(b.key); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
      }
      cur = Math.max(0, views.map(function (v) { return v.key; }).indexOf(curKey));
      if (!ui) ui = create();
      ui.sig = sig;
      ui.keys = views.map(function (v) { return v.key; });
      render();
    }
    if (list.length) refresh();

    load().then(function (fresh) {
      fresh.forEach(function (st) {
        var old = list.filter(function (o) { return key(o) === key(st); })[0];
        var L = links(st.f), oL = old ? links(old.f) : {};
        /* та же ссылка на картинку — пока берём сохранённую, свежую догрузим следом */
        if (old && old.image && L.img === oL.img) st.image = old.image;
        if (old && old.qr && L.qr === oL.qr) st.qr = old.qr;
      });
      list = fresh;
      refresh();
      writeCache(list);
      list.forEach(function (st) {
        var L = links(st.f);
        if (!isLink(L.img) && !isLink(L.qr)) return;
        if (!toView(st)) return;
        fetch(apiUrl(st.single ? "part=img" : "part=imgrow&row=" + st.row)).then(function (r) { return r.json(); }).then(function (o) {
          if (!o || o.error) return;
          st.image = isLink(L.img) ? (o.__image || "") : "";
          st.qr = isLink(L.qr) ? (o.__qr || "") : "";
          refresh();
          writeCache(list);
        }).catch(function () { /* без картинки */ });
      });
    }).catch(function () { /* нет таблицы или нет сети — показываем сохранённые афиши, если были */ });

    function create() {
      var v = {};
      var dlg = v.dlg = el("dialog", "afisha-dlg");
      dlg.tabIndex = -1;
      v.tabs = el("div", "afisha-tabs");
      v.card = el("div", "afisha-card");
      var x = el("button", "afisha-x", "×");
      x.type = "button"; x.setAttribute("aria-label", T.close);
      dlg.appendChild(v.tabs);
      dlg.appendChild(v.card);
      v.card.appendChild(x);
      v.x = x;
      document.body.appendChild(dlg);

      var chip = v.chip = el("div", "afisha-chip");
      v.chipBtn = el("button", "afisha-chip-open");
      v.chipBtn.type = "button"; v.chipBtn.setAttribute("aria-label", T.open);
      v.chipMore = el("button", "afisha-chip-more");
      v.chipMore.type = "button"; v.chipMore.setAttribute("aria-label", T.moreLabel);
      var chipX = el("button", "afisha-chip-x", "×");
      chipX.type = "button"; chipX.setAttribute("aria-label", T.close);
      chip.appendChild(v.chipBtn); chip.appendChild(v.chipMore); chip.appendChild(chipX);
      document.body.appendChild(chip);

      v.open = function () {
        chip.classList.remove("in");
        if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
        try { dlg.focus({ preventScroll: true }); } catch (e) { /* старые браузеры */ }
        if (views[cur]) markSeen(views[cur].key);
      };
      v.close = function (keepChip) {
        if (dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
        if (!keepChip) chip.classList.add("in");
      };
      x.addEventListener("click", function () { v.close(); });
      dlg.addEventListener("cancel", function (e) { e.preventDefault(); v.close(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) v.close(); });
      v.chipBtn.addEventListener("click", function () { v.open(); });
      v.chipMore.addEventListener("click", function () { cur = (cur + 1) % views.length; render(); v.open(); });
      chipX.addEventListener("click", function () { chip.classList.remove("in"); });

      /* ждём заставку, выбор языка и анкету; если окно уже было в этот заход — только карточка в углу */
      var tries = 0;
      (function wait() {
        if (!dlg.isConnected) return;
        var busy = document.getElementById("splash") || document.querySelector("dialog[open]:not(.afisha-dlg)") || /^#quiz/.test(location.hash);
        if (busy && tries++ < 240) { setTimeout(wait, 250); return; }
        if (busy || (popped() && !preview)) { chip.classList.add("in"); return; }
        setPopped();
        setTimeout(v.open, 150);
      })();
      return v;
    }

    function render() {
      if (!ui || !views.length) return;
      if (cur >= views.length) cur = 0;
      var d = views[cur];
      /* переключатель событий — только когда их больше одного */
      ui.tabs.textContent = "";
      ui.tabs.hidden = views.length < 2;
      views.forEach(function (w, i) {
        var b = el("button", "afisha-tab" + (i === cur ? " on" : ""));
        b.type = "button";
        b.appendChild(el("b", "", w.title));
        if (w.when) b.appendChild(el("small", "", w.when));
        b.addEventListener("click", function () { if (i === cur) return; cur = i; render(); markSeen(w.key); });
        ui.tabs.appendChild(b);
      });
      fill(ui, d);
      chipFill(ui, d);
    }

    function fill(v, d) {
      var card = v.card;
      Array.prototype.slice.call(card.children).forEach(function (c) { if (c !== v.x) c.remove(); });
      card.className = "afisha-card" + (d.img || d.imgWait ? "" : " no-img");
      v.dlg.setAttribute("aria-label", d.title);
      if (d.img || d.imgWait) {
        var fig = el("div", "afisha-pic" + (d.img ? "" : " wait"));
        if (d.img) {
          var im = el("img"); im.src = d.img; im.alt = d.title;
          im.onerror = function () { fig.remove(); card.classList.add("no-img"); };
          fig.appendChild(im);
        }
        card.insertBefore(fig, v.x);
      }
      var body = el("div", "afisha-body");
      body.appendChild(el("span", "afisha-tag", T.tag));
      body.appendChild(el("h2", "", d.title));
      var meta = el("ul", "afisha-meta");
      if (d.when) meta.appendChild(el("li", "when", d.when));
      if (d.place) meta.appendChild(el("li", "place", d.place));
      if (d.address) {
        var li = el("li", "addr");
        li.appendChild(el("span", "", d.address + " "));
        var map = el("a", "afisha-map", T.map);
        map.href = "https://2gis.kz/almaty/search/" + encodeURIComponent(d.address);
        map.target = "_blank"; map.rel = "noopener";
        li.appendChild(map);
        meta.appendChild(li);
      }
      if (meta.children.length) body.appendChild(meta);
      if (d.text) body.appendChild(el("p", "", d.text));
      if (d.qr) {
        var q = el("div", "afisha-qr");
        var qi = el("img"); qi.src = d.qr; qi.alt = "QR"; qi.width = 112; qi.height = 112;
        qi.onerror = function () { q.remove(); };
        q.appendChild(qi);
        q.appendChild(el("span", "", d.qrText || T.qr));
        body.appendChild(q);
      }
      if (d.raffle) body.appendChild(raffleBox(d));
      var go;
      if (d.quiz !== null) {
        go = el("button", "btn btn-red afisha-go", d.btn);
        go.type = "button";
        go.setAttribute("data-quiz", d.quiz);
      } else {
        go = el("a", "btn btn-red afisha-go", d.btn);
        go.href = d.href;
        if (/^https?:/.test(d.href)) { go.target = "_blank"; go.rel = "noopener"; }
      }
      go.addEventListener("click", function () {
        Stat.ev("Нажал афишу", d.title);
        if (d.quiz !== null) { QUIZ_NOTE.text = T.want + d.title + (d.when ? ", " + d.when : "") + "."; v.close(); }
      });
      body.appendChild(go);
      card.insertBefore(body, v.x);
    }

    function chipFill(v, d) {
      var cb = v.chipBtn;
      cb.textContent = "";
      if (d.img) { var ci = el("img"); ci.src = d.img; ci.alt = ""; ci.onerror = function () { ci.remove(); }; cb.appendChild(ci); }
      var ct = el("span", "afisha-chip-text");
      ct.appendChild(el("b", "", d.title));
      var tk = d.raffle && ticket();
      if (d.when || tk) ct.appendChild(el("small", "", (d.when || "") + (tk ? (d.when ? " · " : "") + T.rChip + " " + tk : "")));
      cb.appendChild(ct);
      v.chipMore.hidden = views.length < 2;
      v.chipMore.textContent = T.more(views.length - 1);
    }

    /* ===== Номер участника розыгрыша: каждый посетитель получает свой случайный номер =====
       Номер выдаёт страница rozygrysh.html через Apps Script (не повторяется, один на браузер), записывается на лист «Номера розыгрыша». */
    function ticket() { try { return localStorage.getItem("arjai-ticket") || ""; } catch (e) { return ""; } }
    /* номер, которого нет на листе «Номера розыгрыша» (старый розыгрыш или лист очистили), забываем:
       человек снова видит кнопку «Участвовать в розыгрыше» */
    if (ticket()) {
      fetch(apiUrl("part=tickets")).then(function (r) { return r.json(); }).then(function (o) {
        if (!o || !o.numbers || o.numbers.map(String).indexOf(ticket()) >= 0) return;
        try { localStorage.removeItem("arjai-ticket"); } catch (e) { /* без памяти */ }
        if (ui) { ui.sig = ""; render(); }
      }).catch(function () { /* оставляем как есть */ });
    }
    function raffleBox(d) {
      var box = el("div", "afisha-raffle");
      var tk = ticket();
      if (tk) {
        box.classList.add("got");
        var info = el("div", "ar-info");
        info.appendChild(el("small", "", T.rYours));
        info.appendChild(el("span", "ar-note", T.rKeep));
        box.appendChild(info);
        box.appendChild(el("b", "ar-num", tk));
        return box;
      }
      box.appendChild(el("span", "ar-text", d.raffleText));
      /* отдельная страница розыгрыша: там человек нажимает кнопку и у него «выпадает» свой номер */
      var btn = el("a", "ar-get", T.rGet);
      btn.href = SCRIPT_URL ? new URL("../rozygrysh.html" + (LANG === "kk" ? "?lang=kk" : ""), SCRIPT_URL).href : "rozygrysh.html";
      btn.addEventListener("click", function () { Stat.ev("Открыл розыгрыш", "из афиши"); });
      box.appendChild(btn);
      return box;
    }
  })();

  /* ===== Быстрая запись на бесплатную диагностику =====
     Главная кнопка сайта. Два вопроса и имя, потом WhatsApp с готовым сообщением.
     Подробная анкета остаётся для тех, кто хочет программу (кнопки data-quiz). */
  (function quick() {
    var Q = LANG === "kk" ? {
      title: "Тегін диагностикаға жазылу", sub: "Екі сұрақ, сосын дайын хабарламамен WhatsApp ашылады. Бұл сізді ештеңеге міндеттемейді.",
      who: "Кімге?", whoOpts: [["kid", "Балаға"], ["me", "Өзіме"], ["teacher", "Мен педагогпын, ДоСи қызықтырады"]],
      what: "Не қызықтырады?", whatOpts: [["vocal", "Вокал"], ["piano", "Фортепиано"], ["guitar", "Гитара"], ["help", "Әлі білмеймін"]],
      name: "Сізге қалай жүгінейік? (міндетті емес)", namePh: "Мысалы, Айгерім", go: "WhatsApp арқылы жазылу", need: "Кімге екенін таңдаңыз",
      close: "Жабу", hello: "Сәлеметсіз бе! Тегін диагностикаға жазылғым келеді.", me: "Менің атым ", forKid: "Балаға.", forMe: "Өзіме.", dosi: "Педагогтерге арналған ДоСи жүйесі қызықтырады.", interest: "Қызықтырады: ",
      done: "WhatsApp ашылды", doneSub: "Хабарлама дайын, тек «Жіберу» түймесін басыңыз. Біз жауап беріп, диагностика уақытын келісеміз.", again: "WhatsApp-ты қайта ашу"
    } : {
      title: "Запись на бесплатную диагностику", sub: "Два вопроса, и откроется WhatsApp с готовым сообщением. Это ни к чему не обязывает.",
      who: "Для кого?", whoOpts: [["kid", "Для ребёнка"], ["me", "Для себя"], ["teacher", "Я педагог, интересует ДоСи"]],
      what: "Что интересует?", whatOpts: [["vocal", "Вокал"], ["piano", "Фортепиано"], ["guitar", "Гитара"], ["help", "Пока не знаю"]],
      name: "Как к вам обращаться? (можно не заполнять)", namePh: "Например, Айгерим", go: "Записаться через WhatsApp", need: "Выберите, для кого занятия",
      close: "Закрыть", hello: "Здравствуйте! Хочу записаться на бесплатную диагностику.", me: "Меня зовут ", forKid: "Для ребёнка.", forMe: "Для себя.", dosi: "Интересует система ДоСи для педагогов.", interest: "Интересует: ",
      done: "Открылся WhatsApp", doneSub: "Сообщение уже готово, осталось нажать «Отправить». Мы ответим и договоримся о времени диагностики.", again: "Открыть WhatsApp ещё раз"
    };
    var dlg = null, who = "", what = "", link = "";
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
    function group(title, opts, get, set) {
      var box = el("div", "qk-group");
      box.appendChild(el("p", "qk-label", title));
      var row = el("div", "qk-opts");
      opts.forEach(function (o) {
        var b = el("button", "qk-opt", o[1]);
        b.type = "button";
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          set(o[0], o[1]);
          Array.prototype.forEach.call(row.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        });
        row.appendChild(b);
      });
      box.appendChild(row);
      return box;
    }
    function build() {
      dlg = el("dialog", "qk-dlg");
      dlg.setAttribute("aria-label", Q.title);
      var card = el("div", "qk-card");
      var x = el("button", "qk-x", "×"); x.type = "button"; x.setAttribute("aria-label", Q.close);
      x.addEventListener("click", function () { dlg.close(); });
      card.appendChild(x);
      var form = el("div", "qk-form");
      form.appendChild(el("h2", "", Q.title));
      form.appendChild(el("p", "qk-sub", Q.sub));
      var whatBox;
      form.appendChild(group(Q.who, Q.whoOpts, null, function (k, t) {
        who = k; err.textContent = "";
        whatBox.hidden = k === "teacher";
        Stat.ev("Ответ анкеты", Q.who + " " + t);
      }));
      whatBox = group(Q.what, Q.whatOpts, null, function (k, t) {
        what = k; Stat.ev("Ответ анкеты", Q.what + " " + t);
        Stat.ev("Выбрал направление", k);
      });
      form.appendChild(whatBox);
      var nameBox = el("label", "qk-name");
      nameBox.appendChild(el("span", "qk-label", Q.name));
      var name = el("input"); name.type = "text"; name.autocomplete = "name"; name.placeholder = Q.namePh; name.maxLength = 60;
      nameBox.appendChild(name);
      form.appendChild(nameBox);
      var err = el("p", "qk-err", "");
      form.appendChild(err);
      var go = el("button", "btn btn-red qk-go", Q.go); go.type = "button";
      form.appendChild(go);
      var done = el("div", "qk-done"); done.hidden = true;
      done.appendChild(el("span", "qk-ok", "✓"));
      done.appendChild(el("h2", "", Q.done));
      done.appendChild(el("p", "qk-sub", Q.doneSub));
      var again = el("a", "btn btn-red", Q.again); again.target = "_blank"; again.rel = "noopener";
      done.appendChild(again);
      go.addEventListener("click", function () {
        if (!who) { err.textContent = Q.need; return; }
        var n = name.value.trim();
        var parts = [Q.hello];
        if (n) parts.push(Q.me + n + ".");
        if (who === "teacher") parts.push(Q.dosi);
        else {
          parts.push(who === "kid" ? Q.forKid : Q.forMe);
          var w = Q.whatOpts.filter(function (o) { return o[0] === (what || "help"); })[0];
          parts.push(Q.interest + w[1].toLowerCase() + ".");
        }
        if (QUIZ_NOTE.text) parts.push(QUIZ_NOTE.text);
        link = waLink(parts.join(" "));
        Stat.ev("Отправил заявку", "быстрая · " + (who === "teacher" ? "dosi-teacher" : (what || "help")));
        window.open(link, "_blank", "noopener");
        again.href = link;
        form.hidden = true; done.hidden = false;
      });
      card.appendChild(form);
      card.appendChild(done);
      dlg.appendChild(card);
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
      document.body.appendChild(dlg);
      dlg._reset = function () { form.hidden = false; done.hidden = true; err.textContent = ""; };
    }
    function open() {
      if (!dlg) build();
      dlg._reset();
      if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
      document.documentElement.style.overflow = "hidden";
      Stat.ev("Открыл быструю запись", location.pathname.replace(/^.*\//, "") || "index.html");
    }
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-quick]");
      if (!t) return;
      e.preventDefault();
      var opened = document.querySelector("dialog[open]");
      if (opened && opened !== dlg && opened.close) opened.close();
      open();
    });
    if (location.hash === "#zapis") open();
  })();

  /* ===== Отзывы учеников =====
     Кнопки [data-review] открывают форму. Отзыв уходит в Apps Script и ложится на лист «Отзывы» со статусом «нет».
     На сайте показываются только те, где Сауле поставила «да» (?part=reviews). */
  (function reviews() {
    var boxes = document.querySelectorAll(".rv-cards");
    var opens = document.querySelectorAll("[data-review]");
    if (!ARJAI_API || !window.fetch || (!boxes.length && !opens.length)) return;
    var kk = LANG === "kk";
    var WHO = [["student", "Ученик", "Оқушы"], ["parent", "Родитель ученика", "Оқушының ата-анасы"], ["teacher", "Педагог, учусь по ДоСи", "Педагог, ДоСи бойынша оқимын"]];
    var DIRS = [["Вокал", "Вокал"], ["Фортепиано", "Фортепиано"], ["Гитара", "Гитара"], ["Теория музыки", "Музыка теориясы"], ["Дирижирование", "Дирижерлік"], ["Хор", "Хор"], ["Система ДоСи", "ДоСи жүйесі"], ["Мастерская", "Шеберхана"], ["Звукозапись", "Дыбыс жазу"]];
    var T = kk ? {
      title: "Пікір қалдыру", sub: "Пікір тексерілгеннен кейін сайтта шығады.", name: "Атыңыз", namePh: "Мысалы, Айгерім", who: "Сіз кімсіз", dir: "Не оқисыз", dirAny: "Таңдамау",
      text: "Пікіріңіз", textPh: "Сабақтар қалай өтеді, не өзгерді, ұстазға не айтқыңыз келеді", agree: "Пікірімді атыммен сайтта жариялауға келісемін",
      send: "Пікір жіберу", sending: "Жіберіп жатырмыз…", close: "Жабу",
      errName: "Атыңызды жазыңыз", errText: "Сәл толығырақ жазыңыз, кемінде бір-екі сөйлем", errAgree: "Жариялауға келісім белгісін қойыңыз", errLink: "Сілтемелерсіз жазыңыз",
      errBusy: "Қазір пікір көп. Бір минуттан кейін қайта жіберіңіз.", errLimit: "Бүгін осы құрылғыдан пікірлер жеткілікті жіберілді.", errNet: "Жіберілмеді. Интернетті тексеріп, қайта көріңіз.",
      thanks: "Рахмет! Пікіріңіз жіберілді", thanksSub: "Студия оны оқығаннан кейін сайтта шығады.", more: "Толық оқу", less: "Жию"
    } : {
      title: "Оставить отзыв", sub: "Отзыв появится на сайте после проверки.", name: "Ваше имя", namePh: "Например, Айгерим", who: "Кто вы", dir: "Что изучаете", dirAny: "Не указывать",
      text: "Ваш отзыв", textPh: "Как проходят занятия, что изменилось, что хотите сказать педагогу", agree: "Согласен(на), чтобы отзыв с моим именем опубликовали на сайте",
      send: "Отправить отзыв", sending: "Отправляем…", close: "Закрыть",
      errName: "Напишите ваше имя", errText: "Напишите чуть подробнее, хотя бы пару предложений", errAgree: "Отметьте согласие на публикацию", errLink: "Напишите без ссылок",
      errBusy: "Сейчас много отзывов. Отправьте ещё раз через минуту.", errLimit: "С этого устройства сегодня уже отправлено достаточно отзывов.", errNet: "Не получилось отправить. Проверьте интернет и попробуйте ещё раз.",
      thanks: "Спасибо! Отзыв отправлен", thanksSub: "Он появится на сайте после того, как студия его прочитает.", more: "Читать полностью", less: "Свернуть"
    };
    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function whoKey(who) { for (var i = 0; i < WHO.length; i++) if (WHO[i][1] === who || WHO[i][2] === who) return WHO[i][0]; return "student"; }
    function whoText(who) { for (var i = 0; i < WHO.length; i++) if (WHO[i][1] === who || WHO[i][2] === who) return WHO[i][kk ? 2 : 1]; return who; }
    function dirText(d) { for (var i = 0; i < DIRS.length; i++) if (DIRS[i][0] === d) return DIRS[i][kk ? 1 : 0]; return d; }

    /* ---- показ одобренных отзывов ---- */
    var CACHE = "arjai-reviews";
    function card(r) {
      var c = el("figure", "rv-card");
      var q = el("blockquote", "rv-text", r.text);
      c.appendChild(q);
      if (r.text.length > 360) {
        q.classList.add("cut");
        var more = el("button", "rv-more", T.more);
        more.type = "button";
        more.addEventListener("click", function () { var cut = q.classList.toggle("cut"); more.textContent = cut ? T.more : T.less; });
        c.appendChild(more);
      }
      var cap = el("figcaption");
      cap.appendChild(el("b", null, r.name));
      cap.appendChild(el("span", null, [whoText(r.who), dirText(r.dir)].filter(Boolean).join(", ") + (r.date ? " · " + r.date.slice(3) : "")));
      c.appendChild(cap);
      return c;
    }
    function draw(list) {
      if (!boxes.length || !list) return;
      Array.prototype.forEach.call(boxes, function (b) {
        var mine = list.filter(function (r) { return whoKey(r.who) === b.getAttribute("data-rv"); });
        b.textContent = "";
        mine.forEach(function (r) { b.appendChild(card(r)); });
        b.hidden = !mine.length;
      });
    }
    if (boxes.length) {
      try { draw(JSON.parse(localStorage.getItem(CACHE) || "null")); } catch (e) { /* без памяти */ }
      fetch(ARJAI_API + "?part=reviews&t=" + Math.floor(Date.now() / 60000)).then(function (r) { return r.json(); }).then(function (o) {
        if (!o || !o.reviews) return;
        draw(o.reviews);
        try { localStorage.setItem(CACHE, JSON.stringify(o.reviews)); } catch (e) { /* без памяти */ }
      }).catch(function () { /* без отзывов */ });
    }

    /* ---- форма ---- */
    var dlg = null, opened = 0;
    function build() {
      dlg = el("dialog", "enroll rv-dlg");
      dlg.setAttribute("aria-label", T.title);
      var f = el("form", "rv-form");
      f.noValidate = true;
      var head = el("div", "enroll-head");
      var hw = el("div");
      hw.appendChild(el("h2", null, T.title));
      hw.appendChild(el("p", "rv-sub", T.sub));
      head.appendChild(hw);
      var x = el("button", "close-btn", "×"); x.type = "button"; x.setAttribute("aria-label", T.close);
      x.addEventListener("click", function () { dlg.close(); });
      head.appendChild(x);
      f.appendChild(head);

      function field(label, input) { var w = el("label", "rv-field"); w.appendChild(el("span", null, label)); w.appendChild(input); return w; }
      var name = el("input"); name.name = "name"; name.maxLength = 60; name.autocomplete = "name"; name.placeholder = T.namePh;
      f.appendChild(field(T.name, name));

      var whoBox = el("div", "rv-who"); whoBox.setAttribute("role", "radiogroup");
      WHO.forEach(function (w) {
        var l = el("label", "rv-chip"), r = el("input"); r.type = "radio"; r.name = "who"; r.value = w[1];
        l.appendChild(r); l.appendChild(el("span", null, w[kk ? 2 : 1])); whoBox.appendChild(l);
      });
      var wl = el("div", "rv-field"); wl.appendChild(el("span", null, T.who)); wl.appendChild(whoBox); f.appendChild(wl);

      var dir = el("select"); dir.name = "dir";
      var o0 = el("option", null, T.dirAny); o0.value = ""; dir.appendChild(o0);
      DIRS.forEach(function (d) { var o = el("option", null, d[kk ? 1 : 0]); o.value = d[0]; dir.appendChild(o); });
      f.appendChild(field(T.dir, dir));

      var text = el("textarea"); text.name = "text"; text.rows = 5; text.maxLength = 1500; text.placeholder = T.textPh;
      f.appendChild(field(T.text, text));

      /* скрытое поле-ловушка: человек его не видит, программа-спамер заполняет */
      var hp = el("input", "rv-hp"); hp.name = "website"; hp.tabIndex = -1; hp.autocomplete = "off"; hp.setAttribute("aria-hidden", "true");
      f.appendChild(hp);

      var agree = el("label", "rv-agree"), cb = el("input"); cb.type = "checkbox"; cb.name = "agree";
      agree.appendChild(cb); agree.appendChild(el("span", null, T.agree)); f.appendChild(agree);

      var err = el("p", "rv-err"); err.setAttribute("aria-live", "polite"); f.appendChild(err);
      var go = el("button", "btn btn-red rv-send", T.send); go.type = "submit"; f.appendChild(go);

      var done = el("div", "rv-done"); done.hidden = true;
      done.appendChild(el("h2", null, T.thanks)); done.appendChild(el("p", null, T.thanksSub));
      var ok = el("button", "btn btn-red", T.close); ok.type = "button"; ok.addEventListener("click", function () { dlg.close(); });
      done.appendChild(ok);

      [name, text].forEach(function (n) { n.addEventListener("input", function () { n.classList.remove("bad"); err.textContent = ""; }); });
      cb.addEventListener("change", function () { err.textContent = ""; });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var who = (f.querySelector("input[name=who]:checked") || {}).value || WHO[0][1];
        if (name.value.trim().length < 2) { name.classList.add("bad"); name.focus(); err.textContent = T.errName; return; }
        if (text.value.trim().length < 15) { text.classList.add("bad"); text.focus(); err.textContent = T.errText; return; }
        if (/https?:\/\/|www\./i.test(text.value)) { text.classList.add("bad"); text.focus(); err.textContent = T.errLink; return; }
        if (!cb.checked) { err.textContent = T.errAgree; return; }
        var vid = ""; try { vid = localStorage.getItem("arjai-vid") || ""; } catch (e2) { /* без памяти */ }
        go.disabled = true; go.textContent = T.sending; err.textContent = "";
        var body = JSON.stringify({ review: 1, name: name.value.trim(), who: who, dir: dir.value, text: text.value.trim(), hp: hp.value, ms: Date.now() - opened, vid: vid, lang: LANG });
        fetch(ARJAI_API, { method: "POST", body: body }).then(function (r) { return r.json(); }).then(function (o) {
          if (o && o.ok) {
            Stat.ev("Оставил отзыв", who);
            f.querySelectorAll(".rv-field, .rv-agree, .rv-err, .rv-send").forEach(function (n) { n.hidden = true; });
            head.querySelector(".rv-sub").hidden = true; head.querySelector("h2").hidden = true;
            done.hidden = false;
            name.value = ""; text.value = ""; cb.checked = false;
            return;
          }
          var why = o && o.error;
          err.textContent = why === "name" ? T.errName : why === "text" ? T.errText : why === "link" ? T.errLink : why === "busy" ? T.errBusy : why === "limit" ? T.errLimit : T.errNet;
        }).catch(function () { err.textContent = T.errNet; }).then(function () { go.disabled = false; go.textContent = T.send; });
      });
      f.appendChild(done);
      var inner = el("div", "enroll-inner"); inner.appendChild(f); dlg.appendChild(inner);
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("close", function () { document.documentElement.style.overflow = ""; });
      document.body.appendChild(dlg);
    }
    function open(kind) {
      if (!dlg) build();
      var f = dlg.querySelector("form");
      f.querySelectorAll(".rv-field, .rv-agree, .rv-err, .rv-send").forEach(function (n) { n.hidden = false; });
      dlg.querySelector(".rv-sub").hidden = false; dlg.querySelector(".enroll-head h2").hidden = false;
      dlg.querySelector(".rv-done").hidden = true;
      var r = f.querySelector("input[name=who][value='" + (WHO.filter(function (w) { return w[0] === kind; })[0] || WHO[0])[1] + "']");
      if (r) r.checked = true;
      if (kind === "teacher") f.elements.dir.value = "Система ДоСи";
      opened = Date.now();
      Stat.ev("Открыл форму отзыва", kind);
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
      document.documentElement.style.overflow = "hidden";
      setTimeout(function () { try { f.elements.name.focus(); } catch (e) { /* без фокуса */ } }, 50);
    }
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-review]");
      if (!t) return;
      e.preventDefault();
      open(t.getAttribute("data-review"));
    });
  })();

})();

/* Подсказка «Что мы даём ↓» на первом экране: прячется, как только человек начал листать */
(function () {
  var hint = document.querySelector(".scroll-hint");
  if (!hint) return;
  function upd() { hint.classList.toggle("gone", window.scrollY > 140); }
  window.addEventListener("scroll", upd, { passive: true });
  upd();
})();

/* Страница «Фото»: открыть фото крупно, листать стрелками */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll(".pg-item"));
  if (!items.length) return;
  var lb = document.createElement("div"), cur = 0;
  lb.className = "lb";
  lb.innerHTML = '<img alt=""><button class="lb-x" type="button" aria-label="Закрыть">×</button><button class="lb-prev" type="button" aria-label="Назад">‹</button><button class="lb-next" type="button" aria-label="Вперёд">›</button>';
  document.body.appendChild(lb);
  var img = lb.querySelector("img");
  function show(i) { cur = (i + items.length) % items.length; img.src = items[cur].href; lb.classList.add("open"); }
  function close() { lb.classList.remove("open"); img.removeAttribute("src"); }
  items.forEach(function (a, i) { a.addEventListener("click", function (e) { e.preventDefault(); show(i); }); });
  lb.querySelector(".lb-x").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(cur - 1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(cur + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") show(cur - 1); else if (e.key === "ArrowRight") show(cur + 1);
  });
})();
