/*
 * Comportamiento de la landing: idioma, enlaces a la aplicación y barra de navegación.
 * Sin dependencias. Si el script no carga, la página se lee completa en inglés y el menú
 * contraído sigue abriendo como popover nativo.
 */
(function () {
  "use strict";

  /*
   * Configuración. Un valor vacío oculta el elemento que depende de él: la página nunca muestra
   * un enlace que no lleva a ninguna parte (restricción de contenido de la sección 4.3.1).
   */
  var CONFIG = {
    // URL de la aplicación web (sst-web). Se usa para «Ingresar» y «Registrar mi empresa».
    appUrl: "https://thankful-meadow-065362d1e.3.azurestaticapps.net",
    // Correo para solicitar una demostración.
    contactEmail: "",
    // IDs de YouTube de los videos About-the-Product y About-the-Team.
    videos: { aboutProduct: "", aboutTeam: "" }
  };

  var STORAGE_KEY = "resguardo-lang";
  var dict = window.RESGUARDO_I18N || {};

  /* ---------- Idioma ---------- */

  function leerIdiomaGuardado() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function guardarIdioma(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* Sin almacenamiento disponible el idioma solo dura en esta visita. */
    }
  }

  function idiomaInicial() {
    var param = new URLSearchParams(location.search).get("lang");
    if (param === "es" || param === "en") return param;
    var guardado = leerIdiomaGuardado();
    if (guardado === "es" || guardado === "en") return guardado;
    return "en";
  }

  function texto(lang, clave) {
    return (dict[lang] && dict[lang][clave]) || (dict.en && dict.en[clave]) || null;
  }

  function aplicarIdioma(lang) {
    var raiz = document.documentElement;
    raiz.lang = lang === "es" ? "es-419" : "en";

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var t = texto(lang, el.getAttribute("data-i18n"));
      if (t !== null) el.textContent = t;
    });

    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (par) {
        var partes = par.split(":");
        var t = texto(lang, partes[1]);
        if (t !== null) el.setAttribute(partes[0], t);
      });
    });

    // Páginas con bloques largos por idioma (términos y condiciones).
    document.querySelectorAll("[data-lang-block]").forEach(function (el) {
      el.hidden = el.getAttribute("data-lang-block") !== lang;
    });

    // Etiquetas de la tabla de cumplimiento en su versión apilada.
    var tabla = document.querySelector(".compliance-table");
    if (tabla) {
      tabla.style.setProperty("--label-2", JSON.stringify(texto(lang, "compliance.h2") || ""));
      tabla.style.setProperty("--label-3", JSON.stringify(texto(lang, "compliance.h3") || ""));
    }

    var og = document.querySelector('meta[property="og:locale"]');
    if (og) og.setAttribute("content", lang === "es" ? "es_419" : "en_US");

    var boton = document.querySelector("[data-lang-toggle]");
    if (boton) {
      var otro = lang === "es" ? "en" : "es";
      boton.textContent = texto(lang, "lang.switchTo");
      boton.setAttribute("aria-label", texto(lang, "lang.switchLabel"));
      boton.setAttribute("lang", otro === "es" ? "es-419" : "en");
      boton.dataset.next = otro;
    }

    actualizarContacto(lang);
  }

  /* ---------- Enlaces configurables ---------- */

  function aplicarEnlaces() {
    var base = CONFIG.appUrl.replace(/\/$/, "");
    document.querySelectorAll("[data-app-path]").forEach(function (el) {
      if (base) {
        el.href = base + el.getAttribute("data-app-path");
      } else {
        el.hidden = true;
      }
    });
  }

  function actualizarContacto(lang) {
    // El texto solo invita a escribir cuando hay un correo al que escribir.
    var parrafo = document.querySelector("[data-contact-text]");
    if (parrafo) {
      parrafo.textContent = texto(lang, CONFIG.contactEmail ? "contact.text" : "contact.textNoEmail");
    }
    var enlace = document.querySelector("[data-contact-email]");
    if (!enlace) return;
    if (!CONFIG.contactEmail) {
      enlace.hidden = true;
      return;
    }
    var asunto = encodeURIComponent(texto(lang, "contact.subject") || "");
    enlace.href = "mailto:" + CONFIG.contactEmail + "?subject=" + asunto;
    enlace.hidden = false;
  }

  function aplicarVideos() {
    var seccion = document.getElementById("videos");
    if (!seccion) return;
    var alguno = false;
    seccion.querySelectorAll("[data-video]").forEach(function (fig) {
      var id = CONFIG.videos[fig.getAttribute("data-video")];
      if (!id) return;
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id);
      iframe.title = fig.querySelector("figcaption").textContent;
      iframe.loading = "lazy";
      iframe.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      fig.querySelector(".video-frame").appendChild(iframe);
      fig.hidden = false;
      alguno = true;
    });
    seccion.hidden = !alguno;
  }

  /* ---------- Barra de navegación adaptable ---------- */

  function iniciarNavegacion() {
    var header = document.querySelector(".site-header");
    var inner = header && header.querySelector(".header-inner");
    var menu = document.getElementById("site-menu");
    if (!header || !inner || !menu) return;

    var anchoAnterior = 0;

    function medir() {
      var estabaAbierto = menu.matches(":popover-open");
      var ancho = header.clientWidth;
      var esAncho = header.classList.contains("is-wide");

      // Contraído: solo vuelve a medir si el encabezado creció.
      if (!esAncho && ancho <= anchoAnterior) {
        anchoAnterior = ancho;
        return;
      }
      anchoAnterior = ancho;

      header.classList.add("is-measuring", "is-wide");
      menu.removeAttribute("popover");
      var cabe = inner.scrollWidth <= inner.clientWidth;

      if (!cabe) {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (estabaAbierto) menu.showPopover();
      }
      requestAnimationFrame(function () {
        header.classList.remove("is-measuring");
      });
    }

    // Las anclas se desplazan según la altura real de la barra, que crece si sus botones bajan
    // a una segunda línea en pantallas angostas. Va en una variable propia: si se escribiera
    // en --header-height, que es la altura mínima de la barra, cada medición la haría crecer
    // un poco más y la barra no dejaría de agrandarse.
    var alto = new ResizeObserver(function () {
      document.documentElement.style.setProperty("--anchor-offset", header.offsetHeight + "px");
    });
    alto.observe(header);

    var observador = new ResizeObserver(medir);
    observador.observe(header);
    observador.observe(menu);

    // En el menú contraído, elegir un enlace cierra el popover.
    menu.addEventListener("click", function (evento) {
      if (evento.target.closest("a") && menu.matches(":popover-open")) {
        menu.hidePopover();
      }
    });

    return function remedir() {
      anchoAnterior = 0;
      medir();
    };
  }

  /* ---------- Inicio ---------- */

  function iniciar() {
    if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
      var s = document.createElement("script");
      s.src = "https://unpkg.com/@oddbird/popover-polyfill@0.5.2/dist/popover.min.js";
      document.head.appendChild(s);
    }

    aplicarEnlaces();
    aplicarVideos();
    var remedir = iniciarNavegacion();

    var lang = idiomaInicial();
    aplicarIdioma(lang);

    var boton = document.querySelector("[data-lang-toggle]");
    if (boton) {
      boton.addEventListener("click", function () {
        var siguiente = boton.dataset.next || "es";
        guardarIdioma(siguiente);
        aplicarIdioma(siguiente);
        // Los textos cambian de largo: la barra puede caber o dejar de caber.
        if (remedir) remedir();
      });
    }

    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
