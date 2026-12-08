import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore, stockOf } from './context';
import { useLang, formatAge } from './i18n';
import { api, money } from './api';
import { AGE_BANDS } from './Home';
import { Crumbs, EmptyState, Icon, Img, PageHead, Problem, ProductGrid, ProductTray, Spinner, Stars, WishHeart, useAddToBag } from './shop/ui';

const fmtDate = (s, lang) => new Date(s).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const BD_PHONE = '(\\+?88)?01[3-9][0-9]{8}';

// ===========================================================================
// Shop: all toys, a category, search results, offers
// ===========================================================================
const FILTER_KEYS = ['q', 'category', 'age', 'min', 'max', 'sale', 'instock', 'gift'];
export function Shop() {
  const { store } = useStore();
  const { t, pick } = useLang();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState(false);
  const key = params.toString();
  useEffect(() => {
    let active = true;
    setError('');
    api('/products?' + key + (params.get('limit') ? '' : '&limit=24'))
      .then(r => { if (active) setData(r); })
      .catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [key]);
  function update(changes) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) v === '' || v == null || v === false ? next.delete(k) : next.set(k, v);
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  }
  const q = params.get('q') || '';
  const category = store.categories.find(c => c.slug === params.get('category') || c.id === params.get('category'));
  const sale = params.get('sale');
  const title = q ? t('shop.searchFor', { q }) : category ? pick(category.name, category.nameBn) : sale ? t('shop.offers') : t('shop.allToys');
  const text = q ? '' : category ? pick(category.description, category.descriptionBn) : sale ? t('shop.offersText') : t('shop.allToysText');
  const chips = [
    q && { k: 'q', label: '“' + q + '”' },
    category && { k: 'category', label: pick(category.name, category.nameBn) },
    params.get('age') && { k: 'age', label: t('ageNames.' + params.get('age')) },
    (params.get('min') || params.get('max')) && { k: ['min', 'max'], label: '৳' + (params.get('min') || 0) + '–' + (params.get('max') || '…') },
    sale && { k: 'sale', label: t('shop.onlySale') },
    params.get('instock') && { k: 'instock', label: t('shop.onlyStock') },
    params.get('gift') && { k: 'gift', label: t('shop.onlyGift') },
  ].filter(Boolean);
  const activeCount = chips.length;
  const filters = <Filters params={params} update={update} onDone={() => setSheet(false)} />;

  return (
    <div className="wrap page">
      <Crumbs items={[{ label: title }]} />
      <PageHead title={title} text={text} />
      <div className="shop-layout">
        <aside className="filters desktop-only" aria-label={t('shop.filtersTitle')}>{filters}</aside>
        <div>
          <div className="results-bar">
            <button type="button" className="btn btn-outline btn-sm mobile-only" onClick={() => setSheet(true)}>
              <Icon name="filter" size={18} />{t('shop.filters')}{activeCount > 0 && <b className="dot-count">{activeCount}</b>}
            </button>
            <span className="muted" aria-live="polite">{data ? (data.total === 1 ? t('shop.result1') : t('shop.results', { count: data.total })) : ''}</span>
            <label className="sort">
              <span>{t('shop.sortLabel')}</span>
              <select value={params.get('sort') || ''} onChange={e => update({ sort: e.target.value })}>
                <option value="">{t('shop.sort.featured')}</option>
                <option value="newest">{t('shop.sort.newest')}</option>
                <option value="price-asc">{t('shop.sort.price-asc')}</option>
                <option value="price-desc">{t('shop.sort.price-desc')}</option>
                <option value="saving">{t('shop.sort.saving')}</option>
              </select>
            </label>
          </div>
          {chips.length > 0 && (
            <div className="chips">
              {chips.map(c => (
                <button key={c.label} type="button" className="chip" onClick={() => update(Object.fromEntries([].concat(c.k).map(k => [k, ''])))}>
                  {c.label}<Icon name="close" size={14} />
                </button>
              ))}
              <button type="button" className="link-btn" onClick={() => setParams({})}>{t('shop.clear')}</button>
            </div>
          )}
          <Problem>{error}</Problem>
          {!data && !error ? <Spinner /> : data?.products.length ? (
            <>
              <ProductGrid items={data.products} eager={4} />
              {data.pages > 1 && (
                <nav className="pager" aria-label={t('shop.page', { page: data.page, pages: data.pages })}>
                  <button type="button" className="btn btn-outline btn-sm" disabled={data.page <= 1} onClick={() => update({ page: data.page - 1 })}><Icon name="left" size={18} />{t('shop.prev')}</button>
                  <span>{t('shop.page', { page: data.page, pages: data.pages })}</span>
                  <button type="button" className="btn btn-outline btn-sm" disabled={data.page >= data.pages} onClick={() => update({ page: data.page + 1 })}>{t('shop.next')}<Icon name="right" size={18} /></button>
                </nav>
              )}
            </>
          ) : data && (
            <EmptyState icon="search" title={q ? t('shop.nothingSearch', { q }) : t('shop.nothing')}>
              <p>{q ? t('shop.nothingSearchText') : t('shop.nothingText')}</p>
              <Link className="btn btn-brand" to="/shop">{t('shop.seeAll')}</Link>
            </EmptyState>
          )}
        </div>
      </div>
      {sheet && (
        <div className="sheet-wrap" role="dialog" aria-modal="true" aria-label={t('shop.filtersTitle')}>
          <div className="sheet-dim" onClick={() => setSheet(false)} />
          <div className="sheet sheet-bottom">
            <div className="sheet-head light">
              <span>{t('shop.filtersTitle')}</span>
              <button type="button" onClick={() => setSheet(false)} aria-label={t('a11y.close')}><Icon name="close" /></button>
            </div>
            <div className="sheet-body">{filters}</div>
            <div className="sheet-actions">
              <button type="button" className="btn btn-outline" onClick={() => { setParams({}); setSheet(false); }}>{t('shop.clear')}</button>
              <button type="button" className="btn btn-brand" onClick={() => setSheet(false)}>{t('shop.apply')}{data ? ' (' + data.total + ')' : ''}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
function Filters({ params, update }) {
  const { store } = useStore();
  const { t, pick } = useLang();
  const [min, setMin] = useState(params.get('min') || '');
  const [max, setMax] = useState(params.get('max') || '');
  useEffect(() => { setMin(params.get('min') || ''); setMax(params.get('max') || ''); }, [params.get('min'), params.get('max')]);
  const cats = store.categories;
  const current = params.get('category') || '';
  return (
    <div className="filter-groups">
      <fieldset>
        <legend>{t('shop.category')}</legend>
        <label className="opt"><input type="radio" name="category" checked={!current} onChange={() => update({ category: '' })} />{t('shop.allToys')}</label>
        {cats.map(c => (
          <label key={c.id} className={'opt' + (c.parentId ? ' sub' : '')}><input type="radio" name="category" checked={current === c.slug || current === c.id} onChange={() => update({ category: c.slug })} />{pick(c.name, c.nameBn)}</label>
        ))}
      </fieldset>
      <fieldset>
        <legend>{t('shop.age')}</legend>
        <div className="age-pills">
          {AGE_BANDS.map(b => {
            const on = params.get('age') === b;
            return <button key={b} type="button" className={'pill' + (on ? ' on' : '')} aria-pressed={on} onClick={() => update({ age: on ? '' : b })}>{t('ageNames.' + b)}</button>;
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t('shop.price')}</legend>
        <form className="price-form" onSubmit={e => { e.preventDefault(); update({ min, max }); }}>
          <input type="number" min="0" inputMode="numeric" value={min} onChange={e => setMin(e.target.value)} placeholder={t('shop.min')} aria-label={t('shop.min')} />
          <span>–</span>
          <input type="number" min="0" inputMode="numeric" value={max} onChange={e => setMax(e.target.value)} placeholder={t('shop.max')} aria-label={t('shop.max')} />
          <button className="btn btn-outline btn-sm">{t('shop.go')}</button>
        </form>
      </fieldset>
      <fieldset>
        <label className="opt check"><input type="checkbox" checked={!!params.get('sale')} onChange={e => update({ sale: e.target.checked ? '1' : '' })} />{t('shop.onlySale')}</label>
        <label className="opt check"><input type="checkbox" checked={!!params.get('instock')} onChange={e => update({ instock: e.target.checked ? '1' : '' })} />{t('shop.onlyStock')}</label>
        {store.bundle && <label className="opt check"><input type="checkbox" checked={!!params.get('gift')} onChange={e => update({ gift: e.target.checked ? '1' : '' })} />{t('shop.onlyGift')}</label>}
      </fieldset>
    </div>
  );
}

// ===========================================================================
// Product page
// ===========================================================================
export function ProductDetail() {
  const { slug } = useParams();
  const { store, notify, products } = useStore();
  const { t, pick, lang } = useLang();
  const addToBag = useAddToBag();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [variant, setVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [photo, setPhoto] = useState(0);
  useEffect(() => {
    let active = true;
    setData(null); setError('');
    api('/products/' + slug)
      .then(r => { if (active) { setData(r); setVariant(r.product.variants.find(v => v.stock > 0)?.id || r.product.variants[0]?.id || ''); setQuantity(1); setPhoto(0); } })
      .catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [slug]);
  useEffect(() => { if (data) document.title = pick(data.product.name, data.product.nameBn) + ' · ' + (store.settings.brandName || 'Beauty & Baby'); }, [data, lang]);
  if (error) return <div className="wrap page"><EmptyState icon="search" title={t('notFound.title')}><p>{t('notFound.text')}</p><Link className="btn btn-brand" to="/shop">{t('notFound.button')}</Link></EmptyState></div>;
  if (!data) return <div className="wrap page"><Spinner /></div>;
  const p = data.product;
  const s = store.settings;
  const v = p.variants.find(x => x.id === variant);
  const stock = v ? v.stock : p.variants.length ? 0 : p.stock;
  const price = v?.price ?? p.price;
  const name = pick(p.name, p.nameBn);
  const category = store.categories.find(c => c.id === p.categoryId);
  const brand = store.brands.find(b => b.id === p.brandId);
  const age = formatAge(p.ageMin, p.ageMax, t);
  const images = p.images.length ? p.images : [''];
  const save = p.comparePrice > price ? p.comparePrice - price : 0;
  const maxQty = Math.max(1, Math.min(99, stock));
  const usage = pick(p.usage, p.usageBn);
  const related = products.filter(x => x.id !== p.id && x.categoryId === p.categoryId).slice(0, 8);
  const facts = [
    age && { icon: 'user', label: t('product.ageFact'), value: age },
    p.batteries && { icon: 'battery', label: t('product.batteriesFact'), value: t(p.batteries === 'none' ? 'product.batteriesNone' : p.batteries === 'included' ? 'product.batteriesIncluded' : 'product.batteriesNotIncluded') },
    p.safety?.length > 0 && { icon: 'shield', label: t('product.safetyFact'), value: p.safety.includes('adult-supervision') ? t('product.adultNearby') : t('product.forLittleOnes') },
  ].filter(Boolean);
  const giftWrapFee = s.giftWrapFee ?? 50;

  return (
    <div className="wrap page">
      <Crumbs items={[...(category ? [{ to: '/shop?category=' + category.slug, label: pick(category.name, category.nameBn) }] : [{ to: '/shop', label: t('nav.allToys') }]), { label: name }]} />
      <div className="pdp">
        <div className="gallery">
          <div className="gallery-main">
            {p.comparePrice > price && <span className="badge sale">-{Math.round((1 - price / p.comparePrice) * 100)}%</span>}
            <Img key={images[photo]} src={images[photo]} alt={name} width={1200} eager className="swap-in" />
            {images.length > 1 && (
              <>
                <button type="button" className="gal-nav prev" aria-label={t('shop.prev')} onClick={() => setPhoto((photo - 1 + images.length) % images.length)}><Icon name="left" /></button>
                <button type="button" className="gal-nav next" aria-label={t('shop.next')} onClick={() => setPhoto((photo + 1) % images.length)}><Icon name="right" /></button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((src, i) => (
                <button key={src + i} type="button" className={i === photo ? 'on' : ''} aria-label={t('a11y.photo', { n: i + 1, total: images.length })} aria-current={i === photo} onClick={() => setPhoto(i)}>
                  <Img src={src} width={200} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp-info">
          {category && <Link className="kicker" to={'/shop?category=' + category.slug}>{pick(category.name, category.nameBn)}</Link>}
          <h1>{name}</h1>
          <a className="rating-link" href="#reviews">
            {p.reviewCount > 0 ? <><Stars value={p.rating} />{t('product.reviewsLink', { count: p.reviewCount })}</> : t('product.firstReview')}
          </a>
          <div className="pdp-price">
            <b>{money(price)}</b>
            {p.comparePrice > price && <s>{money(p.comparePrice)}</s>}
            {save > 0 && <span className="save pop-in">{t('product.save', { amount: money(save) })}</span>}
          </div>
          {facts.length > 0 && (
            <ul className="facts">
              {facts.map(f => <li key={f.label}><Icon name={f.icon} size={18} /><span><small>{f.label}</small>{f.value}</span></li>)}
            </ul>
          )}
          {p.variants.length > 0 && (
            <fieldset className="options">
              <legend>{t('product.option')}</legend>
              <div className="option-pills">
                {p.variants.map(o => (
                  <button key={o.id} type="button" className={'pill' + (o.id === variant ? ' on' : '')} aria-pressed={o.id === variant} disabled={!o.stock} onClick={() => { setVariant(o.id); setQuantity(1); }}>
                    {o.name}{!o.stock && ' · ' + t('product.soldOutOption')}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {stock > 0 ? (
            <>
              <p className="stock-ok"><Icon name="check" size={18} />{t('product.inStock')}</p>
              <div className="buy-row">
                <div className="stepper" role="group" aria-label={t('product.quantity')}>
                  <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} aria-label={t('product.less')}><Icon name="minus" size={18} /></button>
                  <output aria-live="polite">{quantity}</output>
                  <button type="button" onClick={() => setQuantity(Math.min(maxQty, quantity + 1))} disabled={quantity >= maxQty} aria-label={t('product.more')}><Icon name="plus" size={18} /></button>
                </div>
                <button type="button" className="btn btn-brand btn-lg grow" onClick={() => addToBag(p, quantity, variant, images[photo] && p.images.includes(images[photo]) ? images[photo] : '')}>
                  <Icon name="bag" />{t('product.addToBag')}
                </button>
                <WishHeart p={p} className="heart-lg" />
              </div>
            </>
          ) : (
            <div className="soldout-box">
              <b>{t('product.soldOut')}</b>
              <p>{t('product.soldOutText')}</p>
              {s.phone && <a className="btn btn-outline btn-sm" href={'tel:' + s.phone.replace(/[^\d+]/g, '')}><Icon name="phone" size={16} />{s.phone}</a>}
            </div>
          )}
          <ul className="assure">
            {s.codEnabled !== false && <li><Icon name="cash" /><span><b>{t('product.cod')}</b><small>{t('product.codText')}</small></span></li>}
            <li><Icon name="truck" /><span><b>{t('product.delivery', { inside: money(s.insideDhaka), outside: money(s.outsideDhaka) })}</b>{s.freeShippingMin > 0 && <small>{t('product.freeDelivery', { amount: money(s.freeShippingMin) })}</small>}</span></li>
            <li><Icon name="gift" /><span><b>{t('product.giftWrap')}</b><small>{t('product.giftWrapFee', { fee: giftWrapFee ? money(giftWrapFee) : t('checkout.free') })}</small></span></li>
          </ul>
          <small className="muted">{t('product.specCode')}: {v?.sku || p.sku}</small>
        </div>
      </div>

      <div className="pdp-details">
        <div className="pdp-text">
          {pick(p.description, p.descriptionBn) && <section><h2>{t('product.about')}</h2><p className="prose">{pick(p.description, p.descriptionBn)}</p></section>}
          {p.ingredients && <section><h2>{t('product.materials')}</h2><p className="prose">{p.ingredients}</p></section>}
          {usage && <section><h2>{t('product.howToUse')}</h2><p className="prose">{usage}</p></section>}
          {p.safety?.length > 0 && (
            <section className="safety">
              <h2>{t('product.goodToKnow')}</h2>
              <ul>{p.safety.map(k => <li key={k}><Icon name="warn" size={18} />{t('safety.' + k)}</li>)}</ul>
            </section>
          )}
        </div>
        <aside>
          <dl className="specs">
            {age && <><dt>{t('product.specAge')}</dt><dd>{age}</dd></>}
            {p.batteries && p.batteries !== '' && <><dt>{t('product.specBatteries')}</dt><dd>{t(p.batteries === 'none' ? 'product.batteriesNone' : p.batteries === 'included' ? 'product.batteriesSpecIncluded' : 'product.batteriesSpecNotIncluded')}</dd></>}
            {brand && <><dt>{t('product.specBrand')}</dt><dd>{brand.name}</dd></>}
            <dt>{t('product.specCode')}</dt><dd>{v?.sku || p.sku}</dd>
          </dl>
          <details className="panel-details">
            <summary>{t('product.deliveryReturns')}</summary>
            <p>{t('product.deliveryReturnsText')} <Link to="/pages/delivery">{t('product.deliveryLink')}</Link> · <Link to="/pages/returns">{t('product.returnsLink')}</Link></p>
          </details>
          {store.bundle && p.giftEligible && (
            <div className="gift-promo">
              <span className="kick"><Icon name="gift" size={16} />{t('product.giftKick')}</span>
              <h3>{t('product.giftTitle')}</h3>
              <p>{t('product.giftText', { count: store.bundle.pickCount })}</p>
              <Link className="btn btn-sun btn-sm" to="/gift-box">{t('product.giftButton')}<Icon name="arrow" size={16} /></Link>
            </div>
          )}
        </aside>
      </div>

      <section id="reviews" className="reviews">
        <h2>{t('product.reviews')}</h2>
        {data.reviews.length ? (
          <div className="review-list">
            {data.reviews.map(r => (
              <article key={r.id} className="review">
                <Stars value={r.rating} label={r.rating + ' / 5'} />
                <p>{r.comment}</p>
                <small><b>{r.name || t('review.anonymous')}</b>{r.verifiedPurchase && ` · ${t('product.boughtIt')}`} · {fmtDate(r.createdAt, lang)}</small>
              </article>
            ))}
          </div>
        ) : <p className="muted">{t('product.noReviews')}</p>}
        <ReviewForm key={p.id} productId={p.id} onDone={notify} />
      </section>

      {related.length > 0 && <div className="full-bleed"><ProductTray title={t('product.related')} text={t('product.relatedText')} items={related} /></div>}
    </div>
  );
}
function ReviewForm({ productId, onDone }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!open) return <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(true)}>{t('review.title')}</button>;
  return (
    <form className="card review-form" onSubmit={async e => {
      e.preventDefault();
      if (busy) return;
      setBusy(true); setError('');
      const form = e.currentTarget;
      const { displayName, comment } = Object.fromEntries(new FormData(form));
      try {
        await api('/products/' + productId + '/reviews', { method: 'POST', body: { rating, displayName, comment } });
        form.reset();
        setRating(5);
        setOpen(false);
        onDone(t('review.thanks'));
      }
      catch (err) { setError(err.message); } finally { setBusy(false); }
    }}>
      <h3>{t('review.title')}</h3>
      <fieldset>
        <legend>{t('review.rating')}</legend>
        <div className="star-pick">
          {[1, 2, 3, 4, 5].map(n => <button key={n} type="button" className={n <= rating ? 'on' : ''} aria-label={t('review.stars', { n })} aria-pressed={n === rating} onClick={() => setRating(n)}>★</button>)}
        </div>
      </fieldset>
      <label className="field">{t('review.displayName')}<input name="displayName" autoComplete="nickname" maxLength="80" /></label>
      <label className="field">{t('review.body')}<textarea name="comment" minLength="10" maxLength="2000" required placeholder={t('review.bodyPlaceholder')} /></label>
      <Problem>{error}</Problem>
      <button className="btn btn-brand" disabled={busy}>{t('review.submit')}</button>
    </form>
  );
}

// ===========================================================================
// Gift box
// ===========================================================================
export function GiftBox() {
  const { store } = useStore();
  const { t, pick } = useLang();
  const [items, setItems] = useState(null);
  const b = store.bundle;
  useEffect(() => { if (b) api('/products?gift=1&instock=1&limit=100').then(r => setItems(r.products)).catch(() => setItems([])); }, [b?.id]);
  if (!b) return <div className="wrap page"><PageHead title={t('gift.title')} /><EmptyState icon="gift" title={t('gift.title')}><p>{t('gift.none')}</p></EmptyState></div>;
  const perks = [
    b.discountType === 'percent' && b.discountValue > 0 && t('gift.discountPercent', { value: b.discountValue }),
    b.discountType === 'fixed' && b.discountValue > 0 && t('gift.discountFixed', { value: money(b.discountValue) }),
    b.freeGiftWrap && t('gift.freeWrap'),
    b.maxItemPrice > 0 && t('gift.maxPrice', { price: money(b.maxItemPrice) }),
  ].filter(Boolean);
  return (
    <div className="wrap page">
      <Crumbs items={[{ label: t('gift.title') }]} />
      <div className="gift-hero">
        <div>
          <span className="kick"><Icon name="gift" size={16} />{pick(b.name, b.nameBn)}</span>
          <h1>{t('home.giftTitle', { count: b.pickCount })}</h1>
          <p>{pick(b.description, b.descriptionBn) || t('gift.text', { count: b.pickCount })}</p>
          {perks.length > 0 && <ul className="perks">{perks.map(x => <li key={x}><Icon name="check" size={18} />{x}</li>)}</ul>}
        </div>
        <ol className="how">
          <li><b>1</b>{t('gift.how1', { count: b.pickCount })}</li>
          <li><b>2</b>{t('gift.how2')}</li>
          <li><b>3</b>{t('gift.how3')}</li>
        </ol>
      </div>
      <h2 className="sub-title">{t('gift.pickTitle')}</h2>
      {!items ? <Spinner /> : items.length ? <ProductGrid items={items} /> : <EmptyState icon="gift" title={t('gift.title')}><p>{t('gift.none')}</p></EmptyState>}
    </div>
  );
}

// ===========================================================================
// Wishlist
// ===========================================================================
export function Wishlist() {
  const { wishes, user } = useStore();
  const { t } = useLang();
  const [data, setData] = useState(null);
  useEffect(() => {
    let active = true;
    Promise.all(wishes.map(id => api('/products/' + id).then(r => r.product).catch(() => null))).then(p => { if (active) setData(p.filter(Boolean)); });
    return () => { active = false; };
  }, [wishes.join(',')]);
  return (
    <div className="wrap page">
      <PageHead title={t('wishlist.title')} text={t('wishlist.text')} />
      {!user && <p className="note"><Icon name="user" size={18} /><Link to="/account">{t('wishlist.guestNote')}</Link></p>}
      {!data ? <Spinner /> : data.length ? <ProductGrid items={data} /> : (
        <EmptyState icon="heart" title={t('wishlist.empty')}><p>{t('wishlist.emptyText')}</p><Link className="btn btn-brand" to="/shop">{t('bag.shop')}</Link></EmptyState>
      )}
    </div>
  );
}

// ===========================================================================
// Bag and checkout
// ===========================================================================
const quoteItems = cart => cart.map(({ productId, variantId, quantity, selectedImage, image }) => ({ productId, variantId: variantId || '', quantity, selectedImage: selectedImage || image || '' }));
function useQuote(body) {
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const signature = JSON.stringify(body);
  useEffect(() => {
    let active = true;
    if (!body.items.length) { setQuote(null); setError(''); return; }
    setLoading(true); setError('');
    api('/checkout/quote', { method: 'POST', body }).then(q => { if (active) setQuote(q); }).catch(e => { if (active) { setQuote(null); setError(e.message); } }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [signature]);
  return { quote, error, loading };
}
function GiftHint({ bundle }) {
  const { t } = useLang();
  if (!bundle?.available) return null;
  if (bundle.qualifies) return <p className="hint gift"><Icon name="gift" size={18} />{t('bag.giftReady')}</p>;
  if (bundle.eligible > 0) return <p className="hint gift"><Icon name="gift" size={18} />{t('bag.giftMore', { n: bundle.pickCount - bundle.eligible })}</p>;
  return null;
}
export function Bag() {
  const { cart, updateQuantity, store } = useStore();
  const { t, pick } = useLang();
  const s = store.settings;
  const items = quoteItems(cart);
  const { quote, error } = useQuote({ items, zone: 'dhaka', couponCode: '' });
  const count = cart.reduce((n, i) => n + i.quantity, 0);
  if (!cart.length) return <div className="wrap page"><PageHead title={t('bag.title')} /><EmptyState icon="bag" title={t('bag.empty')}><p>{t('bag.emptyText')}</p><Link className="btn btn-brand" to="/shop">{t('bag.shop')}</Link></EmptyState></div>;
  const subtotal = quote?.subtotal ?? cart.reduce((n, i) => n + i.price * i.quantity, 0);
  const minFee = Math.min(s.insideDhaka, s.outsideDhaka);
  const left = s.freeShippingMin > 0 ? s.freeShippingMin - subtotal : 0;
  return (
    <div className="wrap page">
      <PageHead title={t('bag.title')} text={t('bag.count', { count })} />
      <div className="two-col">
        <div>
          <Problem>{error && t('bag.problem', { error })}</Problem>
          <ul className="lines">
            {cart.map(i => {
              const live = quote?.items.find(q => q.productId === i.productId && q.variantId === (i.variantId || ''));
              const price = live?.price ?? i.price;
              const name = pick(i.name, i.nameBn);
              return (
                <li key={i.key} className="line">
                  <Link to={'/product/' + (i.slug || i.productId)} className="line-photo"><Img src={i.image} width={200} /></Link>
                  <div className="line-info">
                    <Link to={'/product/' + (i.slug || i.productId)} className="line-name">{name}</Link>
                    {i.variantName && <small>{i.variantName}</small>}
                    <small>{t('bag.each', { price: money(price) })}</small>
                    <div className="line-actions">
                      <div className="stepper sm" role="group" aria-label={name}>
                        <button type="button" onClick={() => updateQuantity(i.key, i.quantity - 1)} aria-label={t('bag.less')}><Icon name="minus" size={16} /></button>
                        <output>{i.quantity}</output>
                        <button type="button" onClick={() => updateQuantity(i.key, i.quantity + 1)} aria-label={t('bag.more')}><Icon name="plus" size={16} /></button>
                      </div>
                      <button type="button" className="link-btn" onClick={() => updateQuantity(i.key, 0)} aria-label={t('bag.removeLabel', { name })}>{t('bag.remove')}</button>
                    </div>
                  </div>
                  <b className="line-total">{money(price * i.quantity)}</b>
                </li>
              );
            })}
          </ul>
          <Link to="/shop" className="link-btn"><Icon name="left" size={16} />{t('bag.keepShopping')}</Link>
        </div>
        <aside className="card summary">
          <h2>{t('bag.summary')}</h2>
          <div className="sum-line"><span>{t('bag.subtotal')}</span><b>{money(subtotal)}</b></div>
          <div className="sum-line"><span>{t('bag.delivery')}</span><span className="muted">{left <= 0 && s.freeShippingMin > 0 ? t('checkout.free') : t('bag.deliveryAtCheckout', { fee: money(minFee) })}</span></div>
          {s.freeShippingMin > 0 && (
            <div className="ship-progress">
              <span className="bar"><i style={{ width: Math.min(100, (subtotal / s.freeShippingMin) * 100) + '%' }} /></span>
              <small>{left > 0 ? t('bag.freeDeliveryLeft', { amount: money(left) }) : t('bag.freeDeliveryYes')}</small>
            </div>
          )}
          <div className="sum-line total"><span>{t('bag.total')}</span><b>{money(subtotal)}</b></div>
          <GiftHint bundle={quote?.bundle} />
          <Link to="/checkout" className={'btn btn-brand btn-lg btn-block' + (error ? ' is-disabled' : '')} aria-disabled={!!error} onClick={e => { if (error) e.preventDefault(); }}>{t('bag.checkout')}<Icon name="arrow" /></Link>
          {s.codEnabled !== false && <p className="hint"><Icon name="cash" size={18} />{t('bag.cod')}</p>}
        </aside>
      </div>
    </div>
  );
}

export function Checkout() {
  const { cart, setCart, store, user } = useStore();
  const { t, pick } = useLang();
  const navigate = useNavigate();
  const s = store.settings;
  const methods = [['cod', 'checkout.cod', 'checkout.codText'], ['bkash', 'checkout.bkash', 'checkout.mobileText'], ['nagad', 'checkout.nagad', 'checkout.mobileText']].filter(([k]) => s[k + 'Enabled']);
  const [zone, setZone] = useState('dhaka');
  const [method, setMethod] = useState(methods[0]?.[0] || 'cod');
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState('');
  const [giftBox, setGiftBox] = useState(false);
  const [giftWrap, setGiftWrap] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const key = useRef(crypto.randomUUID());
  const items = quoteItems(cart);
  const body = { items, zone, couponCode: coupon, giftBox, giftWrap: giftWrap || giftBox };
  const { quote, error: quoteError, loading } = useQuote(body);
  const bundle = quote?.bundle;
  useEffect(() => { key.current = crypto.randomUUID(); }, [JSON.stringify(body)]);
  useEffect(() => { if (giftBox && bundle && !bundle.qualifies) setGiftBox(false); }, [bundle?.qualifies]);
  if (!cart.length) return <div className="wrap page"><PageHead title={t('checkout.title')} /><EmptyState icon="bag" title={t('bag.empty')}><p>{t('bag.emptyText')}</p><Link className="btn btn-brand" to="/shop">{t('bag.shop')}</Link></EmptyState></div>;
  const wrapped = giftWrap || giftBox;
  const fee = z => money(z === 'dhaka' ? s.insideDhaka : s.outsideDhaka);
  const freeShip = quote && quote.shipping === 0;

  async function submit(e) {
    e.preventDefault();
    if (!quote || busy) return;
    const d = new FormData(e.currentTarget);
    setBusy(true); setError('');
    try {
      const order = {
        ...body,
        customer: { name: d.get('name'), phone: d.get('phone'), email: d.get('email') || '', address: d.get('address'), city: d.get('city'), notes: d.get('notes') || '' },
        paymentMethod: method,
        transactionId: d.get('transactionId') || '',
        senderPhone: d.get('senderPhone') || '',
        giftNote: wrapped ? d.get('giftNote') || '' : '',
      };
      const r = await api('/orders', { method: 'POST', headers: { 'Idempotency-Key': key.current }, body: order });
      sessionStorage.setItem('bb-last-order', JSON.stringify(r.order));
      setCart([]);
      navigate('/order-success');
    } catch (err) {
      setError(err.message);
      if (err.status === 409) key.current = crypto.randomUUID();
    } finally { setBusy(false); }
  }

  return (
    <div className="wrap page">
      <PageHead title={t('checkout.title')}>
        <p className="muted">{user ? t('checkout.signedInAs', { name: user.name }) : <>{t('checkout.haveAccount')} <Link to="/account?next=checkout">{t('checkout.signIn')}</Link></>}</p>
      </PageHead>
      <form className="two-col" onSubmit={submit}>
        <div className="checkout-steps">
          <section className="card">
            <h2><span className="step">1</span>{t('checkout.contact')}</h2>
            <div className="fields">
              <label className="field">{t('checkout.name')}<input name="name" required minLength="2" maxLength="160" autoComplete="name" defaultValue={user?.name} /></label>
              <label className="field">{t('checkout.phone')}<input name="phone" required type="tel" inputMode="tel" pattern={BD_PHONE} placeholder="01XXXXXXXXX" autoComplete="tel" defaultValue={user?.phone} /><small>{t('checkout.phoneHint')}</small></label>
              <label className="field">{t('checkout.email')}<input name="email" type="email" autoComplete="email" defaultValue={user?.email} /><small>{t('checkout.emailHint')}</small></label>
              <label className="field">{t('checkout.district')}<input name="city" required maxLength="160" autoComplete="address-level2" /></label>
              <label className="field full">{t('checkout.address')}<textarea name="address" required minLength="8" maxLength="1000" rows="2" autoComplete="street-address" placeholder={t('checkout.addressHint')} /></label>
            </div>
          </section>
          <section className="card">
            <h2><span className="step">2</span>{t('checkout.deliveryTitle')}</h2>
            <div className="choices">
              {[['dhaka', 'checkout.insideDhaka'], ['outside', 'checkout.outsideDhaka']].map(([z, label]) => (
                <label key={z} className={'choice' + (zone === z ? ' on' : '')}>
                  <input type="radio" name="zone" checked={zone === z} onChange={() => setZone(z)} />
                  <span><b>{t(label)}</b></span>
                  <b>{freeShip ? t('checkout.free') : fee(z)}</b>
                </label>
              ))}
            </div>
          </section>
          <section className="card">
            <h2><span className="step">3</span>{t('checkout.giftTitle')}</h2>
            {bundle?.available && (
              bundle.qualifies ? (
                <label className={'choice' + (giftBox ? ' on' : '')}>
                  <input type="checkbox" checked={giftBox} onChange={e => setGiftBox(e.target.checked)} />
                  <span><b><Icon name="gift" size={18} /> {t('checkout.giftBox')}</b><small>{bundle.discount > 0 ? t('checkout.giftBoxSave', { amount: money(bundle.discount) }) : t('checkout.giftBoxWrap')}{bundle.freeWrap ? ' ' + t('checkout.giftBoxFreeWrap') : ''}</small></span>
                </label>
              ) : bundle.eligible > 0 && <p className="hint gift"><Icon name="gift" size={18} />{t('checkout.giftBoxNeed', { n: bundle.pickCount - bundle.eligible })}</p>
            )}
            {!giftBox && (
              <label className={'choice' + (giftWrap ? ' on' : '')}>
                <input type="checkbox" checked={giftWrap} onChange={e => setGiftWrap(e.target.checked)} />
                <span><b>{t('checkout.giftWrap')}</b></span>
                <b>{(s.giftWrapFee ?? 50) ? '+' + money(s.giftWrapFee ?? 50) : t('checkout.free')}</b>
              </label>
            )}
            {wrapped && <label className="field">{t('checkout.giftNote')}<textarea name="giftNote" maxLength="300" rows="2" placeholder={t('checkout.giftNotePlaceholder')} /></label>}
            <label className="field">{t('checkout.note')}<textarea name="notes" maxLength="2000" rows="2" placeholder={t('checkout.notePlaceholder')} /></label>
          </section>
          <section className="card">
            <h2><span className="step">4</span>{t('checkout.payTitle')}</h2>
            <div className="choices">
              {methods.map(([k, label, text]) => (
                <label key={k} className={'choice' + (method === k ? ' on' : '')}>
                  <input type="radio" name="method" checked={method === k} onChange={() => setMethod(k)} />
                  <span><b>{t(label)}</b><small>{t(text)}</small></span>
                </label>
              ))}
            </div>
            {method !== 'cod' && (
              <div className="mobile-pay">
                <p><b>{t('checkout.sendTo', { amount: quote ? money(quote.total) : '…', method: t('checkout.' + method), number: s[method + 'Number'] })}</b></p>
                {s.paymentInstructions && <p className="muted prose">{s.paymentInstructions}</p>}
                <div className="fields">
                  <label className="field">{t('checkout.transactionId')}<input name="transactionId" required pattern="[a-zA-Z0-9]{6,40}" /></label>
                  <label className="field">{t('checkout.senderPhone')}<input name="senderPhone" required type="tel" pattern={BD_PHONE} placeholder="01XXXXXXXXX" /></label>
                </div>
                <small className="muted">{t('checkout.verifyNote')}</small>
              </div>
            )}
          </section>
        </div>

        <aside className="card summary sticky">
          <div className="row-between"><h2>{t('checkout.summary')}</h2><Link to="/bag" className="link-btn">{t('checkout.editBag')}</Link></div>
          <ul className="mini-lines">
            {(quote?.items || cart).map((i, n) => (
              <li key={n}>
                <span className="mini-photo"><Img src={i.image} width={120} /><b>{i.quantity}</b></span>
                <span className="mini-name">{pick(cart.find(c => c.productId === i.productId)?.name || i.name, cart.find(c => c.productId === i.productId)?.nameBn)}{i.variantName && <small>{i.variantName}</small>}</span>
                <b>{money(i.price * i.quantity)}</b>
              </li>
            ))}
          </ul>
          <div className="coupon">
            <input value={couponInput} onChange={e => setCouponInput(e.target.value)} placeholder={t('checkout.couponPlaceholder')} aria-label={t('checkout.coupon')} />
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setCoupon(couponInput.trim().toUpperCase())}>{t('checkout.couponApply')}</button>
          </div>
          {coupon && quote?.couponCode && <p className="hint ok"><Icon name="check" size={18} />{t('checkout.couponApplied', { code: quote.couponCode })} <button type="button" className="link-btn" onClick={() => { setCoupon(''); setCouponInput(''); }}>{t('checkout.couponRemove')}</button></p>}
          <Problem>{quoteError}</Problem>
          {quoteError && coupon && <button type="button" className="link-btn" onClick={() => { setCoupon(''); setCouponInput(''); }}>{t('checkout.couponRemove')} {coupon}</button>}
          {quote && (
            <>
              <div className="sum-line"><span>{t('checkout.subtotal')}</span><b>{money(quote.subtotal)}</b></div>
              {quote.discount > 0 && <div className="sum-line good"><span>{t('checkout.discount', { code: quote.couponCode })}</span><b>−{money(quote.discount)}</b></div>}
              {quote.bundleDiscount > 0 && <div className="sum-line good"><span>{t('checkout.giftBoxLine')}</span><b>−{money(quote.bundleDiscount)}</b></div>}
              {quote.giftWrap && <div className="sum-line"><span>{t('checkout.giftWrapLine')}</span><b>{quote.giftWrapFee ? money(quote.giftWrapFee) : t('checkout.free')}</b></div>}
              <div className="sum-line"><span>{t('checkout.delivery')}</span><b>{quote.shipping ? money(quote.shipping) : t('checkout.free')}</b></div>
              <div className="sum-line total"><span>{t('checkout.total')}</span><b>{money(quote.total)}</b></div>
            </>
          )}
          <label className="agree"><input type="checkbox" required /><span>{t('checkout.agree')} <Link to="/pages/terms" target="_blank">{t('footer.terms')}</Link> · <Link to="/pages/privacy" target="_blank">{t('footer.privacy')}</Link></span></label>
          <Problem>{error}</Problem>
          <button className="btn btn-sun btn-lg btn-block" disabled={!quote || busy || loading}>{busy ? t('checkout.placing') : loading || !quote ? t('checkout.calculating') : t('checkout.place', { total: money(quote.total) })}</button>
          {quote && method === 'cod' && <p className="hint"><Icon name="cash" size={18} />{t('checkout.payNote', { total: money(quote.total) })}</p>}
        </aside>
      </form>
    </div>
  );
}

// ===========================================================================
// Orders: confirmation, tracking, account
// ===========================================================================
const STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
function OrderProgress({ status }) {
  const { t } = useLang();
  if (['cancelled', 'returned'].includes(status)) return <p className="problem"><Icon name="warn" size={18} />{status === 'cancelled' ? t('order.cancelled') : t('order.status.returned')}</p>;
  const index = STEPS.indexOf(status);
  return (
    <ol className="progress">
      {STEPS.map((s, i) => (
        <li key={s} className={i <= index ? 'done' : ''} aria-current={i === index ? 'step' : undefined}>
          <span>{i <= index ? <Icon name="check" size={14} strokeWidth={3} /> : i + 1}</span>
          <small>{t('order.status.' + s)}</small>
        </li>
      ))}
    </ol>
  );
}
export function OrderView({ order, compact = false }) {
  const { t, lang } = useLang();
  const pay = order.paymentStatus === 'paid' ? t('order.paid') : order.paymentStatus === 'pending_verification' ? t('order.verifyingPay') : t('order.toPay');
  const body = (
    <>
      <OrderProgress status={order.status} />
      {order.trackingNumber && <p className="hint"><Icon name="truck" size={18} />{order.courier && t('order.courier', { name: order.courier }) + ' · '}{t('order.tracking', { code: order.trackingNumber })}</p>}
      <h3>{t('order.items')}</h3>
      <ul className="mini-lines">
        {order.items.map((i, n) => (
          <li key={n}>
            <span className="mini-photo"><Img src={i.image} width={120} /><b>{i.quantity}</b></span>
            <span className="mini-name">{i.name}{i.variantName && <small>{i.variantName}</small>}</span>
            <b>{money(i.price * i.quantity)}</b>
          </li>
        ))}
      </ul>
      {order.subtotal != null && <div className="sum-line"><span>{t('checkout.subtotal')}</span><b>{money(order.subtotal)}</b></div>}
      {order.discount > 0 && <div className="sum-line good"><span>{t('checkout.discount', { code: order.couponCode || '' })}</span><b>−{money(order.discount)}</b></div>}
      {order.bundleDiscount > 0 && <div className="sum-line good"><span>{t('checkout.giftBoxLine')}</span><b>−{money(order.bundleDiscount)}</b></div>}
      {order.giftWrap && <div className="sum-line"><span>{order.giftBox ? t('order.giftBox') : t('order.giftWrapped')}</span><b>{order.giftWrapFee ? money(order.giftWrapFee) : t('checkout.free')}</b></div>}
      {order.shipping != null && <div className="sum-line"><span>{t('checkout.delivery')}</span><b>{order.shipping ? money(order.shipping) : t('checkout.free')}</b></div>}
      <div className="sum-line total"><span>{t('checkout.total')}</span><b>{money(order.total)}</b></div>
      <p className="muted">{t('order.payment')}: {pay}</p>
      {order.giftNote && <p className="gift-note"><b>{t('order.giftNote')}:</b> “{order.giftNote}”</p>}
      {order.history?.length > 0 && (
        <details className="panel-details">
          <summary>{t('order.timeline')}</summary>
          <ul className="timeline">{order.history.map((h, i) => <li key={i}><small>{new Date(h.at).toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB')}</small> {t('order.status.' + h.status)}</li>)}</ul>
        </details>
      )}
    </>
  );
  return (
    <article className="card order">
      <div className="row-between">
        <div><h2>{t('order.title', { number: order.reference })}</h2><small className="muted">{t('order.placedOn', { date: fmtDate(order.createdAt, lang) })}</small></div>
        <span className={'status s-' + order.status}>{t('order.status.' + order.status)}</span>
      </div>
      {compact ? <details className="panel-details"><summary>{money(order.total)} · {order.items.reduce((n, i) => n + i.quantity, 0)} ×</summary>{body}</details> : body}
    </article>
  );
}
export function OrderSuccess() {
  const { t } = useLang();
  let order = null;
  try { order = JSON.parse(sessionStorage.getItem('bb-last-order')); } catch { /* nothing saved */ }
  if (!order) return <div className="wrap page narrow"><EmptyState icon="box" title={t('track.title')}><p>{t('order.none')}</p><Link className="btn btn-brand" to="/track">{t('track.title')}</Link></EmptyState></div>;
  return (
    <div className="wrap page narrow">
      <div className="thanks">
        <span className="thanks-icon"><Icon name="check" size={34} strokeWidth={3} /></span>
        <h1>{t('order.thanks')}</h1>
        <p>{order.paymentMethod === 'cod' ? t('order.weWillCall', { phone: order.customer?.phone }) : t('order.verifying', { phone: order.customer?.phone })}</p>
        <p className="ref">{order.reference}</p>
        <p className="muted">{t('order.keepRef')}</p>
      </div>
      <OrderView order={order} />
      <div className="row center">
        <Link className="btn btn-brand" to={'/track?reference=' + order.reference}>{t('order.track')}</Link>
        <Link className="btn btn-outline" to="/shop">{t('order.continue')}</Link>
      </div>
    </div>
  );
}
export function Track() {
  const { t } = useLang();
  const [params] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="wrap page narrow">
      <PageHead title={t('track.title')} text={t('track.text')} />
      <form className="card" onSubmit={async e => {
        e.preventDefault(); setBusy(true); setError(''); setOrder(null);
        const d = Object.fromEntries(new FormData(e.currentTarget));
        try { const r = await api('/orders/track', { method: 'POST', body: { reference: d.reference.trim(), phone: d.phone.replace(/[\s-]/g, '') } }); setOrder(r.order); }
        catch (err) { setError(err.message); } finally { setBusy(false); }
      }}>
        <div className="fields">
          <label className="field">{t('track.number')}<input name="reference" required placeholder={t('track.numberHint')} defaultValue={params.get('reference') || ''} autoCapitalize="characters" /></label>
          <label className="field">{t('track.phone')}<input name="phone" type="tel" inputMode="tel" required placeholder="01XXXXXXXXX" autoComplete="tel" /></label>
        </div>
        <Problem>{error}</Problem>
        <button className="btn btn-brand btn-lg" disabled={busy}>{busy ? t('track.finding') : t('track.submit')}</button>
      </form>
      {order && <OrderView order={order} />}
    </div>
  );
}
function PasswordInput({ name, autoComplete, minLength }) {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  return (
    <span className="pw">
      <input name={name} type={show ? 'text' : 'password'} autoComplete={autoComplete} minLength={minLength} maxLength="128" required />
      <button type="button" onClick={() => setShow(x => !x)} aria-label={show ? t('account.hidePassword') : t('account.showPassword')}><Icon name={show ? 'eyeOff' : 'eye'} size={18} /></button>
    </span>
  );
}
export function Account() {
  const { user, setUser, authReady, logout, notify, wishes } = useStore();
  const { t } = useLang();
  const [register, setRegister] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState(null);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  useEffect(() => { if (user) api('/account/orders').then(r => setOrders(r.orders)).catch(e => setError(e.message)); }, [user?.id]);
  if (!authReady) return <div className="wrap page"><Spinner /></div>;
  if (!user) return (
    <div className="wrap page">
      <div className="auth">
        <div className="auth-side">
          <h1>{register ? t('account.signUpTitle') : t('account.signInTitle')}</h1>
          <p>{t('account.intro')}</p>
          <ul>{['why1', 'why2', 'why3'].map(k => <li key={k}><Icon name="check" size={18} />{t('account.' + k)}</li>)}</ul>
        </div>
        <form className="card" onSubmit={async e => {
          e.preventDefault(); setBusy(true); setError('');
          const data = Object.fromEntries(new FormData(e.currentTarget));
          try {
            const r = await api('/auth/' + (register ? 'register' : 'login'), { method: 'POST', body: data });
            setUser(r.user);
            const next = params.get('next');
            if (next === 'checkout') navigate('/checkout');
            if (next === 'admin') window.location.href = '/admin';
          } catch (err) { setError(err.message); } finally { setBusy(false); }
        }}>
          {register && <label className="field">{t('account.name')}<input name="name" required minLength="2" maxLength="120" autoComplete="name" /></label>}
          <label className="field">{t('account.email')}<input name="email" type="email" required autoComplete="email" /></label>
          <label className="field">{t('account.password')}<PasswordInput name="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 10 : 1} />{register && <small>{t('account.passwordHint')}</small>}</label>
          <Problem>{error}</Problem>
          <button className="btn btn-brand btn-lg btn-block" disabled={busy}>{busy ? t('account.working') : register ? t('account.signUp') : t('account.signIn')}</button>
          <p className="muted center">{register ? t('account.haveAccount') : t('account.noAccount')} <button type="button" className="link-btn" onClick={() => { setRegister(!register); setError(''); }}>{register ? t('account.signIn') : t('account.signUp')}</button></p>
        </form>
      </div>
    </div>
  );
  return (
    <div className="wrap page">
      <div className="row-between">
        <PageHead title={t('account.hello', { name: user.name.split(' ')[0] })} />
        <div className="row">
          {user.role !== 'customer' && <a className="btn btn-brand btn-sm" href="/admin">{t('account.admin')}</a>}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => logout().then(() => notify(t('account.signedOut'))).catch(e => notify(e.message))}>{t('account.signOut')}</button>
        </div>
      </div>
      <div className="two-col">
        <div>
          <h2 className="sub-title">{t('account.orders')}</h2>
          <Problem>{error}</Problem>
          {!orders ? <Spinner /> : orders.length ? orders.map(o => <OrderView key={o.id} order={o} compact />) : <p className="card muted">{t('account.noOrders')}</p>}
          <p className="muted"><Link to="/track">{t('account.ordersNote')}</Link></p>
        </div>
        <aside className="stack">
          <Link to="/wishlist" className="card wish-link"><Icon name="heart" /><b>{t('account.wishlistLink')}</b><span className="count-pill">{wishes.length}</span></Link>
          <form className="card" onSubmit={async e => {
            e.preventDefault();
            try { const r = await api('/auth/profile', { method: 'PUT', body: Object.fromEntries(new FormData(e.currentTarget)) }); setUser(r.user); notify(t('account.savedDetails')); }
            catch (err) { notify(err.message); }
          }}>
            <h3>{t('account.details')}</h3>
            <label className="field">{t('account.name')}<input name="name" defaultValue={user.name} required minLength="2" /></label>
            <label className="field">{t('account.phone')}<input name="phone" type="tel" pattern={BD_PHONE} defaultValue={user.phone} placeholder="01XXXXXXXXX" /></label>
            <p className="muted">{user.email}</p>
            <button className="btn btn-outline">{t('account.saveDetails')}</button>
          </form>
          <form className="card" onSubmit={async e => {
            e.preventDefault();
            const form = e.currentTarget;
            try { await api('/auth/password', { method: 'PUT', body: Object.fromEntries(new FormData(form)) }); form.reset(); notify(t('account.passwordChanged')); }
            catch (err) { notify(err.message); }
          }}>
            <h3>{t('account.passwordTitle')}</h3>
            <label className="field">{t('account.currentPassword')}<PasswordInput name="current" autoComplete="current-password" /></label>
            <label className="field">{t('account.newPassword')}<PasswordInput name="password" autoComplete="new-password" minLength={10} /><small>{t('account.passwordHint')}</small></label>
            <button className="btn btn-outline">{t('account.changePassword')}</button>
          </form>
        </aside>
      </div>
    </div>
  );
}

// ===========================================================================
// Info pages and 404
// ===========================================================================
export function StaticPage() {
  const { slug } = useParams();
  const { store } = useStore();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setData(null); setError('');
    api('/pages/' + slug).then(r => { if (active) setData(r.page); }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [slug]);
  if (error) return <NotFound />;
  if (!data) return <div className="wrap page"><Spinner /></div>;
  const s = store.settings;
  return (
    <div className="wrap page narrow">
      <Crumbs items={[{ label: data.title }]} />
      <PageHead title={data.title} />
      <article className="card prose">{data.content}</article>
      {slug === 'contact' && (
        <div className="card stack">
          {s.address && <p className="row"><Icon name="pin" size={18} />{s.address}</p>}
          {s.phone && <a className="row" href={'tel:' + s.phone.replace(/[^\d+]/g, '')}><Icon name="phone" size={18} />{s.phone}</a>}
          {s.email && <a className="row" href={'mailto:' + s.email}><Icon name="chat" size={18} />{s.email}</a>}
        </div>
      )}
    </div>
  );
}
export function NotFound() {
  const { t } = useLang();
  return (
    <div className="wrap page">
      <EmptyState icon="search" title={t('notFound.title')}>
        <p>{t('notFound.text')}</p>
        <div className="row center"><Link className="btn btn-brand" to="/shop">{t('notFound.button')}</Link><Link className="btn btn-outline" to="/">{t('common.home')}</Link></div>
      </EmptyState>
    </div>
  );
}
