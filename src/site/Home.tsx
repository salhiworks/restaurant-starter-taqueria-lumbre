// The home page is the painted wall, and the wall is the menu: the sign, the first board
// (tacos, by the piece) beside the photograph, the salsa bar, then the other boards, the
// trompo and the room. Every name, price, size, option, allergen, serving time and
// "sold out" comes from the engine; the lettering only paints it.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Menu as MenuData, MenuCategory, MenuItem } from '@profitstudio/restaurant-engine';
import { useReadable } from '@profitstudio/restaurant-engine/react';
import { site } from '../content/site';
import { useContent } from '../lib/content';
import { phone, price } from '../lib/format';
import { itemImage, picture } from '../lib/images';
import { Link } from '../lib/router';
import { menu } from '../lib/store';
import { ItemSheet } from './ItemSheet';
import { WithNumerals } from './Num';
import { StatusLine } from './StatusLine';
import { salsaTone } from './salsa';
import { goTo, useUi } from './ui';

/** How wide the photograph beside the first board is drawn; index.html's preload repeats it. */
const HERO_SIZES = '(min-width: 1440px) 520px, (min-width: 1100px) 36vw, (min-width: 720px) 640px, 100vw';

export function Home() {
  const { menu: m, ordering, status, error } = useReadable(menu);
  const c = useContent();
  const ui = useUi();
  const [open, setOpen] = useState<MenuItem | null>(null);
  // The one motion on the wall: the price disc of what was just added stamps once.
  const [stamped, setStamped] = useState<string | null>(null);
  useEffect(() => {
    if (!stamped) return;
    const t = setTimeout(() => setStamped(null), 400);
    return () => clearTimeout(t);
  }, [stamped]);
  const ready = !!(m && ordering);
  const [first, ...rest] = m?.categories ?? [];

  // Arriving from another page's "Menu" link (/#menu): scroll once the menu is there.
  useEffect(() => {
    if (ready && location.hash === '#menu') requestAnimationFrame(() => goTo('menu', 'menu-h'));
  }, [ready]);

  const photo = c.image('wall.photo');
  const pic = picture(photo);
  const openCategory = open && m ? m.categories.find((cat) => cat.items.some((i) => i.id === open.id)) : undefined;

  return (
    <>
      <section id="menu" className="wall" aria-labelledby="menu-h">
        <div className="wrap">
          <header className="wall-sign">
            {/* The sign is sized by its length, so a longer word still fits the wall on one line. */}
            <h1 className="sign-line" style={{ '--chars': Math.max(6, [...c.text('wall.sign')].length) } as CSSProperties}>
              <span className="sign-word">{c.text('wall.sign')}</span>
              {c.text('wall.script') && <>{' '}<span className="sign-script">{c.text('wall.script')}</span></>}
            </h1>
            <h2 id="menu-h" className="sr-only" tabIndex={-1}>Menu</h2>
          </header>

          <div className="wall-grid">
            <div className="wall-side">
              {c.on('notice.show') && c.text('notice.text') && (
                <aside className="notice" aria-label={c.text('notice.label') || 'News'}>
                  {c.text('notice.label') && <span className="notice-tag">{c.text('notice.label')}</span>}
                  <p><WithNumerals text={c.text('notice.text')} /></p>
                </aside>
              )}
              {/* The slot keeps the status line's room while today's hours load, so nothing below it jumps. */}
              <div className="status-slot">{ordering && <StatusLine status={ordering} />}</div>
              {c.text('wall.intro') && <p className="wall-intro">{c.text('wall.intro')}</p>}
              {photo && pic && (
                <figure className="wall-photo">
                  <picture>
                    {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes={HERO_SIZES} />}
                    <img src={pic.src} srcSet={pic.srcSet} sizes={HERO_SIZES} alt={photo.alt} width={photo.w} height={photo.h} fetchPriority="high" />
                  </picture>
                </figure>
              )}
            </div>

            <div className="wall-main">
              {status === 'loading' && !m && <p role="status" className="board board-state">Loading the menu…</p>}
              {!ready && status !== 'loading' && (
                <div role="alert" className="board board-state">
                  <p className="problem">The menu could not be loaded{error ? ` (${error.code})` : ''}.</p>
                  <button type="button" className="btn" onClick={() => void menu.load()}>Try again</button>
                </div>
              )}
              {m && ordering && first && <Board cat={first} menu={m} onChoose={setOpen} stamped={stamped} script={c.text('wall.board')} lead />}
            </div>
          </div>

          {m && ordering && c.on('salsa.show') && <SalsaBar menu={m} />}
        </div>

        {m && ordering && rest.length > 0 && (
          <>
            <Tabs categories={rest} />
            <div className="wrap boards">
              {rest.map((cat) => <Board key={cat.id} cat={cat} menu={m} onChoose={setOpen} stamped={stamped} />)}
            </div>
          </>
        )}
      </section>

      <StoryBand />
      <VisitStrip />
      {open && m && (
        <ItemSheet item={open} menu={m} served={openCategory ? servedWhen(openCategory) : null}
          onClose={(name) => { const id = open.id; setOpen(null); if (name) { ui.notifyAdded(name); setStamped(id); } }} />
      )}
    </>
  );
}

/** The salsas of the menu's salsa-bar choice, painted as the bowls on the counter. */
function SalsaBar({ menu: m }: { menu: MenuData }) {
  const c = useContent();
  const group = m.categories.flatMap((cat) => cat.items).flatMap((i) => i.modifierGroups).find((g) => g.name === site.salsaGroup);
  const img = c.image('salsa.photo');
  const pic = picture(img);
  if (!group) return null;
  return (
    <section className="salsa" aria-labelledby="salsa-h">
      <div className="salsa-text">
        <h2 id="salsa-h" className="salsa-title">{c.text('salsa.title')}</h2>
        {c.text('salsa.text') && <p>{c.text('salsa.text')}</p>}
        <ul className="salsa-list" aria-label="Salsas">
          {group.options.map((o) => (
            <li key={o.id} className={`salsa-chip ${salsaTone(o.name)}${o.available ? '' : ' is-out'}`}>
              {o.name}{!o.available && <span className="sr-only"> (sold out)</span>}
            </li>
          ))}
        </ul>
      </div>
      {img && pic && (
        <figure className="salsa-photo">
          <picture>
            {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 1100px) 44vw, 100vw" />}
            <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 1100px) 44vw, 100vw" alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" />
          </picture>
        </figure>
      )}
    </section>
  );
}

/** The row of boards below the salsa bar. It follows the reader down the page. */
function Tabs({ categories }: { categories: MenuCategory[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? '');
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = (document.querySelector('.tabs')?.getBoundingClientRect().bottom ?? 0) + 48;
      let current = categories[0]?.id ?? '';
      for (const cat of categories) {
        const el = document.getElementById(`cat-${cat.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = cat.id;
      }
      setActive(current);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(frame); };
  }, [categories]);
  // Keep the current board's name in view on a phone, where the row scrolls sideways.
  useEffect(() => {
    const r = row.current;
    const link = r?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!r || !link) return;
    const left = link.offsetLeft - r.offsetLeft;
    if (left < r.scrollLeft || left + link.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollTo({ left: Math.max(0, left - 24), behavior: 'smooth' });
  }, [active]);
  return (
    <nav className="tabs" aria-label="More of the menu">
      <div className="wrap tabs-row" ref={row}>
        {categories.map((cat) => (
          <a key={cat.id} href={`#cat-${cat.id}`} data-cat={cat.id} aria-current={active === cat.id ? 'true' : undefined}
            onClick={(e) => { e.preventDefault(); goTo(`cat-${cat.id}`, `h-${cat.id}`); }}>
            {cat.name}
          </a>
        ))}
      </div>
    </nav>
  );
}

/** "Served 6:30 AM – 11 AM": when a category can be ordered for, from the engine's windows (local times). */
export function servedWhen(c: MenuCategory): string | null {
  if (!c.windows.length) return null;
  const fmt = (hm: string) => {
    const [h, min] = hm.split(':').map(Number);
    return new Date(Date.UTC(2000, 0, 1, h, min)).toLocaleTimeString(site.locale, { hour: 'numeric', minute: min ? '2-digit' : undefined, timeZone: 'UTC' })
      .replace(/[ \u202f](?=[AaPp]\.?[Mm]\.?$)/, '\u00a0');
  };
  const starts = [...new Set(c.windows.map((w) => w.start))];
  const ends = [...new Set(c.windows.map((w) => w.end))];
  if (ends.length !== 1) return 'Served at set times';
  return starts.length === 1 ? `Served ${fmt(starts[0])} – ${fmt(ends[0])}` : `Served until ${fmt(ends[0])}`;
}

/** One painted board: a menu category, lettered from the engine. */
function Board({ cat, menu: m, onChoose, stamped, script, lead = false }: { cat: MenuCategory; menu: MenuData; onChoose(i: MenuItem): void; stamped: string | null; script?: string; lead?: boolean }) {
  const when = servedWhen(cat);
  return (
    <section id={`cat-${cat.id}`} className={`board${lead ? ' board--lead' : ''}`} aria-labelledby={`h-${cat.id}`}>
      <header className="board-head">
        <h3 id={`h-${cat.id}`} className="board-name" tabIndex={-1}>{cat.name}</h3>
        {script && <p className="board-script">{script}</p>}
      </header>
      {(cat.description || when) && (
        <p className="board-desc">
          {cat.description && <WithNumerals text={cat.description} />}
          {when && <>{cat.description ? ' ' : ''}<span className="board-when"><WithNumerals text={when} /></span></>}
        </p>
      )}
      <ul className="board-items">
        {cat.items.map((i) => <Row key={i.id} item={i} menu={m} onChoose={() => onChoose(i)} lead={lead} stamped={stamped === i.id} />)}
      </ul>
    </section>
  );
}

/** A price as painted: the figures large, the currency sign small. */
function Paint({ amount, currency }: { amount: number; currency: string }) {
  const p = price(amount, currency);
  const parts = /^(\D*)(.*?)(\D*)$/.exec(p);
  if (!parts) return <>{p}</>;
  return <>{parts[1] && <span className="cur">{parts[1]}</span>}{parts[2]}{parts[3] && <span className="cur">{parts[3]}</span>}</>;
}

function Prices({ item, menu: m, stamped }: { item: MenuItem; menu: MenuData; stamped: boolean }) {
  const cls = stamped ? 'discs is-stamped' : 'discs';
  if (item.price !== null) return <p className={cls}><span className="disc"><span className="disc-price num"><Paint amount={item.price} currency={m.currency} /></span></span></p>;
  return (
    <p className={cls}>
      {item.variants.map((v) => (
        <span key={v.id} className={v.available ? 'disc' : 'disc is-gone'}>
          <span className="disc-size"><WithNumerals text={v.name} /></span>
          <span className="disc-price num"><Paint amount={v.price} currency={m.currency} /></span>
          {!v.available && <span className="disc-note">sold out</span>}
        </span>
      ))}
    </p>
  );
}

function Marks({ item }: { item: MenuItem }) {
  const tags = item.dietaryTags.slice(0, 3);
  if (!tags.length) return null;
  return <p className="marks">{tags.map((t) => <span key={t.code} className={`mark mark--${t.code}`}>{t.label}</span>)}</p>;
}

function Row({ item, menu: m, onChoose, lead, stamped }: { item: MenuItem; menu: MenuData; onChoose(): void; lead: boolean; stamped: boolean }) {
  const path = itemImage(item);
  const pic = path && !lead ? picture({ path }) : null;
  const hint = item.modifierGroups.length || item.variants.length ? 'choose and add to your order' : 'add to your order';
  return (
    <li className={`b-item${item.available ? '' : ' is-out'}${pic ? ' has-thumb' : ''}`}>
      {pic && (
        <span className="b-thumb">
          <picture>
            {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="96px" />}
            <img src={pic.src} srcSet={pic.srcSet} sizes="96px" alt="" loading="lazy" decoding="async" width={960} height={960} />
          </picture>
        </span>
      )}
      <div className="b-text">
        <h4 className="b-name">
          <button type="button" className="pick" disabled={!item.available} onClick={onChoose}>
            {item.name}<span className="sr-only">{item.available ? `, ${hint}` : ', sold out'}</span>
          </button>
        </h4>
        {item.description && <p className="b-desc"><WithNumerals text={item.description} /></p>}
        <Marks item={item} />
      </div>
      <div className="b-side">
        <Prices item={item} menu={m} stamped={stamped} />
        {item.available ? <span className="add" aria-hidden="true">Add</span> : <span className="sold">Sold out</span>}
      </div>
    </li>
  );
}

function StoryBand() {
  const c = useContent();
  const img = c.image('story.trompo');
  const pic = picture(img);
  return (
    <section className="band" aria-labelledby="band-h">
      {img && pic && (
        <figure className="band-photo">
          <picture>
            {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 58vw, 100vw" />}
            <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 58vw, 100vw" alt={img.alt} width={img.w} height={img.h} loading="lazy" decoding="async" />
          </picture>
        </figure>
      )}
      <div className="band-text">
        <p className="eyebrow">How we make them</p>
        <h2 id="band-h" className="h2"><WithNumerals text={c.text('story.title')} /></h2>
        {c.text('story.intro') && <p><WithNumerals text={c.text('story.intro')} /></p>}
        <Link to="/story" className="text-link">From masa to your order</Link>
      </div>
    </section>
  );
}

function VisitStrip() {
  const c = useContent();
  const { ordering: s } = useReadable(menu);
  const room = c.image('visit.image');
  const pic = picture(room);
  const a = s?.business.address;
  return (
    <section className="wrap visit-strip" aria-labelledby="vs-h">
      <div className="visit-strip-grid">
        <div className="vs-text">
          <p className="eyebrow">Visit</p>
          <h2 id="vs-h" className="h2">{c.text('visit.title')}</h2>
          {a && <address className="big-address"><WithNumerals text={a.line1 ?? ''} />{a.line2 ? <>, {a.line2}</> : null}<br />{[a.locality, a.region].filter(Boolean).join(', ')} <span className="num">{a.postcode}</span></address>}
          {s?.business.phone && <a className="num big-phone" href={`tel:${s.business.phone}`}>{phone(s.business.phone)}</a>}
          <Link to="/visit" className="text-link">Hours, pickup and delivery areas</Link>
        </div>
        {room && pic && (
          <figure className="vs-photo">
            <picture>
              {pic.avifSrcSet && <source type="image/avif" srcSet={pic.avifSrcSet} sizes="(min-width: 900px) 56vw, 100vw" />}
              <img src={pic.src} srcSet={pic.srcSet} sizes="(min-width: 900px) 56vw, 100vw" alt={room.alt} width={room.w} height={room.h} loading="lazy" decoding="async" />
            </picture>
          </figure>
        )}
      </div>
    </section>
  );
}
