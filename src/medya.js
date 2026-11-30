// Reklam medyası deposu: reklam afişleri/görselleri. Panelden onaylanır, ayda bir otomatik arşive geçer.
// arsiv: 0 = otomatik (önceki aylar arşivde), 1 = elle arşivde, 2 = elle aktifte
let hazir = false;
export async function medyaTablo(D) {
  if (hazir) return;
  await D.prepare("CREATE TABLE IF NOT EXISTS reklam_medya (ad TEXT PRIMARY KEY, mime TEXT, veri BLOB, tarih TEXT, aciklama TEXT DEFAULT '', onay TEXT DEFAULT 'bekliyor', arsiv INTEGER DEFAULT 0)").run();
  const { results } = await D.prepare('PRAGMA table_info(reklam_medya)').all();
  const s = new Set(results.map((c) => c.name));
  const ek = [];
  if (!s.has('aciklama')) ek.push(D.prepare("ALTER TABLE reklam_medya ADD COLUMN aciklama TEXT DEFAULT ''"));
  if (!s.has('onay')) ek.push(D.prepare("ALTER TABLE reklam_medya ADD COLUMN onay TEXT DEFAULT 'bekliyor'"));
  if (!s.has('arsiv')) ek.push(D.prepare('ALTER TABLE reklam_medya ADD COLUMN arsiv INTEGER DEFAULT 0'));
  if (ek.length) await D.batch(ek);
  hazir = true;
}
