/* Gera as camadas do espelho da Home (assets/img/espelho) e as medidas usadas em home-v2.js.
   Rode de novo sempre que o topo da Home mudar:
     python3 -m http.server 8123        (na raiz do site)
     node tools/espelho/capturar.js     (precisa de Playwright e Python com Pillow)
   Sem acesso ao cdnjs, defina LIBS=<node_modules com three@0.128 e gsap>. */
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const RAIZ = path.join(__dirname, '../..'), OUT = path.join(RAIZ, 'assets/img/espelho'), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'espelho-'));
/* w x h: janela capturada; z: escala até a tela do aparelho; topo: área da câmera; px: resolução da animação */
const V = { desktop: { w: 1440, h: 900, z: 1280 / 1440, px: .62 }, mobile: { w: 390, h: 813, z: 1, topo: 52, px: .8 } };
const LIB = { 'three.min': 'three/build/three.min.js', ScrollTrigger: 'gsap/dist/ScrollTrigger.min.js', 'gsap.min': 'gsap/dist/gsap.min.js' };
const LIMPO = '.fab,.wx-snd,.wx-snd-tip,[class^="wxc-"],.wx-cv,.wx-fx{display:none!important}*{animation-play-state:paused!important}.hero .tag,.hero h1,.hero .lead,.hero .cta{animation:none!important}.dv-s>*{display:none!important}.dv-s>img.nivel{display:block!important}';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), pags = {}, full = {};
  for (const k in V) {
    const v = V[k], p = pags[k] = await b.newPage({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: k === 'mobile' ? 2 : 1 });
    if (process.env.LIBS) await p.route(/^https?:\/\/(?!localhost)/, r => { const f = Object.keys(LIB).find(n => r.request().url().includes(n)); return f ? r.fulfill({ path: path.join(process.env.LIBS, LIB[f]) }) : r.abort(); });
    await p.goto('http://localhost:8123/'); await p.waitForTimeout(2500);
    await p.click('text=Recusar opcionais').catch(() => {}); await p.waitForTimeout(800); await p.addStyleTag({ content: LIMPO });
    Object.assign(v, await p.evaluate(() => { const r = document.querySelector('.hero').getBoundingClientRect(), g = WX_HERO.g; return { hero: [r.top, r.width, r.height].map(n => +n.toFixed(1)), g: [g.position.x, g.position.y, g.scale.x].map(n => +n.toFixed(3)) }; }));
  }
  /* os aparelhos que aparecem dentro da tela recebem uma imagem fixa da Home: dois níveis e fim */
  for (let n = 0; n < 2; n++) {
    for (const k in V) full[k] = 'data:image/png;base64,' + (await pags[k].screenshot()).toString('base64');
    for (const k in V) await pags[k].evaluate(async full => {
      for (const dv of document.querySelectorAll('.hs .dv')) {
        const k = dv.dataset.espelho, s = dv.querySelector('.dv-s'); let i = s.querySelector('.nivel');
        if (!i) { i = new Image(); i.className = 'nivel'; s.appendChild(i); if (k === 'mobile') i.style.cssText = 'position:absolute;top:52px;height:813px'; }
        i.src = full[k]; await i.decode();
      }
    }, full);
  }
  for (const k in V) {
    const p = pags[k], a = path.join(TMP, k);
    await p.addStyleTag({ content: '#gl{visibility:hidden!important}' });
    const st = await p.addStyleTag({ content: 'header,.hero .wrap,.wx-mq{visibility:hidden!important}.hero .wrap *{visibility:hidden!important}' });
    await p.screenshot({ path: a + '-fundo.png' }); await st.evaluate(e => e.remove());
    await p.addStyleTag({ content: 'html,body,.hero{background:none!important}.hero::before,.hero::after,.wx-squares{display:none!important}' });
    await p.screenshot({ path: a + '-frente.png', omitBackground: true });
    const w = k === 'mobile' ? 585 : 1280;
    execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nfor a,o,w in zip(sys.argv[1::3],sys.argv[2::3],sys.argv[3::3]):\n i=Image.open(a);w=int(w)\n i.resize((w,round(i.height*w/i.width)),3).save(o,quality=80,alpha_quality=60,method=6)',
      a + '-fundo.png', path.join(OUT, k + '-fundo.webp'), String(Math.round(w * .6)), a + '-frente.png', path.join(OUT, k + '-frente.webp'), String(w)]);
    V[k].z = +V[k].z.toFixed(5);
  }
  const js = path.join(RAIZ, 'assets/js/home-v2.js');
  fs.writeFileSync(js, fs.readFileSync(js, 'utf8').replace(/\/\*ESPELHO\*\/.*?\/\*FIM\*\//, () => '/*ESPELHO*/' + JSON.stringify(V) + '/*FIM*/'));
  console.log(JSON.stringify(V)); await b.close(); fs.rmSync(TMP, { recursive: true });
})();
