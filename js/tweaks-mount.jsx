/* Ranika — Tweaks island (mounts over the vanilla site) */
const { useState, useEffect } = React;

const RANIKA_TWEAKS = /*EDITMODE-BEGIN*/{
  "headlineFont": "serif",
  "motion": 7,
  "heroHeadline": "From heritage / to global *design* / excellence.",
  "tone": ["#F4EEE6", "#2A211C", "#1A1310"]
}/*EDITMODE-END*/;

const TONE_OPTIONS = [
  ["#F4EEE6", "#2A211C", "#1A1310"],   // Cream & Ink (default)
  ["#E7DFD2", "#33291F", "#241B14"],   // Linen & Espresso
  ["#ECE7DB", "#2C322B", "#1C211B"],   // Oat & Sage
  ["#EDE3D6", "#2E2218", "#1A130C"]    // Parchment & Cocoa
];

function applyHeadline(str){
  const h1 = document.querySelector('[data-hero-headline]');
  if(!h1) return;
  const lines = str.split('/').map(s=>s.trim()).filter(Boolean);
  h1.innerHTML = lines.map((line,i)=>{
    const html = line.replace(/\*(.+?)\*/g, '<em>$1</em>');
    return `<span class="line" style="--d:${(0.15+i*0.12)}s"><span>${html}</span></span>`;
  }).join('');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    h1.querySelectorAll('.line').forEach(l=>l.classList.add('in'));
  }));
}

function RanikaTweaks(){
  const [t, setTweak] = useTweaks(RANIKA_TWEAKS);

  useEffect(()=>{
    const root = document.documentElement;
    root.style.setProperty('--display-font',
      t.headlineFont === 'sans'
        ? "'Metropolis','Helvetica Neue',Arial,sans-serif"
        : "'Inknut Antiqua', Georgia, serif");
  }, [t.headlineFont]);

  useEffect(()=>{
    document.documentElement.style.setProperty('--motion-scale', (t.motion/7).toFixed(3));
    if(window.__ranika) window.__ranika.onScroll();
  }, [t.motion]);

  useEffect(()=>{ applyHeadline(t.heroHeadline); }, [t.heroHeadline]);

  useEffect(()=>{
    const [paper, paperInk, night] = t.tone;
    const root = document.documentElement;
    root.style.setProperty('--paper-bg', paper);
    root.style.setProperty('--paper-ink', paperInk);
    root.style.setProperty('--night-bg', night);
    root.style.setProperty('--espresso', paperInk);
  }, [t.tone]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Typography" />
      <TweakRadio label="Headline font" value={t.headlineFont}
        options={['serif','sans']}
        onChange={(v)=>setTweak('headlineFont', v)} />

      <TweakSection label="Motion" />
      <TweakSlider label="Intensity" value={t.motion} min={0} max={10} step={1}
        onChange={(v)=>setTweak('motion', v)} />

      <TweakSection label="Hero" />
      <TweakText label="Headline" value={t.heroHeadline}
        onChange={(v)=>setTweak('heroHeadline', v)} />
      <div style={{fontSize:11, opacity:.55, marginTop:-4, lineHeight:1.4}}>
        Use “ / ” to break lines · wrap a word in *asterisks* to italicise it.
      </div>

      <TweakSection label="Tones" />
      <TweakColor label="Palette" value={t.tone}
        options={TONE_OPTIONS}
        onChange={(v)=>setTweak('tone', v)} />
    </TweaksPanel>
  );
}

const __mount = document.getElementById('tweaks-root');
ReactDOM.createRoot(__mount).render(<RanikaTweaks />);
