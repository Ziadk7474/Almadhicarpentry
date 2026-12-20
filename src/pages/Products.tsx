import { Layout } from '../components/Layout';
import { PageHeader, ProductCard, SellBand } from '../components/Sections';
import { I } from '../components/Icons';
import { PRODUCT_PAGES } from '../lib/pages';

export default function Products() {
  return (
    <Layout page="products">
      <PageHeader crumb="Products" eyebrow="Products" title="Pallets in every grade, size and quality" lead="New, used and plastic pallets, boxes and crates, and wood shavings. All from our yard in Al Sajaa, Sharjah, with quotes sent the same working day." img="card-heavy.webp" alt="Heavy duty wooden pallets stacked in a warehouse">
        <div className="btns"><a className="btn btn-acc" href="custom-pallets.html"><I n="cube" s />Build a custom pallet</a></div>
      </PageHeader>
      <section className="sec tight" aria-labelledby="all-t">
        <div className="wrap">
          <div className="sh" data-r><div><p className="eyebrow">Everything we make</p><h2 className="h2" id="all-t">Choose a product</h2></div><p className="lead">Each product has its own page with grades, uses and a quote form.</p></div>
          <div className="pgrid four">{PRODUCT_PAGES.map(p => <ProductCard key={p.key} k={p.key} />)}<ProductCard k="custom" /></div>
        </div>
      </section>
      <SellBand />
    </Layout>
  );
}
