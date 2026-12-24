import { useEffect, useRef } from 'react';
import { Layout } from '../components/Layout';
import { PalletStory } from '../components/PalletStory';
import { Customers, FAQ, Facts, PalletGuide, PhotoStrip, Process, ProductCard, SellBand, Services } from '../components/Sections';
import { I } from '../components/Icons';
import { IMG, PHONE_DISPLAY, PHONE_TEL } from '../lib/data';
import { PRESETS } from '../lib/spec';
import type { PalletView } from '../three/engine';

/* a second, small 3D pallet that loads only when it scrolls near the screen */
function BuilderTeaser() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let view: PalletView | null = null, gone = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      import('../three/engine').then(({ PalletView }) => {
        if (gone || !cv.current) return;
        try {
          view = new PalletView(cv.current, { interactive: true, az: 0.75, pol: 1.08, frame: (W, H) => ({ x: W * 0.1, y: H * 0.12, w: W * 0.8, h: H * 0.74 }) });
          view.setSpec(PRESETS.find(p => p.id === 'wing')!.spec);
        } catch { /* no WebGL */ }
      });
    }, { rootMargin: '400px' });
    if (cv.current) io.observe(cv.current);
    return () => { gone = true; io.disconnect(); view?.dispose(); };
  }, []);
  return (
    <section className="sec white" aria-labelledby="bt-t">
      <div className="wrap teaser">
        <div data-r>
          <p className="eyebrow">Pallet builder</p>
          <h2 className="h2" id="bt-t">Design your pallet, then send it to us.</h2>
          <ul className="teaser-list">
            <li><I n="check" s />Set the length, width and height in millimetres</li>
            <li><I n="check" s />Choose how many top boards, cross boards, blocks or stringers</li>
            <li><I n="check" s />Block or stringer pallet, with any bottom</li>
            <li><I n="check" s />Send the parts list and a 3D picture on WhatsApp</li>
          </ul>
          <a className="btn btn-acc" href="custom-pallets.html"><I n="cube" s />Open the builder</a>
        </div>
        <div className="teaser-view" data-r>
          <canvas ref={cv} role="img" aria-label="3D view of a wing type stringer pallet. Drag to turn it." />
          <span className="hint"><I n="drag" s />Drag to turn</span>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <Layout page="index">
      <PalletStory />
      <Facts />
      <section className="sec" aria-labelledby="prod-t">
        <div className="wrap">
          <div className="sh" data-r>
            <div><p className="eyebrow">Products</p><h2 className="h2" id="prod-t">Pallets and wood products made in Sharjah</h2></div>
            <a className="btn btn-line btn-sm" href="products.html">All products<I n="arrow" s className="arr" /></a>
          </div>
          <div className="pgrid four">{(['new', 'used', 'heavy', 'custom'] as const).map(k => <ProductCard key={k} k={k} />)}</div>
        </div>
      </section>
      <PhotoStrip />
      <BuilderTeaser />
      <PalletGuide />
      <section className="sec" aria-labelledby="about-t">
        <div className="wrap">
          <div className="about">
            <div data-r>
              <p className="eyebrow">About us</p>
              <h2 className="sr" id="about-t">About Al Madhi Carpentry, pallet manufacturer in Sharjah, UAE</h2>
              <p className="statement">Since 2003, we have made and supplied wooden pallets from our own yard in Al Sajaa, Sharjah. New pallets are cut and nailed by our own team. Used pallets are inspected and graded before they leave the yard.</p>
              <div className="btns" style={{ marginTop: 28 }}>
                <a className="btn btn-ink" href="about.html">More about us<I n="arrow" s className="arr" /></a>
                <a className="btn btn-line" href={PHONE_TEL}><I n="phone" s />{PHONE_DISPLAY}</a>
              </div>
            </div>
            <figure className="founder-fig" data-r>
              <img src={IMG('founder-700.webp')} decoding="async" alt="Bilal Ahmed, founder of Al Madhi Carpentry" loading="lazy" width="700" height="1024" />
              <figcaption><b>Bilal Ahmed</b><span>Founder</span></figcaption>
            </figure>
          </div>
          <Services />
        </div>
      </section>
      <Process sand />
      <SellBand steps={false} />
      <section className="sec tight" aria-labelledby="faq-t">
        <div className="wrap faq-g">
          <div data-r>
            <p className="eyebrow">Questions</p>
            <h2 className="h2" id="faq-t">Before you order</h2>
            <a className="link" href="faq.html" style={{ marginTop: 22 }}>All questions<I n="arrow" s /></a>
          </div>
          <div data-r><FAQ /></div>
        </div>
      </section>
      <Customers />
    </Layout>
  );
}
