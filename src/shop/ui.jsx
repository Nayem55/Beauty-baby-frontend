import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore, stockOf } from '../context';
import { useLang, formatAge } from '../i18n';
import { api, money } from '../api';
import { imageUrl, optimizedImageUrl } from '../imageUrl';

// ---------------------------------------------------------------------------
// Icons (24×24 line icons drawn with the current text colour)
const PATHS = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  bag: <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  truck: <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  cash: <><rect x="3" y="6" width="18" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M7 9v.01M17 15v.01" /></>,
  shield: <><path d="M12 3 5 6v6c0 4 3 7.5 7 9 4-1.5 7-5 7-9V6z" /><path d="m9 12 2 2 4-4" /></>,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  gift: <><rect x="4" y="9" width="16" height="11" rx="1" /><path d="M3 9h18M12 9v11M12 9S10 4 7.5 5 9 9 12 9zM12 9s2-5 4.5-4S15 9 12 9z" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  left: <path d="m15 6-6 6 6 6" />,
  right: <path d="m9 6 6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  pin: <><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z" /><circle cx="12" cy="10" r="2" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  check: <path d="m5 12 5 5 9-10" />,
  warn: <><path d="M12 4 2.5 20h19z" /><path d="M12 10v4M12 17v.01" /></>,
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
  box: <><path d="M4 8 12 4l8 4v8l-8 4-8-4z" /><path d="m4 8 8 4 8-4M12 12v8" /></>,
  battery: <><rect x="3" y="7" width="16" height="10" rx="2" /><path d="M21 10v4M7 10v4" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
};
export function Icon({ name, size = 20, className = '', strokeWidth = 2 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={'ic ' + className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
export function Stars({ value, label }) {
  const n = Math.round(value || 0);
  return (
    <span className="stars" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {'★'.repeat(n)}<span className="stars-off">{'★'.repeat(5 - n)}</span>
    </span>
  );
}

// ---------------------------------------------------------------------------
// Small pieces
export const wrap = 'wrap';
export function Spinner() {
  const { t } = useLang();
  return <div className="state" role="status"><span className="spinner" />{t('common.loading')}</div>;
}
export function Problem({ children }) {
  return children ? <div className="problem" role="alert"><Icon name="warn" size={18} />{children}</div> : null;
}
export function EmptyState({ icon = 'bag', title, children }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon name={icon} size={30} /></span>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
export function PageHead({ title, text, children }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
}
export function Crumbs({ items }) {
  const { t } = useLang();
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to="/">{t('common.home')}</Link>
      {items.map((c, i) => (
        <React.Fragment key={i}>
          <Icon name="right" size={14} />
          {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
        </React.Fragment>
      ))}
    </nav>
  );
}
export function SectionHead({ title, text, more }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {more && <Link className="more" to={more.to}>{more.label}<Icon name="arrow" size={16} /></Link>}
    </div>
  );
}
export function Img({ src, alt = '', width = 600, className = '', eager = false }) {
  const [loaded, setLoaded] = useState(eager);
  if (!src) return <span className={'img-blank ' + className} aria-hidden="true"><Icon name="gift" size={36} /></span>;
  return <img src={optimizedImageUrl(src, { width })} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={(loaded ? 'img is-loaded ' : 'img ') + className} onLoad={() => setLoaded(true)} />;
}

// ---------------------------------------------------------------------------
// Product cards
export function useAddToBag() {
  const { add, notify } = useStore();
  const { t, pick } = useLang();
  const navigate = useNavigate();
  return (p, quantity = 1, variantId = '', image = '') => {
    const result = add(p, quantity, variantId, image);
    if (result === 'options') navigate('/product/' + p.slug);
    else if (result === 'stock') notify(t('toast.stock'));
    else notify(t('toast.added', { name: pick(p.name, p.nameBn) }));
    return result;
  };
}
export function WishHeart({ p, className = '' }) {
  const { wishes, toggleWish } = useStore();
  const { t, pick } = useLang();
  const on = wishes.includes(p.id);
  const name = pick(p.name, p.nameBn);
  return (
    <button type="button" className={'heart ' + (on ? 'on ' : '') + className} aria-pressed={on} aria-label={on ? t('wishlist.remove', { name }) : t('wishlist.save', { name })} onClick={() => toggleWish(p.id)}>
      <Icon name="heart" size={19} />
    </button>
  );
}
export function ProductCard({ p, index, eager = false }) {
  const { t, pick } = useLang();
  const addToBag = useAddToBag();
  const [added, setAdded] = useState(false);
  const stock = stockOf(p);
  const name = pick(p.name, p.nameBn);
  const href = '/product/' + p.slug;
  const discount = p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0;
  const badge = discount > 0 ? { text: '-' + discount + '%', cls: 'sale' } : p.tag === 'New' ? { text: t('card.badgeNew'), cls: 'new' } : p.tag === 'Best Seller' ? { text: t('card.badgeBest'), cls: 'best' } : null;
  const age = formatAge(p.ageMin, p.ageMax, t);
  const minPrice = p.variants?.length ? Math.min(...p.variants.map(v => v.price)) : p.price;
  return (
    <article className={'pcard' + (index != null ? ' card-in' : '')} style={index != null ? { '--i': index } : undefined}>
      <div className="pcard-media">
        <Link to={href} tabIndex={-1} aria-hidden="true" className="pcard-photo">
          {badge && <span className={'badge ' + badge.cls}>{badge.text}</span>}
          <Img src={p.images?.[0]} width={600} eager={eager} />
          {!stock && <span className="soldout">{t('card.soldOut')}</span>}
        </Link>
        <WishHeart p={p} className="pcard-heart" />
      </div>
      <div className="pcard-body">
        <h3><Link to={href}>{name}</Link></h3>
        {(age || p.reviewCount > 0) && (
          <span className="pcard-meta">
            {age && <span>{t('card.age', { age })}</span>}
            {p.reviewCount > 0 && <Stars value={p.rating} label={p.rating + ' / 5'} />}
          </span>
        )}
        <span className="pcard-price">
          <b>{money(minPrice)}</b>
          {p.comparePrice > p.price && <s>{money(p.comparePrice)}</s>}
        </span>
        <div className="pcard-action">
          {stock > 0 && !p.variants?.length ? (
            <button type="button" className={'btn btn-brand btn-block' + (added ? ' is-added' : '')} onClick={() => { if (addToBag(p) === 'added') { setAdded(true); setTimeout(() => setAdded(false), 1600); } }}>
              {added ? <><Icon name="check" size={18} />{t('card.added')}</> : t('card.addToBag')}
            </button>
          ) : (
            <Link to={href} className="btn btn-outline btn-block">{stock ? t('card.choose') : t('card.soldOut')}</Link>
          )}
        </div>
      </div>
    </article>
  );
}
export function ProductGrid({ items, eager = 0 }) {
  return <div className="pgrid">{items.map((p, i) => <ProductCard key={p.id} p={p} index={i} eager={i < eager} />)}</div>;
}
/** A grey "tray" of product cards with a heading (homepage, product page). */
export function ProductTray({ title, text, more, items }) {
  if (!items?.length) return null;
  return (
    <section className="tray">
      <div className="wrap">
        <SectionHead title={title} text={text} more={more} />
        <div className="tray-row">{items.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}</div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Header, menus and footer
function LanguageSwitch({ className = '' }) {
  const { lang, setLang, t } = useLang();
  return (
    <button type="button" className={'lang ' + className} onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')} aria-label={t('nav.languageLabel')} lang={lang === 'bn' ? 'en' : 'bn'}>
      {t('nav.language')}
    </button>
  );
}
function HeaderSearch({ className = '' }) {
  const { t } = useLang();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  return (
    <form role="search" className={'hsearch ' + className} onSubmit={e => { e.preventDefault(); navigate('/shop' + (q.trim() ? '?q=' + encodeURIComponent(q.trim()) : '')); }}>
      <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t('nav.searchPlaceholder')} aria-label={t('nav.search')} />
      <button aria-label={t('nav.search')}><Icon name="search" /></button>
    </form>
  );
}
function MobileMenu({ links }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const sheet = useRef(null);
  const { pathname, search } = useLocation();
  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    if (!open) return;
    const prior = document.activeElement;
    document.body.classList.add('no-scroll');
    sheet.current?.querySelector('a,button')?.focus();
    const key = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', key);
    return () => { document.body.classList.remove('no-scroll'); document.removeEventListener('keydown', key); prior?.focus?.(); };
  }, [open]);
  return (
    <>
      <button type="button" className="burger" onClick={() => setOpen(true)} aria-label={t('a11y.openMenu')} aria-expanded={open}><Icon name="menu" /></button>
      {open && (
        <div className="sheet-wrap" role="dialog" aria-modal="true" aria-label={t('a11y.mainMenu')}>
          <div className="sheet-dim" onClick={() => setOpen(false)} />
          <nav className="sheet" ref={sheet}>
            <div className="sheet-head">
              <span>{t('a11y.mainMenu')}</span>
              <button type="button" onClick={() => setOpen(false)} aria-label={t('a11y.close')}><Icon name="close" /></button>
            </div>
            <ul>
              {links.map(l => (
                <li key={l.to + l.label}><Link to={l.to} onClick={() => setOpen(false)}>{l.label}<Icon name="right" size={16} /></Link></li>
              ))}
            </ul>
            <div className="sheet-foot"><LanguageSwitch className="lang-wide" /></div>
          </nav>
        </div>
      )}
    </>
  );
}
export function Header() {
  const { store, bagCount, user } = useStore();
  const { t, pick } = useLang();
  const s = store.settings;
  const bump = useBump(bagCount);
  const cats = store.categories.filter(c => !c.parentId);
  const links = [
    { to: '/shop', label: t('nav.allToys') },
    { to: '/#shop-by-age', label: t('nav.shopByAge') },
    ...cats.map(c => ({ to: '/shop?category=' + c.slug, label: pick(c.name, c.nameBn) })),
    ...(store.bundle ? [{ to: '/gift-box', label: t('nav.giftBoxes') }] : []),
  ];
  const promos = [
    s.codEnabled !== false && { icon: 'cash', text: t('promo.cod') },
    store.bundle?.freeGiftWrap && { icon: 'gift', text: t('promo.gift') },
    s.freeShippingMin > 0 && { icon: 'truck', text: t('promo.freeShipping', { amount: money(s.freeShippingMin) }) },
  ].filter(Boolean);
  const announcement = pick(s.announcement, s.announcementBn);
  return (
    <>
      <a className="skip" href="#main">{t('a11y.skip')}</a>
      {announcement && <div className="announce">{announcement}</div>}
      <div className="utility">
        <div className="wrap">
          <span className="row">
            <span className="row"><Icon name="pin" size={15} />{t('nav.location')}</span>
            {s.phone && <a className="row" href={'tel:' + s.phone.replace(/[^\d+]/g, '')}><Icon name="phone" size={15} />{s.phone}</a>}
          </span>
          <span className="row">
            <Link className="row" to="/track"><Icon name="truck" size={15} />{t('nav.trackOrder')}</Link>
            <Link to="/pages/delivery">{t('nav.deliveryInfo')}</Link>
          </span>
        </div>
      </div>
      <header className="site-header">
        <div className="wrap header-row">
          <div className="row">
            <MobileMenu links={[...links, { to: '/shop?sale=1', label: t('nav.offers') }, { to: '/wishlist', label: t('nav.wishlist') }, { to: '/account', label: t('nav.account') }, { to: '/track', label: t('nav.trackOrder') }, { to: '/pages/delivery', label: t('nav.deliveryInfo') }]} />
            <Link to="/" className="logo" aria-label={s.brandName || 'Beauty & Baby'}>
              <img src={imageUrl(s.logo) || '/assets/logo-white.webp'} style={{objectFit:'contain',maxHeight:74}} alt={s.brandName || 'Beauty & Baby'} width="132" height="74" />
            </Link>
          </div>
          <HeaderSearch className="desktop-only" />
          <div className="row header-actions">
            <Link to="/account" className="hbtn desktop-only"><Icon name="user" /><span>{user ? t('nav.account') : t('nav.signIn')}</span></Link>
            <Link to="/wishlist" className="hbtn desktop-only"><Icon name="heart" /><span>{t('nav.wishlist')}</span></Link>
            <Link to="/bag" className="hbtn" aria-label={t('nav.bagCount', { count: bagCount })}>
              <Icon name="bag" /><span className="desktop-only">{t('nav.bag')}</span>
              {bagCount > 0 && <b key={bump} className="count bump">{bagCount}</b>}
            </Link>
            <LanguageSwitch />
          </div>
        </div>
        <div className="mobile-search"><HeaderSearch /></div>
      </header>
      <nav className="catbar" aria-label={t('a11y.categories')}>
        <div className="wrap">
          {links.map(l => <Link key={l.to + l.label} to={l.to}>{l.label}</Link>)}
          <Link to="/shop?sale=1" className="offers">{t('nav.offers')}</Link>
        </div>
      </nav>
      {promos.length > 0 && (
        <div className="promo">
          <div className="wrap">
            {promos.map((p, i) => <span key={i} className={i ? 'desktop-only' : ''}><Icon name={p.icon} size={18} />{p.text}</span>)}
          </div>
        </div>
      )}
    </>
  );
}
function useBump(value) {
  const [n, setN] = useState(0);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } setN(x => x + 1); }, [value]);
  return n;
}
export function Footer() {
  const { store, notify } = useStore();
  const { t, pick } = useLang();
  const s = store.settings;
  const [mail, setMail] = useState('');
  const [busy, setBusy] = useState(false);
  const socials = [['Facebook', s.facebook], ['Instagram', s.instagram], ['TikTok', s.tiktok], ['Pinterest', s.pinterest]].filter(([, url]) => url);
  const pages = (store.pages || []).filter(p => !['privacy', 'terms'].includes(p.slug));
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <img src={imageUrl(s.logo) || '/assets/logo-white.webp'} style={{objectFit:'contain',maxHeight:74}} alt={s.brandName || 'Beauty & Baby'} width="132" height="74" loading="lazy" />
          <p>{s.footerDescription}</p>
          <div className="footer-contact">
            {s.phone && <a href={'tel:' + s.phone.replace(/[^\d+]/g, '')}><Icon name="phone" size={16} />{s.phone}</a>}
            {s.email && <a href={'mailto:' + s.email}><Icon name="chat" size={16} />{s.email}</a>}
            {s.address && <span><Icon name="pin" size={16} />{s.address}</span>}
          </div>
        </div>
        <div>
          <h2>{t('footer.shop')}</h2>
          <ul>
            <li><Link to="/shop">{t('nav.allToys')}</Link></li>
            <li><Link to="/#shop-by-age">{t('nav.shopByAge')}</Link></li>
            <li><Link to="/shop?sort=newest">{t('footer.newArrivals')}</Link></li>
            <li><Link to="/shop?sale=1">{t('nav.offers')}</Link></li>
            {store.bundle && <li><Link to="/gift-box">{t('nav.giftBoxes')}</Link></li>}
          </ul>
        </div>
        <div>
          <h2>{t('footer.help')}</h2>
          <ul>
            <li><Link to="/track">{t('nav.trackOrder')}</Link></li>
            <li><Link to="/account">{t('nav.account')}</Link></li>
            {pages.map(p => <li key={p.slug}><Link to={'/pages/' + p.slug}>{p.title}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2>{t('footer.newsTitle')}</h2>
          <p>{t('footer.newsText')}</p>
          <form className="news" onSubmit={async e => { e.preventDefault(); setBusy(true); try { await api('/newsletter', { method: 'POST', body: { email: mail } }); notify(t('footer.newsThanks')); setMail(''); } catch (err) { notify(err.message); } finally { setBusy(false); } }}>
            <input type="email" required value={mail} onChange={e => setMail(e.target.value)} placeholder={t('footer.newsPlaceholder')} aria-label={t('footer.newsPlaceholder')} />
            <button className="btn btn-sun" disabled={busy}>{t('footer.newsButton')}</button>
          </form>
          {socials.length > 0 && (
            <div className="socials">
              <b>{t('footer.follow')}</b>
              <ul>{socials.map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>)}</ul>
            </div>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <div className="wrap">
          <span>{t('footer.rights', { year: new Date().getFullYear(), brand: pick(s.brandName) || 'Beauty & Baby' })}</span>
          <span className="row"><Link to="/pages/privacy">{t('footer.privacy')}</Link>·<Link to="/pages/terms">{t('footer.terms')}</Link>·<a href="/admin">{t('footer.admin')}</a></span>
        </div>
      </div>
    </footer>
  );
}
