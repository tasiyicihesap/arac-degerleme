/* OTOKABUL · reklam ölçümü (Google Ads, Meta Pixel, TikTok Pixel)
   Kimlikler panelden (Ayarlar → Reklam ölçümü) girilir; ziyaretçi çerezleri kabul etmeden hiçbir reklam kodu yüklenmez. */
(function () {
  'use strict';
  var ANAHTAR = 'otk_cerez';
  var izin = null; try { izin = localStorage.getItem(ANAHTAR); } catch (e) {}
  var K = null, yuklendi = false, bekleyen = [];
  function sc(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
  function yukle() {
    if (yuklendi || !K) return; yuklendi = true;
    if (K.gads) {
      sc('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(K.gads));
      window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', K.gads);
    }
    if (K.meta) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', K.meta); window.fbq('track', 'PageView');
    }
    if (K.tiktok) {
      !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']; ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; }; for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]); ttq.load = function (e) { var n = 'https://analytics.tiktok.com/i18n/pixel/events.js'; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = n; ttq._t = ttq._t || {}; ttq._t[e] = +new Date(); var o = d.createElement('script'); o.type = 'text/javascript'; o.async = !0; o.src = n + '?sdkid=' + e + '&lib=' + t; var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(o, a); }; ttq.load(K.tiktok); ttq.page(); }(window, document, 'ttq');
    }
    bekleyen.splice(0).forEach(olay);
  }
  // site olayı → reklam platformu olayı
  var ESLE = {
    teklif: { g: 'teklif', m: 'Lead', t: 'SubmitForm' },
    randevu: { g: 'randevu', m: 'Schedule', t: 'CompleteRegistration' },
    acil: { g: 'randevu', m: 'Schedule', t: 'CompleteRegistration' },
    whatsapp: { g: 'iletisim', m: 'Contact', t: 'Contact' },
    telefon: { g: 'iletisim', m: 'Contact', t: 'Contact' },
    mesaj: { g: 'iletisim', m: 'Contact', t: 'Contact' },
  };
  function olay(ad) {
    var e = ESLE[ad]; if (!e) return;
    if (!yuklendi) { if (izin !== 'hayir') bekleyen.push(ad); return; }
    try { var lbl = K['gads_' + e.g]; if (window.gtag && K.gads && lbl) window.gtag('event', 'conversion', { send_to: K.gads + '/' + lbl }); } catch (x) {}
    try { if (window.fbq) window.fbq('track', e.m); } catch (x) {}
    try { if (window.ttq) window.ttq.track(e.t); } catch (x) {}
  }
  // iz.js'in OKIZ'ini sarar (aynı sayfada aynı olay bir kez)
  var gorulen = {};
  function sar() {
    var eski = window.OKIZ;
    window.OKIZ = function (ad) { try { if (eski) eski(ad); } catch (x) {} if (gorulen[ad]) return; gorulen[ad] = 1; olay(ad); };
  }
  if (window.OKIZ) sar(); else document.addEventListener('DOMContentLoaded', sar);
  // telefon / WhatsApp tıklamaları (iz.js yoksa da)
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null; if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^tel:/.test(h)) { if (!gorulen.telefon) { gorulen.telefon = 1; olay('telefon'); } }
    else if (/wa\.me|whatsapp/i.test(h)) { if (!gorulen.whatsapp) { gorulen.whatsapp = 1; olay('whatsapp'); } }
  }, true);

  function serit() {
    if (document.getElementById('cerezSerit')) return;
    var d = document.createElement('div'); d.id = 'cerezSerit'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Çerez tercihi');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:720px;margin:0 auto;background:#0f1b2d;color:#e2e8f0;border-radius:14px;padding:14px 16px;box-shadow:0 18px 40px -12px rgba(0,0,0,.5);font:500 14px/1.5 Inter,system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center';
    d.innerHTML = '<span style="flex:1 1 320px">Sitemizi geliştirmek ve reklamlarımızın etkisini ölçmek için çerez kullanıyoruz. Ayrıntılar: <a href="/gizlilik/" style="color:#ffb38a">Gizlilik ve çerez politikası</a>.</span>' +
      '<span style="display:flex;gap:8px"><button type="button" data-c="hayir" style="background:transparent;color:#e2e8f0;border:1px solid #475569;border-radius:10px;padding:9px 14px;font:700 14px Inter,sans-serif;cursor:pointer">Reddet</button>' +
      '<button type="button" data-c="evet" style="background:#ff5a1f;color:#fff;border:0;border-radius:10px;padding:9px 16px;font:800 14px Inter,sans-serif;cursor:pointer">Kabul et</button></span>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-c]'); if (!b) return;
      izin = b.getAttribute('data-c'); try { localStorage.setItem(ANAHTAR, izin); } catch (x) {}
      d.remove(); if (izin === 'evet') yukle(); else bekleyen.length = 0;
    });
    document.body.appendChild(d);
  }
  window.OTK_CEREZ = function () { try { localStorage.removeItem(ANAHTAR); } catch (x) {} izin = null; serit(); };

  fetch('/api.php?a=reklam_kimlik').then(function (r) { return r.ok ? r.json() : null; }).then(function (k) {
    if (!k || !(k.gads || k.meta || k.tiktok)) return; // hiçbir platform tanımlı değilse şerit de çıkmaz
    K = k;
    if (izin === 'evet') yukle();
    else if (izin !== 'hayir') { if (document.body) serit(); else document.addEventListener('DOMContentLoaded', serit); }
  }).catch(function () {});
})();
