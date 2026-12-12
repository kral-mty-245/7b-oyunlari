// Günlük oyun süresi, ödüllü reklam ve ana sayfa banner'ı. Her oyunun <head> kısmına eklenir: <script src="../js/sure.js"></script>
// Misafirin ve hesabı olanın günlük süresi farklı, reklam ödülleri aynıdır.
(() => {
  // AdSense yayıncı numaran: 'ca-pub-...' . Boşken web sitesinde reklam çıkmaz.
  const ADSENSE = 'ca-pub-3369384630422604';
  const BANNER = '9245925775'; // AdSense görüntülü reklam biriminin numarası
  const MISAFIR_DK = 10, UYE_DK = 30;
  // Aynı gün izlenen kaçıncı reklam kaç dakika ekler (4. reklamda toplam 30 dakika olur)
  const DAKIKA = [5, 5, 5, 15, 5];
  const GUN = 864e5;
  const uygulama = navigator.userAgent.includes('7BOyunlariApp');
  const oyunda = !document.currentScript.hasAttribute('data-ana');
  const kok = oyunda ? '../' : './';

  const oku = () => { let d; try { d = JSON.parse(localStorage.getItem('misafir_sure')); } catch {} d = d || {}; const b = new Date(), g = `${b.getFullYear()}-${b.getMonth() + 1}-${b.getDate()}`; return d.gun === g ? d : { gun: g, sn: 0, ekDk: 0, reklam: 0, serbest: d.serbest || 0 }; };
  const yaz = d => { try { localStorage.setItem('misafir_sure', JSON.stringify(d)); } catch {} };
  const misafir = () => { try { return localStorage.getItem('uye_turu') !== 'uye'; } catch { return true; } };
  const gunluk = () => misafir() ? MISAFIR_DK : UYE_DK;
  const kalan = () => { const d = oku(); return d.serbest > Date.now() ? Infinity : Math.max(0, (gunluk() + d.ekDk) * 60 - d.sn); };
  function odulVer() {
    const d = oku(); d.reklam++; let m;
    if (d.reklam >= 10) { d.serbest = Math.max(d.serbest, Date.now() + 2 * GUN); d.reklam = 0; m = '2 gün boyunca sınırsız oynayabilirsin!'; }
    else if (d.reklam === 6) { d.serbest = Math.max(d.serbest, Date.now() + GUN); m = '1 gün boyunca sınırsız oynayabilirsin!'; }
    else if (d.reklam > 6) m = `${10 - d.reklam} reklam daha izlersen 2 gün sınırsız olur.`;
    else { d.ekDk += DAKIKA[d.reklam - 1]; m = `+${DAKIKA[d.reklam - 1]} dakika kazandın!`; }
    yaz(d); return m;
  }
  const sonraki = n => n < 5 ? `+${DAKIKA[n]} dakika` : n === 5 ? '1 gün sınırsız' : n === 9 ? '2 gün sınırsız' : `2 güne ${10 - n} reklam`;
  const sureYaz = s => s === Infinity ? 'sınırsız' : s >= 60 ? `${Math.ceil(s / 60)} dakika` : `${Math.ceil(s)} saniye`;

  /* ---- oyunu durdurma: pencere açıkken kareler ve sesler bekler ---- */
  let dur = false, bekleyen = []; const sesler = [], raf = window.requestAnimationFrame.bind(window);
  if (oyunda) {
    window.requestAnimationFrame = f => dur ? (bekleyen.push(f), 0) : raf(t => dur ? bekleyen.push(f) : f(t));
    for (const ad of ['AudioContext', 'webkitAudioContext']) if (window[ad]) { const A = window[ad]; window[ad] = class extends A { constructor(...a) { super(...a); sesler.push(this); } resume() { return dur ? Promise.resolve() : super.resume(); } }; }
  }
  function durdur(v) { if (!oyunda || dur === v) return; dur = v; sesler.forEach(s => (v ? s.suspend() : s.resume()).catch?.(() => {})); if (!v) { const b = bekleyen; bekleyen = []; b.forEach(f => raf(f)); } else dispatchEvent(new Event('blur')); }

  /* ---- pencere ---- */
  let pen, ic, mod = '', bilgi = '';
  function kur() {
    if (pen) return; const st = document.createElement('style');
    st.textContent = `#surePen{margin:auto;width:min(430px,calc(100vw - 24px));max-height:calc(100dvh - 20px);overflow:auto;touch-action:pan-y;background:#1d1a2b;color:#fff;border:2px solid #4a4268;border-radius:18px;padding:20px;font:16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left;box-sizing:border-box}
#surePen *{box-sizing:border-box}#surePen::backdrop{background:#0b0912e6}#surePen h2{font:850 25px/1.15 system-ui,sans-serif;color:#fff;margin:0 0 8px;letter-spacing:0}#surePen p{margin:0 0 12px;font-size:16px;text-align:left}
#surePen ul{list-style:none;margin:0 0 12px;padding:0}#surePen li{display:flex;justify-content:space-between;gap:12px;margin:0;padding:8px 2px;border-bottom:1px solid #37314f;font-size:15px}#surePen li b{white-space:nowrap}#surePen li.ok{color:#7be39d}
#surePen button,#surePen a{display:block;width:100%;margin:8px 0 0;padding:13px;border:0;border-radius:12px;background:#37314f;color:#fff;font:750 16px/1.2 system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer}#surePen .ana{background:#ffd400;color:#12101c}#surePen button:disabled{opacity:.5;cursor:default}#surePen .ince{background:none;padding:10px;opacity:.85}
#surePen :focus-visible{outline:3px solid #fff;outline-offset:2px}#surePen .dm{min-height:1.4em;margin:10px 0 0;color:#ffd400;font-size:15px}
#sureNot{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:99;background:#1d1a2bf2;color:#fff;border:2px solid #ffd400;border-radius:12px;padding:10px 16px;font:700 15px system-ui,sans-serif;pointer-events:none;white-space:nowrap}
@media(orientation:landscape) and (max-height:520px){#surePen{width:min(640px,calc(100vw - 24px));padding:14px 18px}#surePen ul{display:grid;grid-template-columns:1fr 1fr;column-gap:22px;margin-bottom:4px}#surePen li{padding:5px 2px}#surePen p{margin-bottom:6px;font-size:15px}#surePen h2{font-size:21px;margin-bottom:4px}#surePen .dg{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}#surePen button,#surePen a{padding:10px}#surePen .dm{margin-top:4px}}`;
    document.head.append(st); pen = document.createElement('dialog'); pen.id = 'surePen'; ic = document.createElement('div'); pen.append(ic); document.body.append(pen);
    // oyunun tuş ve dokunma dinleyicileri pencereyi bozmasın
    for (const o of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown']) pen.addEventListener(o, e => e.stopPropagation());
    pen.addEventListener('cancel', e => { if (oyunda && kalan() <= 0) e.preventDefault(); }); pen.addEventListener('close', () => { if (gizli || pen.open) return; mod = ''; oyCb = null; bekliyor = false; durdur(false); window.Sure.degisti?.(); if (oyunda && kalan() <= 0) ac('bitti'); });
  }
  const hesapAc = () => { if (window.Sure.hesapAc) { pen.close(); window.Sure.hesapAc(); } else location.href = kok + '?hesap=1'; };
  function ciz() {
    const d = oku(), k = kalan(), var_ = reklamVar();
    const ms = misafir();
    if (mod === 'uyari') ic.innerHTML = `<h2>${ms ? 'Misafir hesap' : 'Hesabın hazır'}</h2><p>${ms ? 'Misafir hesaplarda' : 'Hesabınla'} <b>günlük ${gunluk()} dakika</b> oyun hakkı${ms ? '' : 'n'} var. Bugün kalan: <b>${sureYaz(k)}</b>.</p>${ms ? `<p>Ücretsiz hesap açarsan günde ${UYE_DK} dakika oynarsın.</p>` : ''}<div class="dg"><button class="ana" data-i="kapat">Tamam</button>${ms ? '<button data-i="hesap">Hesap aç</button>' : ''}</div>`;
    else if (mod === 'oy') ic.innerHTML = `<h2>Oy ver</h2><p>Oyunun sayılması için <b>kısa 1 reklam</b> izle. Reklam bitince oyun kaydedilir.</p><div class="dg"><button class="ana" data-i="reklam">Reklamı izle ve oy ver</button><button class="ince" data-i="kapat">Vazgeç</button></div><p class="dm" role="status"></p>`;
    else ic.innerHTML = `<h2>${k <= 0 ? 'Bugünkü süren doldu' : 'Oyun süresi'}</h2><p>${k <= 0 ? `${var_ ? `Devam etmek için reklam izle${ms ? ' ya da ücretsiz hesap aç' : ''}.` : (ms ? 'Devam etmek için ücretsiz hesap aç.' : '') + (uygulama ? ' Reklam izleyip süre kazanmak için uygulamayı güncelle.' : '')} Yarın yine ${gunluk()} dakikan olacak.` : `Kalan süren: <b>${sureYaz(k)}</b>`}</p>${var_ ? `<ul>${[[1, '1 reklam', '+5 dakika'], [4, '4 reklam', 'toplam 30 dakika'], [6, '6 reklam', '1 gün sınırsız'], [10, '10 reklam', '2 gün sınırsız']].map(([n, a, b]) => `<li class="${d.reklam >= n ? 'ok' : ''}"><span>${a}</span><b>${b}</b></li>`).join('')}</ul><p>Bugün izlediğin reklam: <b>${d.reklam}</b></p>` : ''}<div class="dg">${var_ ? `<button class="ana" data-i="reklam">Reklam izle (${sonraki(d.reklam)})</button>` : ''}${ms ? `<button class="${var_ ? '' : 'ana'}" data-i="hesap">Hesap aç, günde ${UYE_DK} dakika oyna</button>` : ''}${k > 0 ? `<button class="ince" data-i="kapat">${oyunda ? 'Oyuna devam et' : 'Kapat'}</button>` : oyunda ? `<a class="ince" href="${kok}">Oyun listesine dön</a>` : '<button class="ince" data-i="kapat">Kapat</button>'}</div><p class="dm" role="status"></p>`;
    const m = ic.querySelector('.dm'); if (m) m.textContent = bilgi;
    ic.querySelectorAll('[data-i]').forEach(b => b.onclick = () => ({ kapat: () => pen.close(), hesap: hesapAc, reklam: reklamIzle })[b.dataset.i](b));
    if (mod !== 'uyari' && var_ && !izleniyor) hazirla();
  }
  function ac(m) { if (gizli) return; kur(); mod = m; bilgi = ''; durdur(true); ciz(); if (!pen.open) pen.showModal(); }

  /* ---- reklam: uygulamada AdMob, webde AdSense (H5 oyun reklamı) ---- */
  let oyCb = null, gizli = false, izleniyor = false, goster = null, hazirlaniyor = false, odul = false, yuklendi = false;
  const reklamVar = () => uygulama ? !!window.AndroidReklam : !!ADSENSE;
  const durum = t => { bilgi = t; const m = ic?.querySelector('.dm'); if (m) m.textContent = t; };
  const YOK = 'Şu an gösterilecek reklam yok. Biraz sonra tekrar dene.';
  // anket: reklam izlenince ya da gösterilecek reklam yoksa oy sayılır
  function oySay() { const f = oyCb; oyCb = null; izleniyor = bekliyor = false; if (pen.open) pen.close(); f?.(); }
  function reklamYok(t) { bekliyor = false; if (mod === 'oy') oySay(); else durum(t || YOK); }
  function bitti(kazandi, neden) {
    const acik = gizli || pen.open; izleniyor = gizli = false; goster = null;
    if (mod === 'oy') { if (kazandi || neden) return oySay(); bilgi = 'Reklam bitmeden kapandı, oyun sayılmadı.'; ciz(); if (!pen.open) pen.showModal(); return; }
    const m = kazandi ? odulVer() : neden || 'Reklam bitmeden kapandı, ödül verilmedi.'; if (acik) { bilgi = m; ciz(); if (!pen.open) pen.showModal(); } window.Sure.degisti?.();
  }
  window.__reklamSonuc = s => { if (izleniyor) bitti(s === 'odul', s === 'yok' ? YOK : ''); };
  function betik() { // Google reklam kodu, sayfada bir kez
    if (yuklendi) return; yuklendi = true; window.adsbygoogle = window.adsbygoogle || []; const s = document.createElement('script'); s.async = true; s.crossOrigin = 'anonymous'; s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE; s.setAttribute('data-tag-for-child-directed-treatment', '1'); if (location.hostname === 'localhost') s.setAttribute('data-adbreak-test', 'on');
    s.onerror = () => { hazirlaniyor = yuklendi = false; s.remove(); if (bekliyor) reklamYok('Reklam yüklenemedi. Reklam engelleyici açıksa kapatıp tekrar dene.'); }; document.head.append(s);
  }
  function banner() { // web ana sayfası; uygulamada banner'ı Android tarafı gösterir
    const k = document.getElementById('banner'); if (uygulama || !ADSENSE || !BANNER || !k) return;
    const i = document.createElement('ins'); i.className = 'adsbygoogle'; i.style.display = 'block'; Object.assign(i.dataset, { adClient: ADSENSE, adSlot: BANNER, adFormat: 'horizontal', fullWidthResponsive: 'false' }); if (location.hostname === 'localhost') i.dataset.adtest = 'on';
    k.append(i); betik(); window.adsbygoogle.push({});
  }
  let ayarli = false;
  function hazirla() { // reklam önceden istenir, düğmeye basınca gösterilir
    if (uygulama) return window.AndroidReklam.hazirla(); if (goster || hazirlaniyor) return;
    betik(); if (!ayarli) { ayarli = true; window.adsbygoogle.push({ preloadAdBreaks: 'on', sound: 'on' }); }
    hazirlaniyor = true; odul = false;
    window.adsbygoogle.push({ type: 'reward', name: 'misafir-sure', beforeReward: f => { hazirlaniyor = false; goster = f; if (bekliyor) { bekliyor = false; durum('Reklam hazır, düğmeye tekrar bas.'); } }, beforeAd() {}, afterAd() {}, adViewed() { odul = true; }, adDismissed() { odul = false; },
      adBreakDone: p => { hazirlaniyor = false; if (izleniyor) return bitti(odul && p.breakStatus === 'viewed'); goster = null; if (bekliyor) reklamYok(); } });
  }
  let bekliyor = false, sinir;
  function reklamIzle() {
    if (izleniyor) return;
    if (uygulama) { izleniyor = true; durum('Reklam açılıyor...'); return window.AndroidReklam.goster(); }
    if (goster) { izleniyor = gizli = true; durum(''); pen.close(); return goster(); } // açık pencere reklamın üstünü örtmesin
    bekliyor = true; durum('Reklam hazırlanıyor...'); hazirla();
    // Google yanıt vermezse (site onaylanmadıysa olur) kullanıcı beklemede kalmasın
    clearTimeout(sinir); sinir = setTimeout(() => { if (!bekliyor || goster) return; hazirlaniyor = false; reklamYok(); }, mod === 'oy' ? 6000 : 12000);
  }

  /* ---- sayaç ---- */
  let son = Date.now(), uyardi = false;
  function say() {
    const t = Date.now(), g = Math.min(2, (t - son) / 1000); son = t; if (!oyunda || dur || document.hidden) return; const d = oku(); if (d.serbest > t) return; d.sn += g; yaz(d); const k = kalan();
    if (k <= 0) return ac('bitti'); if (k <= 60 && !uyardi) { uyardi = true; const n = document.createElement('div'); n.id = 'sureNot'; kur(); n.textContent = 'Oyun süren bitiyor: 1 dakika kaldı'; document.body.append(n); setTimeout(() => n.remove(), 4000); } if (k > 60) uyardi = false;
  }
  function oyReklami(f) { if (!reklamVar()) return f(); ac('oy'); oyCb = f; }
  // skor tablosu: puan burada bekler, ana sayfa açılınca hesaba yazılır (site.js). topla: puanlar birikir, yoksa en yükseği tutulur
  function skor(oyun, puan, topla) { const k = 'skor_bek_' + oyun; try { const e = +localStorage.getItem(k) || 0; localStorage.setItem(k, topla ? e + puan : Math.max(e, puan)); } catch {} }
  window.Sure = { skor, kalan, sureYaz, ac, misafir, oyReklami };
  addEventListener('DOMContentLoaded', () => { if (!oyunda) return banner(); if (kalan() <= 0) ac('bitti'); setInterval(say, 1000); });
  addEventListener('pageshow', e => { son = Date.now(); if (e.persisted && oyunda && kalan() <= 0) ac('bitti'); });
})();
