import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore, stockOf } from './context';
import { useLang } from './i18n';
import { Icon, Img, ProductTray, SectionHead } from './shop/ui';
import { optimizedImageUrl } from './imageUrl';

export const AGE_BANDS = ['0-12m', '1-2y', '3-5y', '6-8y', '9y+'];
export const PRICE_BANDS = [
  { key: 'u500', min: '', max: 499 },
  { key: '500-1000', min: 500, max: 1000 },
  { key: '1000-2500', min: 1000, max: 2500 },
  { key: '2500+', min: 2500, max: '' },
];
const TINTS = ['var(--sky)', 'var(--pink)', 'var(--lemon)', 'var(--mint)', 'var(--peach)', 'var(--lilac)'];
const AGE_TINTS = ['var(--pink)', 'var(--lemon)', 'var(--mint)', 'var(--sky)', 'var(--peach)'];
const BAND_BG = ['var(--brand)', 'var(--brand-500)', '#8B6BBE', 'var(--brand-800)'];

export const priceQuery = b => '/shop?' + new URLSearchParams(Object.entries({ min: b.min, max: b.max }).filter(([, v]) => v !== '')).toString();

export default function Home() {
  const { store, products } = useStore();
  const { t, pick } = useLang();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const s = store.settings;
  const cats = store.categories.filter(c => !c.parentId);
  const live = products.filter(p => p.price > 0);
  const best = live.filter(p => p.tag === 'Best Seller').concat(live.filter(p => p.tag !== 'Best Seller' && p.featured)).slice(0, 8);
  const bestsellers = best.length >= 2 ? best : live.slice(0, 8);
  const newest = [...live].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 8);
  const onSale = live.filter(p => p.comparePrice > p.price).slice(0, 8);
  const featured = live.filter(p => p.featured).slice(0, 8);
  const floaters = (featured.length ? featured : live).filter(p => p.images?.[0]).slice(0, 4);
  const giftToys = live.filter(p => p.giftEligible && stockOf(p) > 0 && p.images?.[0]).slice(0, 3);
  const bundle = store.bundle;
  const title = pick(s.heroTitle, s.heroTitleBn);
  const accent = pick(s.heroAccent, s.heroAccentBn);
  const description = pick(s.heroDescription, s.heroDescriptionBn);
  const trust = [
    ['cash', t('trust.codTitle'), t('trust.codText')],
    ['truck', t('trust.deliveryTitle'), t('trust.deliveryText')],
    ['shield', t('trust.checkedTitle'), t('trust.checkedText')],
    ['chat', t('trust.peopleTitle'), t('trust.peopleText')],
  ];

  return (
    <>
      <section className="hero">
        <span aria-hidden className="blob b1" />
        <span aria-hidden className="blob b2" />
        <span aria-hidden className="blob b3" />
        <span aria-hidden className="blob b4" />
        <div aria-hidden className="floaters">
          {floaters.map((p, i) => <span key={p.id} className={'floater f' + i}><img src={optimizedImageUrl(p.images[0], { width: 300 })} alt="" /></span>)}
        </div>
        <div className="wrap hero-copy">
          <h1>{title}{accent && <><br /><span className="accent">{accent}</span></>}</h1>
          {description && <p>{description}</p>}
          <form role="search" className="hero-search" onSubmit={e => { e.preventDefault(); navigate('/shop' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : '')); }}>
            <Icon name="search" />
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t('home.heroPlaceholder')} aria-label={t('home.heroButton')} />
            <button className="btn btn-sun">{t('home.heroButton')}</button>
          </form>
          {cats.length > 0 && (
            <div className="quick">
              <span>{t('home.popular')}</span>
              {cats.slice(0, 4).map(c => <Link key={c.id} to={'/shop?category=' + c.slug}>{pick(c.name, c.nameBn)}</Link>)}
            </div>
          )}
        </div>
      </section>
      <svg aria-hidden className="hero-curve" viewBox="0 0 1440 60" preserveAspectRatio="none"><path d="M0 60C360 0 1080 0 1440 60z" fill="currentColor" /></svg>

      <div className="home-stack">
        {store.banners.length > 0 && (
          <section className="wrap campaigns">
            {store.banners.map(b => (
              <Link key={b.id} to={b.link || '/shop'} className="campaign">
                <img src={optimizedImageUrl(b.image, { width: 1400, quality: 'auto:good' })} alt="" loading="lazy" />
                <span><b>{b.title}</b>{b.subtitle}</span>
              </Link>
            ))}
          </section>
        )}

        {cats.length > 0 && (
          <section className="wrap">
            <SectionHead title={t('home.categoriesTitle')} text={pick(s.categoryDescription) || t('home.categoriesText')} more={{ to: '/shop', label: t('home.allCategories') }} />
            <div className="cat-row">
              {cats.map((c, i) => (
                <Link key={c.id} to={'/shop?category=' + c.slug} className="cat">
                  <span className="cat-circle" style={{ background: TINTS[i % TINTS.length], borderColor: TINTS[i % TINTS.length] }}><Img src={c.image} width={360} /></span>
                  {pick(c.name, c.nameBn)}
                </Link>
              ))}
            </div>
          </section>
        )}

        <ProductTray title={t('home.bestTitle')} text={t('home.bestText')} items={bestsellers} more={{ to: '/shop', label: t('shop.seeAll') }} />

        <section className="wrap" id="shop-by-age">
          <SectionHead title={t('home.agesTitle')} text={t('home.agesText')} />
          <div className="tiles ages">
            {AGE_BANDS.map((b, i) => (
              <Link key={b} to={'/shop?age=' + encodeURIComponent(b)} className="tile" style={{ background: AGE_TINTS[i] }}>
                <b>{t('ages.' + b + '.n')}</b>
                <span>{t('ages.' + b + '.unit')}</span>
              </Link>
            ))}
          </div>
        </section>

        {bundle && (
          <section className="wrap">
            <div className="giftpanel">
              <div className="giftpanel-copy">
                <span className="kick"><Icon name="gift" size={16} />{t('home.giftKick')}</span>
                <h2>{t('home.giftTitle', { count: bundle.pickCount })}</h2>
                <p>{pick(bundle.description, bundle.descriptionBn) || t('home.giftText')}</p>
                <Link to="/gift-box" className="btn btn-sun btn-lg">{t('home.giftButton')}<Icon name="arrow" /></Link>
              </div>
              <div className="giftpanel-photos">
                {giftToys.map((p, i) => <span key={p.id} className={i === 1 ? 'lift' : ''}><Img src={p.images[0]} width={400} /></span>)}
              </div>
            </div>
          </section>
        )}

        <ProductTray title={t('home.newTitle')} text={t('home.newText')} more={{ to: '/shop?sort=newest', label: t('home.seeAllNew') }} items={newest} />
        {onSale.length >= 2 && <ProductTray title={t('home.saleTitle')} text={t('home.saleText')} more={{ to: '/shop?sale=1', label: t('home.seeAllOffers') }} items={onSale} />}
        {featured.length >= 2 && <ProductTray title={t('home.featuredTitle')} text={t('home.featuredText')} items={featured} />}

        <section className="wrap">
          <SectionHead title={t('home.priceTitle')} text={t('home.priceText')} />
          <div className="tiles prices">
            {PRICE_BANDS.map((b, i) => (
              <Link key={b.key} to={priceQuery(b)} className="tile price-tile" style={{ background: BAND_BG[i] }}>
                {t('prices.' + b.key + '.label')}
                <small>{t('prices.' + b.key + '.sub')}</small>
              </Link>
            ))}
          </div>
        </section>

        <section className="wrap">
          <ul className="trust">
            {trust.map(([icon, title, text]) => (
              <li key={icon}>
                <span className="trust-icon"><Icon name={icon} /></span>
                <span><b>{title}</b><small>{text}</small></span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
