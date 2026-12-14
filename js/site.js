import { FIREBASE, ANKET_ACIK } from './ayar.js';
const $ = id => document.getElementById(id);
const yerel = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} }, sil(k) { try { localStorage.removeItem(k); } catch {} } };
const emu = location.hostname === 'localhost' && new URLSearchParams(location.search).has('emu'); // yerel deneme
const ayar = emu ? { apiKey: 'deneme', projectId: 'demo-7b' } : FIREBASE;
const V = 'https://www.gstatic.com/firebasejs/12.6.0/';
const SECENEK = [['formula-1', 'Formula 1', 'Altan', '#ff4b3e'], ['kedi-tarotu', 'Kedi Tarotu', 'Aden', '#9b7bff'], ['araba-tasarla', 'Kendi Arabanı Tasarla!', 'Can', '#ffb02e'], ['sampiyonlar-ligi', 'Şampiyonlar Ligi', 'İlker', '#3ecf7a']];
const EMOJI = ['🦊', '🐼', '🐯', '🦁', '🐸', '🐙', '🦄', '🐱', '🐶', '🐵', '🤖', '👽', '🚀', '⚽', '🏎️', '🎮'];
let A, F, auth, db, ben = null, profil = null, oyum = null, yeniFoto;

if (ayar) basla();
async function basla() {
  if (ANKET_ACIK) anketCiz(null);
  try {
    const [app, a, f] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore-lite.js')]);
    A = a; F = f; turnuvaCiz(); const x = app.initializeApp(ayar); auth = a.getAuth(x); db = f.getFirestore(x);
    if (emu) { a.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); f.connectFirestoreEmulator(db, '127.0.0.1', 8085); }
    a.onAuthStateChanged(auth, degisti);
  } catch (e) { console.error(e); if (ANKET_ACIK) $('anketDurum').textContent = 'Ankete bağlanılamadı. İnternetini kontrol edip sayfayı yenile.'; }
}
let kayitSuruyor = false;
async function degisti(u) {
  if (kayitSuruyor) return;
  ben = u; profil = null; oyum = null; tur();
  if (!u) { cubuk(); anketCiz(null); skorCiz([]); panoCiz(null); turnuvaYukle(); return kapi(hesapIste() ? 'kayit' : 'ilk'); }
  try { const d = await F.getDoc(F.doc(db, 'uyeler', u.uid)); profil = d.exists() ? d.data() : null; } catch (e) { console.error(e); }
  if (!profil) profil = { ad: u.isAnonymous ? 'Misafir' : 'Oyuncu', emoji: '🎮', foto: '' };
  hazir(); if (u.isAnonymous && hesapIste()) kapi('kayit');
}
// günlük süre (sure.js) misafirde ve hesapta farklıdır
function tur() { if (!ben) yerel.sil('uye_turu'); else yerel.set('uye_turu', ben.isAnonymous ? 'misafir' : 'uye'); }
function hesapIste() { const u = new URL(location); if (!u.searchParams.has('hesap')) return false; u.searchParams.delete('hesap'); history.replaceState(null, '', u); return true; }
window.Sure.hesapAc = () => kapi('kayit');
window.Sure.degisti = () => { if (profil) cubuk(); };
function hazir() { tur(); $('kapi').close(); cubuk(); anketYukle(); skorYukle(); turnuvaYukle(); }

/* ---- 20:00-22:00 anket kazananı (turnuva öncesi, sitenin en üstünde) ---- */
const TURNUVA_BAS = new Date(2026, 11, 14, 22, 0), TURNUVA_BASLA = new Date(2026, 11, 15, 16, 0); // ön kayıt ve turnuva başlangıcı
const RENKLER = ['#ff4b3e', '#9b7bff', '#ffb02e', '#3ecf7a', '#3b82f6', '#ff6fb5'];
function panoCiz(say) {
  const p = $('pano'), s = new Date(), saat = s.getHours() + s.getMinutes() / 60, top = say ? Math.max(...say) : 0;
  if (!ANKET_ACIK || s >= TURNUVA_BASLA || saat < 20 || saat >= 22 || !top) { p.hidden = true; return; }
  const i = say.indexOf(top), [, oyun, kim, renk] = SECENEK[i];
  p.style.setProperty('--r', renk); p.replaceChildren(Object.assign(document.createElement('h3'), { textContent: '🏆 Anket kazananı: ' + kim }), Object.assign(document.createElement('p'), { textContent: oyun + ' · ' + top + ' oy · 22:00’e kadar burada kalır' })); p.hidden = false;
}

/* ---- turnuva ön kaydı (22:00'de açılır, Salı 16:00'da kapanır) ---- */
let turnuvaKayit = null;
async function turnuvaYukle() {
  if (!ben) { turnuvaKayit = null; return turnuvaCiz(); }
  try { const d = await F.getDoc(F.doc(db, 'turnuva', ben.uid)); turnuvaKayit = d.exists() ? d.data() : null; } catch (e) { console.error(e); }
  turnuvaCiz();
}
const turnuvaFaz = () => { const s = new Date(); return s < TURNUVA_BAS ? 'bekle' : s < TURNUVA_BASLA ? 'acik' : 'bitti'; };
let turnuvaSonFaz = null;
function turnuvaCiz() {
  const s = new Date(), k = $('turnuvaKayit'); $('turnuva').hidden = false; k.replaceChildren(); turnuvaSonFaz = turnuvaFaz();
  const p = t => Object.assign(document.createElement('p'), { textContent: t });
  if (s < TURNUVA_BAS) return k.append(p('Ön kayıt bu gece 22:00’de açılacak.'));
  if (s >= TURNUVA_BASLA) return k.append(p('Ön kayıt kapandı, turnuva başladı.'));
  if (!ben) { k.append(p('Ön kayıt için önce giriş yap.')); const b = document.createElement('button'); b.className = 'dugme'; b.textContent = 'Giriş yap'; b.onclick = () => kapi('ilk'); return k.append(b); }
  const f = document.createElement('form');
  f.innerHTML = `<fieldset><legend>Cinsiyet</legend><label><input type="radio" name="cins" value="kiz" required> Kız</label><label><input type="radio" name="cins" value="erkek"> Erkek</label></fieldset>
    <label>Takma ad<input name="ad" required minlength="2" maxlength="16" autocomplete="off"></label>
    <fieldset><legend>Karakter</legend>
      <div class="tKarakter"><img id="tKarResim" alt="" hidden><span id="tKarYok">Henüz karakter yok.</span></div>
      <a class="dugme ikinci" href="karakter/" style="margin-top:0">🎨 3D stüdyoda karakterini yap</a>
    </fieldset>
    <p class="hata" id="tHata" role="alert"></p><button class="dugme">${turnuvaKayit ? 'Kaydı güncelle' : 'Ön kaydı gönder'}</button>`;
  if (turnuvaKayit) { if (f.elements.cins) for (const r of f.elements.cins) r.checked = r.value === turnuvaKayit.cinsiyet; f.elements.ad.value = turnuvaKayit.ad; }
  if (turnuvaKayit) f.insertAdjacentHTML('afterbegin', '<p>Kaydın alındı. Bilgilerini aşağıdan değiştirebilirsin.</p>');
  const resim = localStorage.getItem('karakter_resim') || turnuvaKayit?.resim;
  if (resim) { f.querySelector('#tKarResim').src = resim; f.querySelector('#tKarResim').hidden = false; f.querySelector('#tKarYok').hidden = true; }
  f.onsubmit = async e => {
    e.preventDefault(); const d = new FormData(f), ad = d.get('ad').trim(), hata = f.querySelector('#tHata'); hata.textContent = '';
    if (ad.length < 2) return hata.textContent = 'Takma ad en az 2 karakter olsun.';
    let karakter, kr; try { karakter = JSON.parse(localStorage.getItem('karakter_taslak') || 'null'); kr = localStorage.getItem('karakter_resim'); } catch {}
    if (!karakter || !kr) return hata.textContent = 'Önce karakterini 3D stüdyoda oluştur.';
    try { await F.setDoc(F.doc(db, 'turnuva', ben.uid), { cinsiyet: d.get('cins'), ad, karakter, resim: kr }); await turnuvaYukle(); }
    catch (x) { console.error(x); hata.textContent = 'Kaydedilemedi, tekrar dene.'; }
  };
  k.append(f);
}

/* ---- üst çubuk ---- */
function resim(p, b) { const e = document.createElement('span'); e.className = 'pp'; e.style.cssText = `width:${b}px;height:${b}px;font-size:${b * .56}px`; if (p.foto?.startsWith('data:image/')) { const i = new Image(); i.src = p.foto; i.alt = ''; e.append(i); } else e.textContent = p.emoji; return e; }
function cubuk() {
  const c = $('cubuk'); c.replaceChildren(); const b = document.createElement('button');
  if (profil) { b.append(resim(profil, 34), Object.assign(document.createElement('b'), { textContent: profil.ad })); if (ben.isAnonymous) b.append(Object.assign(document.createElement('small'), { textContent: 'misafir' })); b.onclick = () => kapi('profil');
    { const s = document.createElement('button'); s.id = 'sureB'; s.textContent = 'Kalan süre: ' + window.Sure.sureYaz(window.Sure.kalan()); s.onclick = () => window.Sure.ac('kazan'); c.append(s); } }
  else { b.textContent = 'Giriş yap'; b.onclick = () => kapi('ilk'); } c.append(b);
}

/* ---- giriş penceresi ---- */
const emojiSec = s => `<div class="emo" role="radiogroup" aria-label="Profil simgesi">${EMOJI.map(e => `<label><input type="radio" name="emoji" value="${e}" ${e === s ? 'checked' : ''}><span>${e}</span></label>`).join('')}</div>`;
const fotoSec = `<div class="fotoS"><span id="onz"></span><label class="dugme ikinci">Fotoğraf seç<input type="file" id="foto" accept="image/*" hidden></label><button type="button" class="yazi" id="fotoSil">Kaldır</button></div><p class="not">Fotoğrafını sadece sen görürsün. Başkaları simgeni görür.</p>`;
function kapi(ne) {
  const k = $('kapi'), i = $('kapiIc'), rs = EMOJI[Math.random() * EMOJI.length | 0]; yeniFoto = profil?.foto || '';
  const geri = '<button type="button" class="yazi" id="geri">Geri</button>', hata = '<p class="hata" role="alert" id="hata"></p>';
  i.innerHTML = {
    ilk: `<h2>Hoş geldin!</h2><p>Ankete oy vermek ve skor yarışına girmek için birini seç.</p><button class="dugme" data-n="giris">Giriş yap</button><button class="dugme ikinci" data-n="kayit">Hesap aç</button><button class="dugme ucuncu" data-n="misafir">Misafir olarak gir</button>`,
    giris: `<h2>Giriş yap</h2><form><label>Kullanıcı adı<input name="ad" autocomplete="username" required maxlength="16"></label><label>Şifre<input name="sifre" type="password" autocomplete="current-password" required></label>${hata}<button class="dugme">Giriş yap</button>${geri}</form>`,
    kayit: `<h2>Hesap aç</h2><form><label>Kullanıcı adı<input name="ad" autocomplete="username" required minlength="3" maxlength="16"></label><label>Şifre (en az 6 karakter)<input name="sifre" type="password" autocomplete="new-password" required minlength="6"></label><p class="not">Soyadını yazma. Başka yerde kullandığın şifreyi kullanma. Şifreni unutursan geri alınamaz.</p>${emojiSec(rs)}${fotoSec}${hata}<button class="dugme">Hesabı aç</button>${geri}</form>`,
    misafir: `<h2>Misafir girişi</h2><form><label>Takma adın<input name="ad" required minlength="2" maxlength="16" autocomplete="off"></label>${emojiSec(rs)}${hata}<button class="dugme">Oyunlara geç</button>${geri}</form>`,
    profil: profil ? `<h2></h2><form>${emojiSec(profil.emoji)}${ben?.isAnonymous ? '' : fotoSec}${hata}<button class="dugme">Kaydet</button></form>${ben?.isAnonymous ? '<button class="dugme ikinci" data-n="kayit">Hesap aç (oyun kalır)</button>' : ''}<button class="dugme ucuncu" id="cik">Çıkış yap</button><button class="yazi" id="kapat">Kapat</button>` : '',
  }[ne];
  i.querySelectorAll('[data-n]').forEach(b => b.onclick = () => kapi(b.dataset.n));
  if (ne === 'profil') { i.querySelector('h2').textContent = profil.ad; $('cik').onclick = () => A.signOut(auth); $('kapat').onclick = () => k.close(); }
  if ($('geri')) $('geri').onclick = () => profil ? kapi('profil') : kapi('ilk');
  const f = i.querySelector('form'), onz = () => { if ($('onz')) $('onz').replaceChildren(resim({ foto: yeniFoto, emoji: f.emoji.value }, 64)); };
  if ($('foto')) { onz(); $('foto').onchange = async e => { try { yeniFoto = await kucult(e.target.files[0]); onz(); } catch { $('hata').textContent = 'Bu fotoğraf açılamadı, başka bir tane dene.'; } }; $('fotoSil').onclick = () => { yeniFoto = ''; onz(); }; i.querySelectorAll('[name=emoji]').forEach(r => r.onchange = onz); }
  if (f) f.onsubmit = async e => {
    e.preventDefault(); const b = f.querySelector('button.dugme'); b.disabled = true; $('hata').textContent = '';
    try { await gonder(ne, f); } catch (h) { console.warn(h); $('hata').textContent = HATA[h.code] || h.tr || 'Olmadı, internetini kontrol edip tekrar dene.'; } kayitSuruyor = false; b.disabled = false;
  };
  if (!k.open) k.showModal(); k.dataset.zorunlu = profil ? '' : '1';
}
const HATA = { 'auth/email-already-in-use': 'Bu kullanıcı adı alınmış, başka bir ad dene.', 'auth/credential-already-in-use': 'Bu kullanıcı adı alınmış, başka bir ad dene.', 'auth/invalid-credential': 'Kullanıcı adı ya da şifre yanlış.', 'auth/user-not-found': 'Kullanıcı adı ya da şifre yanlış.', 'auth/wrong-password': 'Kullanıcı adı ya da şifre yanlış.', 'auth/weak-password': 'Şifre en az 6 karakter olmalı.', 'auth/too-many-requests': 'Çok fazla deneme oldu. Birkaç dakika bekle.' };
function posta(ad) { // Firebase e-posta ister; kullanıcı adından gerçek olmayan bir adres üretilir
  const s = ad.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]); if (!/^[a-z0-9_.-]{3,16}$/.test(s) || /^\.|\.$|\.\./.test(s)) throw { tr: 'Kullanıcı adı 3-16 karakter olsun: harf, rakam, _ ve - kullanabilirsin.' }; return s + '@oyunlar7b.invalid';
}
async function gonder(ne, f) {
  const ad = f.ad?.value.trim(), yaz = p => F.setDoc(F.doc(db, 'uyeler', auth.currentUser.uid), p);
  if (ne === 'giris') return void await A.signInWithEmailAndPassword(auth, posta(ad), f.sifre.value);
  if (ne === 'profil') { const p = { ad: profil.ad, emoji: f.emoji.value, foto: yeniFoto }; await yaz(p); profil = p; return hazir(); }
  if (ad.length < 2) throw { tr: 'Takma ad en az 2 karakter olsun.' };
  const p = { ad, emoji: f.emoji.value, foto: ne === 'kayit' ? yeniFoto : '' }; kayitSuruyor = true;
  if (ne === 'misafir') await A.signInAnonymously(auth);
  else if (auth.currentUser?.isAnonymous) await A.linkWithCredential(auth.currentUser, A.EmailAuthProvider.credential(posta(ad), f.sifre.value));
  else await A.createUserWithEmailAndPassword(auth, posta(ad), f.sifre.value);
  ben = auth.currentUser; profil = p; await yaz(p); hazir(); window.Sure.ac('uyari');
}
async function kucult(d) { // 160 px kare; konum gibi gizli bilgiler de silinmiş olur
  const b = await createImageBitmap(d), s = Math.min(b.width, b.height), c = document.createElement('canvas'); c.width = c.height = 160; c.getContext('2d').drawImage(b, (b.width - s) / 2, (b.height - s) / 2, s, s, 0, 0, 160, 160); return c.toDataURL('image/jpeg', .8);
}
$('kapi').addEventListener('cancel', e => { if (e.target.dataset.zorunlu) e.preventDefault(); });

/* ---- anket ---- */
function anketCiz(say) {
  if (!ANKET_ACIK) return; $('anket').hidden = false; const top = say ? say.reduce((a, b) => a + b, 0) : 0;
  $('anketListe').replaceChildren(...SECENEK.map(([id, ad, kim, renk], i) => {
    const b = document.createElement('button'), y = top ? Math.round(say[i] / top * 100) : 0; b.className = 'oy' + (oyum === id ? ' benim' : ''); b.style.setProperty('--r', renk); b.style.setProperty('--y', y + '%'); b.setAttribute('aria-pressed', oyum === id);
    const s = document.createElement('span'); s.textContent = `${i + 1}. ${ad} - ${kim}`; const n = document.createElement('b'); n.textContent = say ? `${say[i]} oy, %${y}` : ''; b.append(s, n); b.onclick = () => oyVer(id); return b;
  }));
  $('anketDurum').textContent = !say ? 'Oy vermek için dokun.' : oyum ? `Toplam ${top} oy. Fikrini değiştirirsen başka seçeneğe dokun.` : `Toplam ${top} oy. Oy vermek için dokun.`;
}
async function anketYukle() {
  if (!ANKET_ACIK || !ben) return; const k = F.collection(db, 'oylar');
  try { const [m, ...s] = await Promise.all([F.getDoc(F.doc(db, 'oylar', ben.uid)), ...SECENEK.map(x => F.getCount(F.query(k, F.where('oy', '==', x[0]))))]); oyum = m.exists() ? m.data().oy : null; const say = s.map(x => x.data().count); anketCiz(say); panoCiz(say); } catch (e) { console.error(e); $('anketDurum').textContent = 'Oylar yüklenemedi. Sayfayı yenile.'; }
}
function oyVer(id) { if (!ben) return kapi('ilk'); if (id !== oyum) window.Sure.oyReklami(() => oyKaydet(id)); }
async function oyKaydet(id) { $('anketDurum').textContent = 'Kaydediliyor...'; try { await F.setDoc(F.doc(db, 'oylar', ben.uid), { oy: id }); await anketYukle(); } catch (e) { console.error(e); $('anketDurum').textContent = 'Oyun kaydedilemedi, tekrar dene.'; } }

/* ---- skor tabloları ---- */
const SKOR = [
  { id: 'f1', ad: 'Formula 1', alt: 'Yarışlarda toplanan puan', renk: '#ff4b3e', emoji: '🏎️', topla: true },
  { id: 'kedi', ad: 'Kedi Tarotu', alt: 'En yüksek bahçe puanı', renk: '#9b7bff', emoji: '🐈‍⬛', eski: 'kedi_tarot_best' },
  { id: 'araba', ad: 'Kendi Arabanı Tasarla!', alt: 'En yüksek test puanı', renk: '#ffb02e', emoji: '🛠️', eski: 'araba_rekor' },
  { id: 'futbol', ad: 'Şampiyonlar Ligi', alt: 'Maçlarda toplanan puan', renk: '#3ecf7a', emoji: '⚽', eski: 'fut_puan', topla: true },
];
const skorYol = o => o.id === 'futbol' ? ['skorlar'] : ['tablolar', o.id, 'skorlar'];
function skorCiz(l) {
  $('skor').hidden = !l.length; $('skorListe').replaceChildren(...l.map(({ o, satir }) => {
    const k = document.createElement('div'), yaz = (e, t, c = '') => Object.assign(document.createElement(e), { textContent: t, className: c }); k.className = 'tablo'; k.style.setProperty('--r', o.renk); k.append(yaz('h3', o.emoji + ' ' + o.ad), yaz('p', o.alt));
    if (!satir) k.append(yaz('p', 'Skorlar yüklenemedi. Sayfayı yenile.', 'bosT')); else if (!satir.length) k.append(yaz('p', 'Henüz skor yok, ilk sen ol!', 'bosT'));
    else { const ol = document.createElement('ol'); ol.append(...satir.map((p, i) => { const s = document.createElement('li'); if (p.id === ben?.uid) s.className = 'benim'; s.append(yaz('i', i + 1), resim({ emoji: p.emoji }, 30), yaz('span', p.ad, 'ad'), yaz('b', p.puan)); return s; })); k.append(ol); } return k;
  }));
}
// oyunların bıraktığı puanı, o an girişli olan hesaba yazar
async function skorGonder(o) {
  const r = F.doc(db, ...skorYol(o), ben.uid), bek = 'skor_bek_' + o.id, goc = 'skor_goc_' + o.id, d = await F.getDoc(r), var_ = d.exists() ? d.data() : null, sunucu = var_?.puan || 0;
  let p = Math.max(0, Math.round(+yerel.get(bek)) || 0);
  if (o.eski && !yerel.get(goc)) { // tablolar gelmeden önceki rekorlar, cihazın sahibi olan hesaba bir kez aktarılır
    const sahip = yerel.get('fut_sahip'); if (!sahip || sahip === ben.uid) { const e = Math.max(0, parseInt(yerel.get(o.eski)) || 0); p = o.topla ? Math.max(p, e - sunucu) : Math.max(p, e); }
  }
  const puan = Math.min(1e6, o.topla ? sunucu + p : Math.max(sunucu, p)); yerel.sil(bek);
  try { if (puan && (puan !== sunucu || var_.ad !== profil.ad || var_.emoji !== profil.emoji)) await F.setDoc(r, { ad: profil.ad, emoji: profil.emoji, puan }); if (o.eski) yerel.set(goc, '1'); }
  catch (e) { window.Sure.skor(o.id, p, o.topla); throw e; }
}
let skorda = false;
async function skorYukle() {
  if (skorda || !ben) return; skorda = true; const kim = ben.uid;
  const l = await Promise.all(SKOR.map(async o => {
    try { await skorGonder(o); } catch (e) { console.error(e); }
    try { const q = await F.getDocs(F.query(F.collection(db, ...skorYol(o)), F.orderBy('puan', 'desc'), F.limit(5))); return { o, satir: q.docs.map(d => ({ id: d.id, ...d.data() })) }; } catch (e) { console.error(e); return { o }; }
  })); skorda = false; if (ben?.uid === kim) skorCiz(l); else if (ben) skorYukle();
}
setInterval(() => { if (document.hidden) return; if (ben) anketYukle(); if (turnuvaFaz() !== turnuvaSonFaz) turnuvaCiz(); }, 60000);
addEventListener('pageshow', e => { if (e.persisted && ben) hazir(); });
