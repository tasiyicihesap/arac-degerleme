// OTOKABUL Araç Alım — Cloudflare Worker girişi
// /api.php ve /yonetim/api.php adresleri eski PHP sürümüyle aynı kaldı; site ve panel dosyaları değişmeden çalışır.
import { ARAC_SLUGLAR } from './araclar.js';
import { siteApi } from './site.js';
import { seoSayfa } from './seo.js';
import { yonetimApi } from './yonetim.js';
import { db, ayarlar, simdi, kes, str } from './db.js';
import { anlikBildir, baslikCoz } from './bildirim.js';
import { json } from './yardim.js';
import { medyaTablo } from './medya.js';

async function gorselSun(req, env, yol) {
  const m = yol.match(/^\/yuklemeler\/(logo|model|site)\/([a-z0-9-]+)\.(png|jpg|webp)$/);
  if (!m) return new Response('Bulunamadı', { status: 404 });
  const D = await db(env);
  const g = await D.prepare('SELECT mime, parca FROM gorseller WHERE tur = ? AND ad = ?').bind(m[1], m[2]).first();
  if (!g) return new Response('Bulunamadı', { status: 404 });
  const { results } = await D.prepare('SELECT veri FROM gorsel_parca WHERE tur = ? AND ad = ? ORDER BY sira').bind(m[1], m[2]).all();
  const parcalar = results.map((r) => new Uint8Array(r.veri));
  return new Response(new Blob(parcalar), { headers: { 'Content-Type': g.mime, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' } });
}

// Reklam medyası: tarayıcıda (Gemini vb.) üretilen reklam görsellerinin geçici deposu.
// POST (anahtarlı) ile kaydedilir, GET /reklam-medya/<ad> ile her yerden (CORS açık) okunur.
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
async function reklamMedya(req, env, yol) {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  const D = await db(env);
  await medyaTablo(D);
  if (req.method === 'POST') {
    let g; try { g = JSON.parse(await req.text()); } catch { return new Response(JSON.stringify({ hata: 'geçersiz' }), { status: 400, headers: CORS }); }
    const k = await D.prepare("SELECT v FROM ayarlar WHERE k = '_medya_anahtar'").first();
    if (!k || !k.v || g.anahtar !== k.v) return new Response(JSON.stringify({ hata: 'anahtar' }), { status: 403, headers: CORS });
    const ad = str(g.ad).toLowerCase().replace(/[^a-z0-9.-]/g, '-').slice(0, 80);
    const bin = Uint8Array.from(atob(str(g.veri).replace(/^data:[^,]+,/, '')), (c) => c.charCodeAt(0));
    if (!ad || bin.length < 100 || bin.length > 1900000) return new Response(JSON.stringify({ hata: 'boyut/ad' }), { status: 400, headers: CORS });
    await D.prepare("INSERT INTO reklam_medya(ad, mime, veri, tarih, aciklama, onay, arsiv) VALUES(?, ?, ?, ?, ?, 'bekliyor', 0) ON CONFLICT(ad) DO UPDATE SET mime = excluded.mime, veri = excluded.veri, tarih = excluded.tarih, aciklama = CASE WHEN excluded.aciklama <> '' THEN excluded.aciklama ELSE reklam_medya.aciklama END, onay = 'bekliyor'")
      .bind(ad, str(g.mime) || 'image/jpeg', bin, simdi(), str(g.aciklama).slice(0, 300)).run();
    return new Response(JSON.stringify({ ok: 1, ad, boyut: bin.length, url: '/reklam-medya/' + ad }), { headers: { ...CORS, 'Content-Type': 'application/json' } });
  }
  const ad = decodeURIComponent(yol.slice('/reklam-medya/'.length));
  if (!ad) {
    const { results } = await D.prepare('SELECT ad, mime, length(veri) boyut, tarih, onay FROM reklam_medya ORDER BY tarih DESC').all();
    return new Response(JSON.stringify(results), { headers: { ...CORS, 'Content-Type': 'application/json' } });
  }
  const m = await D.prepare('SELECT mime, veri FROM reklam_medya WHERE ad = ?').bind(ad).first();
  if (!m) return new Response('Bulunamadı', { status: 404, headers: CORS });
  return new Response(new Uint8Array(m.veri), { headers: { ...CORS, 'Content-Type': m.mime, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
}

export default {
  async fetch(req, env, ctx) {
    const yol = new URL(req.url).pathname;
    try {
      if (yol === '/api.php') return await siteApi(req, env, ctx);
      if (yol === '/yonetim/api.php') return await yonetimApi(req, env);
      if (yol.startsWith('/yuklemeler/')) return await gorselSun(req, env, yol);
      if (yol === '/reklam-medya' || yol.startsWith('/reklam-medya/')) return await reklamMedya(req, env, yol);
      if (yol === '/sitemap.xml' || yol === '/aracimi-sat' || yol.startsWith('/aracimi-sat/') || yol === '/arac-degerleme' || yol.startsWith('/arac-degerleme/') || yol === '/rehber' || yol.startsWith('/rehber/') || yol === '/noter-masrafi-hesaplama' || yol === '/noter-masrafi-hesaplama/' || yol === '/hesaplamalar' || yol === '/hesaplamalar/' || yol === '/gizlilik' || yol === '/gizlilik/' || ARAC_SLUGLAR.includes(yol.replace(/^\/|\/$/g, ''))) return await seoSayfa(req, env, ctx, () => db(env), yol);
    } catch (e) {
      console.error(e);
      return json({ hata: 'Sunucu hatası: ' + (e && e.message ? e.message : e) }, 500);
    }
    return env.ASSETS.fetch(req);
  },
  // bilgi@otokabul.com.tr'ye gelen e-postalar: Gmail'e iletilir, panele kaydedilir, WhatsApp'a haber verilir
  async email(message, env, ctx) {
    let D = null, A = {};
    try { D = await db(env); A = await ayarlar(D); } catch (e) { console.error(e); }
    const hedef = str(A.bildirim_eposta).trim() || 'kaniirfanozcan@gmail.com';
    await message.forward(hedef);
    const kimden = baslikCoz(message.headers.get('from') || message.from);
    const konu = baslikCoz(message.headers.get('subject') || '(konusuz)');
    const adres = (kimden.match(/<([^>]+)>/) || [, message.from])[1];
    const ad = kimden.replace(/<[^>]*>/, '').replace(/"/g, '').trim() || adres;
    // Apple (iCloud/Apple Kimliği) e-postaları: yalnızca Gmail'e iletilir; panele ve WhatsApp'a düşmez
    if (/(^|[@.])apple\.com$/i.test(str(adres).trim())) return;
    if (D) ctx.waitUntil((async () => {
      const r = await D.prepare("INSERT INTO mesajlar(tarih, kaynak, ad, eposta, konu, mesaj, eposta_durum) VALUES(?, 'eposta', ?, ?, ?, ?, ?)")
        .bind(simdi(), kes(ad, 120), kes(adres, 120), kes(konu, 200), 'Tam metni ' + hedef + ' adresinde.', 'iletildi: ' + hedef).run();
      const wd = await anlikBildir(A, `📧 ${message.to} adresine yeni e-posta\nKimden: ${kimden}\nKonu: ${konu}`);
      await D.prepare('UPDATE mesajlar SET wa_durum = ? WHERE id = ?').bind(wd, r.meta.last_row_id).run();
    })().catch((e) => console.error(e)));
  },
};
