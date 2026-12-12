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
    A = a; F = f; const x = app.initializeApp(ayar); auth = a.getAuth(x); db = f.getFirestore(x);
    if (emu) { a.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); f.connectFirestoreEmulator(db, '127.0.0.1', 8085); }
    a.onAuthStateChanged(auth, degisti);
  } catch (e) { console.error(e); if (ANKET_ACIK) $('anketDurum').textContent = 'Ankete bağlanılamadı. İnternetini kontrol edip sayfayı yenile.'; }
}
let kayitSuruyor = false;
async function degisti(u) {
  if (kayitSuruyor) return;
  ben = u; profil = null; oyum = null; tur();
  if (!u) { cubuk(); anketCiz(null); skorCiz([]); return kapi(hesapIste() ? 'kayit' : 'ilk'); }
  try { const d = await F.getDoc(F.doc(db, 'uyeler', u.uid)); profil = d.exists() ? d.data() : null; } catch (e) { console.error(e); }
  if (!profil) profil = { ad: u.isAnonymous ? 'Misafir' : 'Oyuncu', emoji: '🎮', foto: '' };
  hazir(); if (u.isAnonymous && hesapIste()) kapi('kayit');
}
// günlük süre (sure.js) misafirde ve hesapta farklıdır
function tur() { if (!ben) yerel.sil('uye_turu'); else yerel.set('uye_turu', ben.isAnonymous ? 'misafir' : 'uye'); }
function hesapIste() { const u = new URL(location); if (!u.searchParams.has('hesap')) return false; u.searchParams.delete('hesap'); history.replaceState(null, '', u); return true; }
window.Sure.hesapAc = () => kapi('kayit');
window.Sure.degisti = () => { if (profil) cubuk(); };
function hazir() { tur(); $('kapi').close(); cubuk(); anketYukle(); skorYukle(); }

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
  try { const [m, ...s] = await Promise.all([F.getDoc(F.doc(db, 'oylar', ben.uid)), ...SECENEK.map(x => F.getCount(F.query(k, F.where('oy', '==', x[0]))))]); oyum = m.exists() ? m.data().oy : null; anketCiz(s.map(x => x.data().count)); } catch (e) { console.error(e); $('anketDurum').textContent = 'Oylar yüklenemedi. Sayfayı yenile.'; }
}
function oyVer(id) { if (!ben) return kapi('ilk'); if (id !== oyum) window.Sure.oyReklami(() => oyKaydet(id)); }
async function oyKaydet(id) { $('anketDurum').textContent = 'Kaydediliyor...'; try { await F.setDoc(F.doc(db, 'oylar', ben.uid), { oy: id }); await anketYukle(); } catch (e) { console.error(e); $('anketDurum').textContent = 'Oyun kaydedilemedi, tekrar dene.'; } }

/* ---- futbol skor yarışı ---- */
function skorCiz(l) { $('skor').hidden = !l.length; $('skorListe').replaceChildren(...l.map(p => { const s = document.createElement('li'); if (p.id === ben?.uid) s.className = 'benim'; s.append(resim({ emoji: p.emoji }, 30), Object.assign(document.createElement('span'), { textContent: p.ad }), Object.assign(document.createElement('b'), { textContent: p.puan })); return s; })); }
async function skorYukle() {
  try { // bu cihazdaki puan, hangi hesapla kazanıldıysa ona yazılır
    const puan = Math.min(1e6, Math.max(0, parseInt(yerel.get('fut_puan')) || 0)), sahip = yerel.get('fut_sahip');
    if (puan && (!sahip || sahip === ben.uid)) { const r = F.doc(db, 'skorlar', ben.uid), e = await F.getDoc(r); if (!e.exists() || e.data().puan < puan || e.data().emoji !== profil.emoji || e.data().ad !== profil.ad) await F.setDoc(r, { ad: profil.ad, emoji: profil.emoji, puan: Math.max(puan, e.exists() ? e.data().puan : 0) }); yerel.set('fut_sahip', ben.uid); }
    const q = await F.getDocs(F.query(F.collection(db, 'skorlar'), F.orderBy('puan', 'desc'), F.limit(10))); skorCiz(q.docs.map(d => ({ id: d.id, ...d.data() })));
  } catch (e) { console.error(e); }
}
setInterval(() => { if (ben && !document.hidden) anketYukle(); }, 60000);
addEventListener('pageshow', e => { if (e.persisted && ben) hazir(); });
