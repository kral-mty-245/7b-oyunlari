// 3D oyunların ortak telefon yardımcıları.
export const dokunmatik = matchMedia('(pointer: coarse)').matches;

// Oyun takılırsa önce çözünürlüğü düşürür, yetmezse gölgeleri kapatır. Her karede çağrılır.
export function kaliteAyari(renderer, isiklar) {
  let son = 0, n = 0, sure = 0, yavas = 0, adim = 0;
  return () => {
    const t = performance.now(), d = t - son; son = t;
    if (d > 250 || document.hidden) return; // sekme değişimi ya da yükleme
    n++; sure += d; if (sure < 1500) return;
    const fps = n * 1000 / sure; n = sure = 0;
    yavas = fps < 42 ? yavas + 1 : 0;
    if (yavas < 2 || adim > 3) return;
    yavas = 0; adim++;
    if (adim === 2) isiklar.forEach(i => { i.castShadow = false; });
    else renderer.setPixelRatio(Math.max(.7, renderer.getPixelRatio() * .78));
  };
}

// Telefon tarayıcısında adres çubuğunu gizler. Desteklemeyen telefonda hiçbir şey yapmaz.
export function tamEkran() {
  if (!dokunmatik || document.fullscreenElement || navigator.userAgent.includes('7BOyunlariApp')) return;
  document.documentElement.requestFullscreen?.().catch(() => {});
}
