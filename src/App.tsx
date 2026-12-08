import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import './portfolio.css';
import CustomCursor from './CustomCursor';
import Backdrop from './Backdrop';
import ClickBubbles from './ClickBubbles';

// The private inbox is a large, rarely used feature (it pulls in an MQTT
// client), so both halves load in their own chunk instead of the first paint.
const AskMe = lazy(() => import('./AskMe'));
const AskInbox = lazy(() => import('./AskInbox'));

// Artwork lives in `public/media`, already resized and encoded as WebP.

// Primary navigation. Kept in one place so the links, their display labels and
// the active-section tracker all stay in sync.
const NAV_ITEMS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#contact', label: 'Contact' },
] as const;

/** Anchor id for a video-category block, derived from its title so the dock's
 *  Projects menu can jump straight to it. */
const categoryAnchorId = (name: string) =>
  `category-${name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;

// The site's motif: the classic bat emblem (scalloped wings, twin ears) as a
// single path. The viewBox is cropped tight to the path with even padding, and
// the path keeps the source's own vertical offset, so the mark above the name
// and the mark in the footer draw the exact same shape.
const BAT_VIEWBOX = '51.56 40.13 896.89 456.43';
const BAT_PATH =
  'M687.104,557.465c0,0,54.646,62.929,13.257,110.944c-41.403,48.023-112.592,33.119-129.153,13.247c-16.563-19.868-19.863-149.017-19.863-149.017l-33.125,61.262h-36.425l-33.123-61.262c0,0-3.304,129.149-19.863,149.017c-16.562,19.872-87.752,34.776-129.156-13.247c-41.387-48.015,13.244-110.944,13.244-110.944S59.562,620.395,59.562,764.439c0,144.057,175.521,190.42,175.521,190.42c-24.843-16.559-49.684-86.104,6.621-104.309c56.29-18.221,105.974,41.385,105.974,41.385s3.12-33.896,54.631-36.428C470.195,852.193,500,973.07,500,973.07s29.805-120.877,97.691-117.563c51.51,2.531,54.646,36.428,54.646,36.428s49.668-59.605,105.976-41.385c56.289,18.205,31.462,87.75,6.621,104.309c0,0,175.521-46.363,175.521-190.42C940.454,620.395,687.105,557.465,687.104,557.465';

/** The bat mark. Decorative everywhere it is used, so it is always hidden
 * from assistive tech. */
function BatEmblem({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={BAT_VIEWBOX} aria-hidden="true" focusable="false">
      <path d={BAT_PATH} transform="translate(0,-484.51314)" />
    </svg>
  );
}

const portfolioData = {
  web: {
    title: 'Web Developer',
    subtitle: 'Creating beautiful and functional web experiences',
    about:
      "I'm a dedicated web developer with expertise in front-end technologies. I love creating interactive and responsive web applications that provide excellent user experiences.",
    contact: {
      email: 'business.shashank3@gmail.com',
      linkedin: 'https://www.linkedin.com/in/shashank-vishwakarma-4b3937386/',
      github: 'https://github.com/bgiShashank',
      instagram: 'https://www.instagram.com/31_03_shashank?igsh=aDM2cGY5cjNlbnNn',
    },
    skills: [
      { icon: '💻', title: 'HTML', description: 'Semantic markup and structure' },
      { icon: '🎨', title: 'CSS', description: 'Styling and animations' },
      { icon: '⚡', title: 'JavaScript', description: 'Interactive functionality' },
      { icon: '🐍', title: 'Python', description: 'Programming and automation' },
      { icon: '☕', title: 'Java + DSA', description: 'Object-oriented programming and algorithms' },
    ],
    projects: [
      {
        name: 'Moodify',
        image: '/media/projects/moodify-logo.webp',
        link: 'https://moodify-eight-red.vercel.app/',
        description: 'Mood-Based Music & Wallpaper Recommendation Web App',
        techStack: ['HTML', 'CSS', 'JavaScript', 'JioSaavn API'],
        details: [
          'Developed a web application that provides personalized music and wallpaper recommendations based on user mood selection.',
          'Integrated JioSaavn API for Hindi/Bollywood music streaming and Pexels API for contextual wallpaper images.',
          'Built a custom music player with play/pause controls and implemented intelligent duplicate prevention algorithms.',
          'Created a responsive UI with interactive mood selection panel featuring smooth animations and hover effects.',
          'Implemented wallpaper download functionality and refresh features with state management to avoid showing duplicate content.',
        ],
      },
      {
        name: 'India Hunters',
        image: '/media/projects/india-hunters.webp',
        link: 'https://india-hunters.vercel.app/',
        description: 'BGMI Tournament Registration & Management Platform',
        techStack: ['HTML', 'CSS', 'JavaScript'],
        details: [
          'Designed and developed a responsive website for BGMI tournament registration and management.',
          'Built team registration forms, payment section, and participant data handling features.',
          'Created an admin panel to manage tournament entries and streamline operations.',
          'Focused on user-friendly UI/UX and responsive design for mobile and desktop.',
        ],
      },
    ],
    // Hero project shown above the two side-by-side project cards. Kept apart
    // from `projects` so the existing cards keep their own layout and order.
    featuredProject: {
      name: 'Cashflow Genius',
      tagline: 'See money before it moves',
      description:
        'An AI money-management web app built for India. It shows you your money before it moves, with live cash flow, forecasts, and an AI CFO that answers money questions from your real numbers.',
      image: '/cashflow-genius.webp',
      link: 'https://cashflow-genius.netlify.app/',
      repo: 'https://github.com/mkurmi494-droid/cashflow-genius',
      role: 'Solo built, designed and developed by me (Shashank)',
      builtFor: 'India, INR, Indian numbering, UPI-first',
      techStack: [
        'Next.js 15',
        'React 19',
        'TypeScript',
        'Tailwind CSS 4',
        'Supabase',
        'Drizzle ORM',
        'GPT-4o mini',
        'PWA',
      ],
      highlights: [
        'Three completely separate money modes — Personal Money, Business Money, and Creator & Freelancer — each with its own records, never mixed.',
        'AI CFO: a chat assistant that answers money questions only from your recorded figures and shows its sources.',
        'Future Lens: a 30-day forward cash view, so you can see upcoming shortages before they happen.',
        'Scam Shield: paste a suspicious UPI or phishing message, or upload a payment screenshot, and get a plain-language scam verdict.',
        'Invoice Intelligence: GST-ready invoices with GSTR-1 style export.',
        'Profit Leak Scanner, GST & Tax Intelligence, and What-if Lab scenarios.',
        'Money Calendar with every due date, Savings Goals, Lend & Borrow tracking, and Business Reports Vault with CSV and Excel export.',
        'UPI-first entry: Quick Add, voice entry, CSV import, and paste-a-bank-SMS import.',
        '14 working modules in total, with real data persistence — no fake or demo data.',
      ],
    },
  },
  video: {
    title: 'Video Editor & Graphics Designer',
    subtitle: 'Bringing creativity to life through visuals',
    about:
      "I'm a skilled video editor and graphics designer with a passion for visual storytelling. I create engaging content including logos, banners, thumbnails, overlays, and professional video edits.",
    contact: {
      email: 'business.shashank3@gmail.com',
      instagram: 'https://www.instagram.com/31_03_shashank?igsh=aDM2cGY5cjNlbnNn',
    },
    skills: [
      { icon: '🎬', title: 'Video Editing', description: 'Professional video production', clickable: true },
      { icon: '🎨', title: 'Graphics Design', description: 'Logos, banners, and thumbnails' },
      { icon: '✨', title: 'Overlays', description: 'Custom overlay designs' },
    ],
    work: {
      logos: [
        '/media/logos/image-1.webp',
        '/media/logos/image-2.webp',
        '/media/logos/img-20251016-014938.webp',
        '/media/logos/picsart-25-11-04-16-13-13-587.webp',
        '/media/logos/skyclub-logo.webp',
        '/media/logos/v7zlui4ahtyns4do.webp',
      ],
      banners: [
        '/media/banners/freelance-2.webp',
        '/media/banners/freelance.webp',
        '/media/banners/img-20251104-131418.webp',
        '/media/banners/picsart-25-11-03-13-30-55-420.webp',
        '/media/banners/royal-fortune-casino-banner.webp',
        '/media/banners/topgaming-banner.webp',
      ],
      thumbnails: [
        '/media/thumbnails/marry-christmas-wizzer-thmbnl.webp',
        '/media/thumbnails/picsart-25-02-17-14-27-52-884.webp',
        '/media/thumbnails/doc-20251128-wa0001.webp',
        '/media/thumbnails/doc-20251128-wa0002.webp',
        '/media/thumbnails/doc-20251128-wa0003.webp',
        '/media/thumbnails/doc-20251128-wa0004.webp',
        '/media/thumbnails/doc-20251128-wa0005.webp',
        '/media/thumbnails/doc-20251128-wa0006.webp',
        '/media/thumbnails/doc-20251128-wa0007.webp',
        '/media/thumbnails/doc-20251128-wa0008.webp',
        '/media/thumbnails/doc-20251128-wa0010.webp',
        '/media/thumbnails/doc-20251128-wa0011.webp',
        '/media/thumbnails/doc-20251128-wa0014.webp',
        '/media/thumbnails/doc-20251128-wa0015.webp',
        '/media/thumbnails/doc-20251128-wa0017.webp',
        '/media/thumbnails/img-20251018-202111.webp',
        '/media/thumbnails/img-20251129-200049.webp',
        '/media/thumbnails/picsart-24-10-15-11-17-31-129.webp',
        '/media/thumbnails/picsart-24-10-21-18-13-12-181.webp',
        '/media/thumbnails/picsart-24-11-15-09-18-32-125.webp',
        '/media/thumbnails/picsart-24-11-16-18-29-37-429.webp',
        '/media/thumbnails/picsart-25-07-13-15-00-06-268.webp',
        '/media/thumbnails/picsart-25-07-13-15-31-00-535.webp',
        '/media/thumbnails/picsart-25-09-12-18-24-17-781.webp',
        '/media/thumbnails/picsart-25-09-19-21-37-27-139.webp',
        '/media/thumbnails/picsart-25-10-11-21-11-38-457.webp',
        '/media/thumbnails/picsart-25-11-11-15-14-06-462.webp',
        '/media/thumbnails/picsart-25-11-11-15-49-07-211.webp',
        '/media/thumbnails/save-20241203-134210.webp',
      ],
      // YouTube video categories
      // isShort: true  → 9:16 vertical player (YouTube Shorts)
      // isShort: false → 16:9 horizontal player (regular YouTube)
      // Long-form (16:9) categories lead the gallery; the Shorts (9:16) rows
      // follow underneath them.
      videoCategories: [
        // Titles verified via YouTube oEmbed; layout verified via /shorts/ pages
        {
          name: 'Advance level edit',
          isShort: false,
          ids: [
            '5Snos7GGpUA', // Advance level edit
            'i6zi_wPFv4k', // SaaS Promo Edit
            'cUnxkByMd6U', // Advance level edit 2
            'Cy_2i_7IQDI', // Advance level edit 3
          ],
        },
        {
          name: 'Gaming edits',
          isShort: false,
          ids: [
            'CB6zy9vwPyA', // Gaming intro edit 1
            '0z_jLF1iais', // High impact gaming edit 1
          ],
        },
        {
          name: 'Explainers & Educational Edits',
          isShort: false,
          ids: [
            'MxmkDS_Zu1s', // Saas Tech Explainer
            '5lVBUFWSCuE', // Science of Discipline
            'th4etMIl9ac', // Psychology edit
            'DV484Smjlgs', // New explainer added by request
          ],
        },
        {
          name: 'Entertainment Videos',
          isShort: false,
          ids: [
            'VokXkZEvniU', // Chellenge video Sample (newest — stays on top)
            'pYqlZlDalgA', // Chellenge video edit
            'nHv1w0gQtCE', // Entertainment Youtube Video
            'cFlr5yehrZA', // Entertainment Youtube Video 2
          ],
        },
        {
          name: 'Motion Design Edits',
          isShort: true,
          ids: [
            'wpw9VAis2nM', // Motion Design Edit 1
            'jXuaAX2L1lM', // Motion Design Edit 2
            'niH-9TajeeI', // Motion Design Edit 3
            'gskhVyc9m5c', // Motion Design Edit 4
          ],
        },
        {
          name: 'AI & Creative Concept Shorts',
          isShort: true,
          ids: [
            'LgLTZFCo5uM', // Ai Generated 1
            'ACYIr9roZpU', // Ai Generated 2
            'RCLVTqISFG4', // Ai Generate 3
            'tuqR9ex2TRM', // Ai Generated 4
            'oDyl_mqVEKA', // Best Edit Short (Rawana V1)
          ],
        },
        {
          name: 'Promotional & Marketing Ads',
          isShort: true,
          // Shorts render on ONE line with 5 visible, so index 0/1 are the
          // top-left slots and index 3/4 are the top-right slots.
          ids: [
            'twMd_fISfv4', // Promotional Ad - top-left
            'wHRS0WFNP0w', // Promotional Ad - top-left
            'KnwdLdw6jW8', // Promotional Ad 1 - 3rd slot
            'WHOBO4K7HGU', // Product Promotional ad
            '9qeoM2OAy9Y', // D2C Marketing - top-right
            'MKBacqSfGB4', // D2C Marketing 2
            '3sVzGlPYe4g', // Trading promotional 3
          ],
        },
      ],
    },
  },
};

const softwareItems = [
  { key: 'pr', name: 'Adobe Premiere Pro', label: 'Pr' },
  { key: 'ae', name: 'Adobe After Effects', label: 'Ae' },
  { key: 'ps', name: 'Adobe Photoshop', label: 'Ps' },
  { key: 'capcut', name: 'CapCut', icon: '/media/icons/capcut-logo.webp' },
  { key: 'picsart', name: 'Picsart', icon: '/media/icons/picsart-logo.webp' },
  // AI tooling (sparkle mark — deliberately not an "Ai" tile, which would read
  // as Adobe Illustrator, a tool I do not use).
  { key: 'ai', name: 'AI Tools', label: '✨', note: 'I use AI too' },
];

const iconMap: Record<string, string> = {
  'Email Me': '/media/icons/email.svg',
  LinkedIn: '/media/icons/linkedin.svg',
  GitHub: '/media/icons/github-logo.webp',
  Instagram: '/media/icons/instagram-logo.webp',
};

// ---------- FadeInImage ----------
// Gallery art is fetched from a remote host and arrives late, so it used to pop
// in abruptly. Fade it in once decoded. A cached image never fires `load`, so
// mark it ready on mount; an error also reveals it rather than leaving a void.
// ---------------------------------------------------------------------------
function FadeInImage({
  className,
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement>) {
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (ref.current?.complete) ref.current.classList.add('is-loaded');
  }, []);

  return (
    <img
      ref={ref}
      className={`img-fade${className ? ` ${className}` : ''}`}
      onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
      onError={(e) => e.currentTarget.classList.add('is-loaded')}
      {...props}
    />
  );
}

// ---------- Lightbox ----------
interface LightboxState {
  images: string[];
  index: number;
  open: boolean;
}

function Lightbox({
  state,
  onClose,
  onNavigate,
}: {
  state: LightboxState;
  onClose: () => void;
  onNavigate: (step: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!state.open) return;

    // Move focus into the dialog on open and hand it back on close, so keyboard
    // users are not stranded at the top of the page afterwards.
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft') onNavigate(-1);
      if (e.key === 'ArrowRight') onNavigate(1);
      if (e.key === 'Tab') {
        // Keep Tab cycling inside the dialog.
        const focusables = containerRef.current?.querySelectorAll<HTMLElement>('button');
        if (!focusables || focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handler);
    document.body.classList.add('no-scroll');
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.classList.remove('no-scroll');
      restoreFocusRef.current?.focus();
    };
  }, [state.open, onClose, onNavigate]);

  if (!state.open) return null;
  const src = state.images[state.index];

  return (
    <div
      className="lightbox-overlay active"
      role="dialog"
      aria-modal="true"
      aria-label={`Work image ${state.index + 1} of ${state.images.length}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="lightbox-content" ref={containerRef}>
        <img key={src} src={src} alt={`Work image ${state.index + 1}`} className="lightbox-image" />
        <span className="lightbox-counter" aria-hidden="true">
          {state.index + 1} / {state.images.length}
        </span>
        <button
          ref={closeButtonRef}
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
        <button
          type="button"
          className="lightbox-prev"
          onClick={() => onNavigate(-1)}
          aria-label="Previous image"
        >
          ‹
        </button>
        <button
          type="button"
          className="lightbox-next"
          onClick={() => onNavigate(1)}
          aria-label="Next image"
        >
          ›
        </button>
      </div>
    </div>
  );
}

// ---------- VideoCard -------------------------------------------------------
// • YouTube embed — autoplays muted (browser requirement for autoplay)
// • Thumbnail shown when card is off-screen (< 30% visible)
// • iframe mounted & autoplays when card is ≥ 30% visible
// • iframe fully UNMOUNTED when card scrolls out — stops audio reliably
// • isShort: true → 9:16 portrait aspect ratio (YouTube Shorts)
// • isShort: false → 16:9 landscape aspect ratio (regular videos)
// ---------------------------------------------------------------------------
function VideoCard({
  videoId,
  isShort = false,
  autoplay = true,
}: {
  videoId: string;
  isShort?: boolean;
  autoplay?: boolean;
}) {
  const [inView, setInView] = useState(false);
  const [manualPlay, setManualPlay] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 16:9 cards get the sharper hqdefault (480×360); Shorts keep mqdefault,
  // which is not letterboxed for vertical video.
  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/${isShort ? 'mqdefault' : 'hqdefault'}.jpg`;
  // autoplay=1 + mute=1: required by browsers; rel=0: no related videos after
  // playback. A click-to-play embed drops mute so the visitor hears the audio.
  const embedUrl = manualPlay
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`
    : `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&rel=0&playsinline=1`;

  // Global auto-play switched off → stop any manual playback too.
  useEffect(() => {
    if (!autoplay) setManualPlay(false);
  }, [autoplay]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.intersectionRatio >= 0.3);
      },
      { threshold: [0, 0.3] }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, [videoId]);

  const showEmbed = manualPlay || (autoplay && inView);

  return (
    <div
      className={`work-item video-work-item${isShort ? ' shorts-item' : ''}`}
      ref={containerRef}
    >
      {showEmbed ? (
        <iframe
          src={embedUrl}
          // A plain, fully interactive player: clicking the video pauses or
          // plays it, and its own control bar handles seeking and volume.
          className="video-iframe"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          title={`Video ${videoId}`}
        />
      ) : (
        <>
          <FadeInImage
            src={thumbnailUrl}
            alt="Video preview"
            className="work-image"
            loading="lazy"
            decoding="async"
          />
          <button
            type="button"
            className="video-play-btn"
            onClick={() => setManualPlay(true)}
            aria-label="Play video"
          >
            ▶
          </button>
        </>
      )}
    </div>
  );
}

// ---------- ScrollRow -------------------------------------------------------
// One scrollable line: a fixed number of tiles visible side by side, the rest
// reached with the arrow buttons, a trackpad swipe or Shift+wheel, or
// click-and-drag on the row. Shorts use 5 visible, Thumbnails 6. The vertical
// wheel intentionally still scrolls the page, not the row.
// ---------------------------------------------------------------------------
function ScrollRow({
  className,
  count,
  label,
  children,
}: {
  className: string;
  count: number;
  label: string;
  children: React.ReactNode;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const syncEdges = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;

    syncEdges();
    el.addEventListener('scroll', syncEdges, { passive: true });
    window.addEventListener('resize', syncEdges);

    // Deliberately NO wheel hijack here: mapping the vertical wheel to
    // horizontal scrolling meant the page itself could not be scrolled while
    // the pointer sat over a row. Horizontal input still reaches the row
    // through the browser's own handling (trackpad two-finger swipe, tilt
    // wheel or Shift+wheel), and the arrows and click-and-drag also work.
    return () => {
      el.removeEventListener('scroll', syncEdges);
      window.removeEventListener('resize', syncEdges);
    };
  }, [syncEdges, count]);

  const page = (dir: number) => {
    const el = rowRef.current;
    if (!el) return;
    // One column plus its gap. A "page" is however many columns the row shows
    // at the current width (5 on desktop, 2 columns x 2 rows on phones), so
    // paging lands on a column boundary instead of cutting a card in half.
    const first = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = first ? first.getBoundingClientRect().width + gap : 0;
    if (step <= 0) {
      el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' });
      return;
    }
    const cols = Math.max(1, Math.round((el.clientWidth + gap) / step));
    el.scrollBy({ left: dir * cols * step, behavior: 'smooth' });
  };

  // Click-and-drag scrubbing.
  const drag = useRef({ active: false, startX: 0, startLeft: 0 });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = rowRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    drag.current = { active: true, startX: e.clientX, startLeft: el.scrollLeft };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = rowRef.current;
    if (!el || !drag.current.active) return;
    el.scrollLeft = drag.current.startLeft - (e.clientX - drag.current.startX);
  };

  const endDrag = () => {
    drag.current.active = false;
    rowRef.current?.classList.remove('is-dragging');
  };

  const onDragStart = () => {
    if (drag.current.active) rowRef.current?.classList.add('is-dragging');
  };

  return (
    <div className="scroll-row">
      <button
        type="button"
        className="shorts-nav shorts-nav-prev"
        onClick={() => page(-1)}
        disabled={atStart}
        aria-label={`Scroll ${label} left`}
      >
        ‹
      </button>
      <div
        className={`work-gallery ${className}`}
        ref={rowRef}
        onPointerDown={onPointerDown}
        onPointerMove={(e) => {
          onDragStart();
          onPointerMove(e);
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {children}
      </div>
      <button
        type="button"
        className="shorts-nav shorts-nav-next"
        onClick={() => page(1)}
        disabled={atEnd}
        aria-label={`Scroll ${label} right`}
      >
        ›
      </button>
    </div>
  );
}

// ---------- WorkSection (images) ----------
function WorkSection({
  title,
  images,
  isThumbnails,
  scrollAll = false,
  onOpenLightbox,
  scrollObserver,
}: {
  title: string;
  images: string[];
  isThumbnails?: boolean;
  scrollAll?: boolean;
  onOpenLightbox: (images: string[], index: number) => void;
  scrollObserver: IntersectionObserver;
}) {
  const [showAll, setShowAll] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    el.classList.add('scroll-fade-in');
    scrollObserver.observe(el);
    return () => scrollObserver.unobserve(el);
  }, [scrollObserver]);

  const visible = showAll ? images : images.slice(0, 3);
  const hidden = images.slice(3);

  const renderItem = (src: string, idx: number) => (
    <WorkItem
      key={src}
      src={src}
      alt={`${title} ${idx + 1}`}
      delay={(idx % 4) + 1}
      onClick={() => onOpenLightbox(images, idx)}
      scrollObserver={scrollObserver}
    />
  );

  return (
    <div
      // `work-section-<title>` gives each gallery a semantic hook (e.g.
      // `.work-section-logos` vs `.work-section-banners`) so their mobile
      // layouts can differ without depending on child order.
      className={`work-section${isThumbnails ? ' thumbnails-section' : ''} work-section-${title.toLowerCase().replace(/\s+/g, '-')}`}
      ref={sectionRef}
    >
      <h3 className="work-section-title">{title}</h3>
      {scrollAll ? (
        // Too many tiles to stack, so they ride one scrollable line.
        <ScrollRow className="thumbnails-gallery" count={images.length} label={title}>
          {images.map(renderItem)}
        </ScrollRow>
      ) : (
        <>
          {/* Images 4+ come from `visible` once `showAll` is set — rendering
              the `hidden` list here too duplicated every extra tile. */}
          <div className="work-gallery">{visible.map(renderItem)}</div>
          {!showAll && hidden.length > 0 && (
            <div className="view-more-container">
              <button className="contact-btn view-more-btn" onClick={() => setShowAll(true)}>
                View More
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function WorkItem({
  src,
  alt,
  delay,
  onClick,
  scrollObserver,
}: {
  src: string;
  alt: string;
  delay: number;
  onClick: () => void;
  scrollObserver: IntersectionObserver;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add('scroll-fade-in', `scroll-fade-in-delay-${delay}`);
    scrollObserver.observe(el);
    return () => scrollObserver.unobserve(el);
  }, [delay, scrollObserver]);

  return (
    <div className="work-item" ref={ref} onClick={onClick}>
      <FadeInImage src={src} alt={alt} className="work-image" loading="lazy" decoding="async" />
    </div>
  );
}

// ---------- Main App ----------
export default function App() {
  // Land on the Editor profile by default; the toggle switches to Web Developer.
  const [currentPortfolio, setCurrentPortfolio] = useState<'web' | 'video'>('video');
  const [isWeb, setIsWeb] = useState(false);
  const [contentVisible, setContentVisible] = useState(true);
  const [lightbox, setLightbox] = useState<LightboxState>({ images: [], index: 0, open: false });
  // Auto-play toggle for the Edited Videos gallery (on by default).
  const [videosAutoplay, setVideosAutoplay] = useState(true);
  // Dock nav: which section is currently in view, and how far the page has
  // scrolled (drives the progress hairline on the dock).
  const [activeSection, setActiveSection] = useState<string>('#home');
  const [navProgress, setNavProgress] = useState(0);

  // The "Ask me" chat (and the MQTT client behind it) is deferred until the
  // browser is idle, so its ~360 kB never competes with the hero image and the
  // first paint. It still appears on its own a moment after the page settles.
  const [chatReady, setChatReady] = useState(false);
  useEffect(() => {
    const idleWindow = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (idleWindow.requestIdleCallback) {
      const id = idleWindow.requestIdleCallback(() => setChatReady(true), { timeout: 2500 });
      return () => idleWindow.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setChatReady(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  // Sliding highlight for the profile switch. Position/size are measured from
  // the active button so the highlight glides between the two options instead
  // of jumping instantly.
  const switchOptionsRef = useRef<HTMLDivElement>(null);
  const editorOptionRef = useRef<HTMLButtonElement>(null);
  const webOptionRef = useRef<HTMLButtonElement>(null);
  const [switchThumb, setSwitchThumb] = useState({ left: 0, width: 0 });
  // Suppress the glide until the first measurement, so the highlight does not
  // animate in from the corner on first paint.
  const [thumbReady, setThumbReady] = useState(false);

  // Shared IntersectionObserver instance
  const observerRef = useRef<IntersectionObserver | null>(null);
  if (!observerRef.current) {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observerRef.current!.unobserve(entry.target);
          }
        });
      },
      // threshold 0 + a small negative bottom margin: reveal as soon as the
      // element's top enters the viewport. A non-zero threshold never fires for
      // sections taller than the viewport (the editor galleries are many
      // viewports tall), which left them stuck at opacity:0 (blank/black).
      { threshold: 0, rootMargin: '0px 0px -50px 0px' }
    );
  }
  const scrollObserver = observerRef.current!;

  // Observe static sections on mount
  useEffect(() => {
    const targets = document.querySelectorAll('.section, .section-title, .about-content, .contact-content');
    targets.forEach((el) => {
      el.classList.add('scroll-fade-in');
      scrollObserver.observe(el);
    });
  }, [scrollObserver]);

  // Observe skill cards whenever portfolio changes
  useEffect(() => {
    const timer = setTimeout(() => {
      document.querySelectorAll('.skill-card').forEach((card, index) => {
        card.classList.remove('visible');
        card.classList.add('scroll-fade-in', `scroll-fade-in-delay-${(index % 4) + 1}`);
        scrollObserver.observe(card);
      });
      document.querySelectorAll('.software-card').forEach((card, index) => {
        card.classList.remove('visible');
        card.classList.add('scroll-fade-in', `scroll-fade-in-delay-${(index % 4) + 1}`);
        scrollObserver.observe(card);
      });
      document.querySelectorAll('.contact-btn').forEach((btn, index) => {
        btn.classList.remove('visible');
        btn.classList.add('scroll-fade-in', `scroll-fade-in-delay-${(index % 3) + 1}`);
        scrollObserver.observe(btn);
      });
    }, 120);
    return () => clearTimeout(timer);
  }, [currentPortfolio, scrollObserver]);

  // Safety net: every element carrying `.scroll-fade-in` starts at opacity:0 and
  // is only revealed once it is observed. Some of them are created after mount
  // (web project cards, the video-mode "Softwares" section, the editor
  // galleries), and a fixed selector list missed them — so they stayed
  // invisible and the section looked blank/black. Re-scan the DOM on mount and
  // on every portfolio switch and observe anything not yet revealed.
  useEffect(() => {
    const timer = setTimeout(() => {
      document
        .querySelectorAll('.scroll-fade-in:not(.visible)')
        .forEach((el) => scrollObserver.observe(el));
    }, 150);
    return () => clearTimeout(timer);
  }, [currentPortfolio, scrollObserver]);

  // Handle title wrapping
  useEffect(() => {
    const heroTitle = document.getElementById('hero-title');
    if (!heroTitle) return;
    const update = () => {
      const isDesktop = window.matchMedia('(min-width: 769px)').matches;
      if (currentPortfolio === 'video' && isDesktop) {
        heroTitle.style.whiteSpace = 'nowrap';
        heroTitle.style.wordBreak = 'keep-all';
      } else {
        heroTitle.style.whiteSpace = '';
        heroTitle.style.wordBreak = '';
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [currentPortfolio]);

  // Keep the switch highlight aligned with the active option. A ResizeObserver
  // also re-measures on font load / width changes so the thumb never drifts.
  useEffect(() => {
    const wrap = switchOptionsRef.current;
    const btn = isWeb ? webOptionRef.current : editorOptionRef.current;
    if (!wrap || !btn) return;

    const update = () => {
      const wrapRect = wrap.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const borderLeft = parseFloat(getComputedStyle(wrap).borderLeftWidth) || 0;
      setSwitchThumb({
        left: btnRect.left - wrapRect.left - borderLeft,
        width: btnRect.width,
      });
    };

    update();
    const raf = requestAnimationFrame(() => setThumbReady(true));
    const ro = new ResizeObserver(update);
    ro.observe(wrap);
    ro.observe(btn);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [isWeb]);

  const handleToggle = (checked: boolean) => {
    setContentVisible(false);
    // Let the fade-out finish before swapping content, so the change reads as a
    // smooth cross-fade rather than an instant cut.
    setTimeout(() => {
      setIsWeb(!checked);
      setCurrentPortfolio(checked ? 'video' : 'web');
      setContentVisible(true);
    }, 300);
  };

  const openLightbox = useCallback((images: string[], index: number) => {
    setLightbox({ images, open: true, index });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox((lb) => ({ ...lb, open: false }));
  }, []);

  const navigateLightbox = useCallback((step: number) => {
    setLightbox((lb) => ({
      ...lb,
      index: (lb.index + step + lb.images.length) % lb.images.length,
    }));
  }, []);

  const scrollToVideos = () => {
    const el = document.getElementById('edited-videos');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // ---------- Projects dropdown in the dock (video categories) ----------
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const categoryNavRef = useRef<HTMLDivElement | null>(null);

  // Close the menu on an outside click or Escape, like any other dropdown.
  useEffect(() => {
    if (!categoryMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (categoryNavRef.current && !categoryNavRef.current.contains(e.target as Node)) {
        setCategoryMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCategoryMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [categoryMenuOpen]);

  /** Jump to one video category, switching to the Editor profile first when the
   *  visitor is on the Web Developer side (those blocks are not mounted there). */
  const jumpToCategory = useCallback((name: string) => {
    const id = categoryAnchorId(name);
    setCategoryMenuOpen(false);
    const scroll = () => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (currentPortfolio !== 'video') {
      setIsWeb(false);
      setCurrentPortfolio('video');
      // Let the profile swap render before measuring the target block.
      window.setTimeout(scroll, 360);
    } else {
      requestAnimationFrame(scroll);
    }
  }, [currentPortfolio]);

  // Track the in-view section and scroll progress for the sticky nav. Scroll
  // and resize are throttled to one update per animation frame.
  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setNavProgress(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0);

      // The section whose top has most recently crossed the upper third of the
      // viewport is the active one.
      const marker = window.innerHeight * 0.35;
      let current: string = NAV_ITEMS[0].href;
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.href.slice(1));
        if (el && el.getBoundingClientRect().top <= marker) current = item.href;
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const data = portfolioData[currentPortfolio];

  // The private owner inbox lives at #/inbox and swaps out the whole page.
  const [routeHash, setRouteHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onHash = () => setRouteHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  if (routeHash === '#/inbox')
    return (
      <Suspense fallback={null}>
        <AskInbox />
      </Suspense>
    );

  // Build contact links. LinkedIn belongs to the Web Developer profile only —
  // the Editor profile drops it. Fiverr and Freelancer were removed from both.
  const webContact = portfolioData.web.contact;
  const videoContact = portfolioData.video.contact;
  const mergedContact = {
    email: webContact.email || videoContact.email,
    linkedin: currentPortfolio === 'web' ? webContact.linkedin : undefined,
    github: 'github' in webContact ? webContact.github : undefined,
    instagram: webContact.instagram || videoContact.instagram,
  };

  const contactLinks = [
    { href: `mailto:${mergedContact.email}`, label: 'Email Me', external: false },
    mergedContact.linkedin ? { href: mergedContact.linkedin, label: 'LinkedIn', external: true } : null,
    mergedContact.github ? { href: mergedContact.github, label: 'GitHub', external: true } : null,
    mergedContact.instagram ? { href: mergedContact.instagram, label: 'Instagram', external: true } : null,
  ].filter(Boolean) as { href: string; label: string; external: boolean }[];

  // Logo images: reordered (original script moves first 3 to end)
  const logoImages = (() => {
    const logos = portfolioData.video.work.logos;
    if (logos.length > 3) return [...logos.slice(3), ...logos.slice(0, 3)];
    return logos;
  })();

  return (
    <>
      {/* Ambient layers (backdrop, custom cursor, click bubbles) */}
      <Backdrop />
      <CustomCursor />
      <ClickBubbles />
      <nav className="dock" aria-label="Main">
        {NAV_ITEMS.map((item) =>
          item.href === '#projects' ? (
            // Projects doubles as a dropdown: every video category opens right
            // here in the dock, so one tap lands on that category's videos.
            <div className="dock-category" key={item.href} ref={categoryNavRef}>
              <a
                href={item.href}
                className={`dock-item${activeSection === item.href ? ' is-active' : ''}`}
                aria-current={activeSection === item.href ? 'page' : undefined}
                aria-haspopup="true"
                aria-expanded={categoryMenuOpen}
                onClick={(e) => {
                  e.preventDefault();
                  // Only jump to the Projects heading when the visitor is not
                  // already inside that section — otherwise opening the menu
                  // from a category would yank them back to the top.
                  const projectsEl = document.getElementById('projects');
                  const marker = window.innerHeight * 0.4;
                  const insideProjects = projectsEl
                    ? projectsEl.getBoundingClientRect().top <= marker &&
                      projectsEl.getBoundingClientRect().bottom >= marker
                    : false;
                  if (!categoryMenuOpen && !insideProjects) {
                    projectsEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                  setCategoryMenuOpen((open) => !open);
                }}
              >
                <span className="dock-dot" aria-hidden="true" />
                <span className="dock-label">{item.label}</span>
                <svg
                  className={`dock-caret${categoryMenuOpen ? ' is-open' : ''}`}
                  viewBox="0 0 12 8"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M1.4 1.7 6 6.3l4.6-4.6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>

              {categoryMenuOpen && (
                <div className="dock-menu" role="menu" aria-label="Video categories">
                  <p className="dock-menu-title">Jump to a category</p>
                  <ul className="dock-menu-list">
                    {portfolioData.video.work.videoCategories.map((cat) => (
                      <li key={cat.name}>
                        <button
                          type="button"
                          role="menuitem"
                          className="dock-menu-item"
                          onClick={() => jumpToCategory(cat.name)}
                        >
                          <span className="dock-menu-dot" aria-hidden="true" />
                          <span className="dock-menu-text">{cat.name}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <a
              key={item.href}
              href={item.href}
              className={`dock-item${activeSection === item.href ? ' is-active' : ''}`}
              aria-current={activeSection === item.href ? 'page' : undefined}
              aria-label={item.label}
              onClick={(e) => handleNavClick(e, item.href)}
            >
              <span className="dock-dot" aria-hidden="true" />
              <span className="dock-label">{item.label}</span>
            </a>
          ),
        )}
        <span
          className="dock-progress"
          aria-hidden="true"
          style={{ transform: `scaleX(${navProgress})` }}
        />
      </nav>

      <div className="container" id="main-container">
        {/* Hero */}
        <section id="home" className="hero">
          <div className="profile-container">
            {/* Bat-signal: the emblem sits behind the portrait, so only the
                wings spread out past the photo. */}
            <BatEmblem className="hero-bat" />
            <div className="profile-image-wrapper">
              <img
                src={'/media/icons/tech-profile-pic.webp'}
                alt="Web Developer Profile"
                className={`profile-image${isWeb ? ' active' : ''}`}
                id="profile-web"
                decoding="async"
              />
              <img
                src={'/media/icons/editor-profile-pic.webp'}
                alt="Editor Profile"
                className={`profile-image${!isWeb ? ' active' : ''}`}
                id="profile-video"
                decoding="async"
              />
            </div>
            <div className="shashank-signature-name">Shashank Vishwakarma</div>
            {/* No switch: the two profiles are tapped directly and the active
                one is highlighted. handleToggle(true) selects the Editor,
                handleToggle(false) the Web Developer. */}
            <div className="profile-switch">
              <span className="profile-switch-hint">Click to switch between profile</span>
              <div className="profile-switch-options" ref={switchOptionsRef}>
                <span
                  className="profile-switch-thumb"
                  aria-hidden="true"
                  style={{
                    left: switchThumb.left,
                    width: switchThumb.width,
                    transition: thumbReady ? undefined : 'none',
                  }}
                />
                <button
                  ref={editorOptionRef}
                  type="button"
                  className={`profile-switch-option${!isWeb ? ' is-active' : ''}`}
                  aria-pressed={!isWeb}
                  onClick={() => handleToggle(true)}
                >
                  Video Editor
                </button>
                <button
                  ref={webOptionRef}
                  type="button"
                  className={`profile-switch-option${isWeb ? ' is-active' : ''}`}
                  aria-pressed={isWeb}
                  onClick={() => handleToggle(false)}
                >
                  Web Developer
                </button>
              </div>
            </div>
          </div>
          <div
            className="hero-content"
            style={{ opacity: contentVisible ? 1 : 0, transform: contentVisible ? 'none' : 'translateY(10px)', transition: 'opacity 0.3s ease, transform 0.3s ease' }}
          >
            <h1
              className="hero-title"
              id="hero-title"
            >
              {data.title}
            </h1>
            <p className="hero-subtitle" id="hero-subtitle">
              {data.subtitle}
            </p>
            {/* One clear next step above the fold. The Editor side offers the
                two things a client wants first (see the work, get in touch);
                the Web Developer side keeps its Resume button. */}
            <div className="hero-actions" id="hero-actions">
              {currentPortfolio === 'web' ? (
                <a
                  href={'/Shashank_Resume.pdf'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-btn hero-action-btn"
                >
                  Resume
                </a>
              ) : (
                <>
                  <a
                    href={`mailto:${portfolioData.video.contact.email}?subject=${encodeURIComponent('Project enquiry')}`}
                    className="contact-btn hero-action-btn hero-action-btn--primary"
                  >
                    Hire me
                  </a>
                  <button
                    type="button"
                    className="contact-btn hero-action-btn"
                    onClick={scrollToVideos}
                  >
                    Watch my edits
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="section">
          <h2 className="section-title">About Me</h2>
          <div
            className="about-content"
            style={{ opacity: contentVisible ? 1 : 0, transform: contentVisible ? 'none' : 'translateY(10px)', transition: 'opacity 0.3s ease, transform 0.3s ease' }}
          >
            <p>{data.about}</p>
            {/* Experience badge with the Editor Resume beside it, kept
                separate from the paragraph so it reads as a standout
                credential rather than more body copy. Shown for the Editor
                profile only — not the Web Developer one. */}
            {currentPortfolio === 'video' && (
              <div className="about-experience-row">
                <div className="about-experience">
                  <span className="about-experience-icon" aria-hidden="true">
                    🏆
                  </span>
                  <span className="about-experience-text">
                    <strong>3+ Years</strong> of Experience
                  </span>
                </div>
                <a
                  href={'/Editor_Shashank_Resume.pdf'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-btn about-resume-btn"
                >
                  Resume
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="section">
          <h2 className="section-title">Skills</h2>
          <div
            className="skills-container"
            id="skills-container"
            style={{ opacity: contentVisible ? 1 : 0, transform: contentVisible ? 'none' : 'translateY(10px)', transition: 'opacity 0.3s ease, transform 0.3s ease' }}
          >
            {data.skills.map((skill) => {
              const isClickable = 'clickable' in skill && skill.clickable;
              return (
                <div
                  key={skill.title}
                  className={`skill-card${isClickable ? ' clickable-skill' : ''}`}
                  onClick={isClickable ? scrollToVideos : undefined}
                  title={isClickable ? 'See my video edits' : undefined}
                >
                  <div className="skill-icon">{skill.icon}</div>
                  <h3>{skill.title}</h3>
                  <p>{skill.description}</p>
                  {isClickable && <span className="skill-cta">See my edits ↓</span>}
                </div>
              );
            })}
          </div>
        </section>

        {/* Software (video mode only) */}
        {currentPortfolio === 'video' && (
          <section className="section scroll-fade-in" id="software">
            <h2 className="section-title">Softwares I Use</h2>
            <div className="software-container">
              {softwareItems.map((it) => (
                <div key={it.key} className="software-card">
                  {it.icon ? (
                    <div className="software-logo">
                      <img src={it.icon} alt={`${it.name} logo`} className="software-logo-img" decoding="async" />
                    </div>
                  ) : (
                    <div className={`software-logo software-${it.key}`}>{it.label}</div>
                  )}
                  <div className="software-name">{it.name}</div>
                  {it.note && <div className="software-note">{it.note}</div>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Projects (web). The editor profile has no "My Work" heading —
            "Edited Videos" is the only title above the gallery. */}
        <section id="projects" className="section">
          {currentPortfolio === 'web' && (
            <h2 className="section-title" id="projects-title">
              Projects
            </h2>
          )}

          {/* Featured hero project: one full-width card above the two project
              cards, which stay in their own grid below. The whole card opens
              the live app in a new tab; the GitHub link sits inside it. */}
          {currentPortfolio === 'web' && (
            <div
              className="featured-project scroll-fade-in"
              role="link"
              tabIndex={0}
              aria-label={`Open ${portfolioData.web.featuredProject.name} live website in a new tab`}
              onClick={() =>
                window.open(portfolioData.web.featuredProject.link, '_blank', 'noopener,noreferrer')
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  window.open(portfolioData.web.featuredProject.link, '_blank', 'noopener,noreferrer');
                }
              }}
            >
              <div className="featured-project-head">
                <span className="featured-badge">★ Featured Project</span>
              </div>

              <img
                className="featured-banner"
                src={portfolioData.web.featuredProject.image}
                alt={`${portfolioData.web.featuredProject.name} logo`}
                loading="lazy"
                decoding="async"
              />

              <div className="featured-project-grid">
                <div className="featured-main">
                  <h3 className="featured-name">{portfolioData.web.featuredProject.name}</h3>
                  <p className="featured-tagline">{portfolioData.web.featuredProject.tagline}</p>
                  <p className="featured-desc">{portfolioData.web.featuredProject.description}</p>
                  <ul className="featured-highlights">
                    {portfolioData.web.featuredProject.highlights.map((h, hi) => (
                      <li key={hi}>{h}</li>
                    ))}
                  </ul>
                  <div className="tech-stack featured-stack">
                    {portfolioData.web.featuredProject.techStack.map((tech) => (
                      <span key={tech} className="tech-badge">{tech}</span>
                    ))}
                  </div>
                </div>

                <aside className="featured-side">
                  <div className="featured-fact">
                    <span className="featured-fact-label">Role</span>
                    <span className="featured-fact-value">{portfolioData.web.featuredProject.role}</span>
                  </div>
                  <div className="featured-fact">
                    <span className="featured-fact-label">Built for</span>
                    <span className="featured-fact-value">{portfolioData.web.featuredProject.builtFor}</span>
                  </div>
                  <div className="featured-stats">
                    <div className="featured-stat">
                      <strong>14</strong>
                      <span>modules</span>
                    </div>
                    <div className="featured-stat">
                      <strong>3</strong>
                      <span>money modes</span>
                    </div>
                    <div className="featured-stat">
                      <strong>30</strong>
                      <span>day future lens</span>
                    </div>
                  </div>
                  <span className="featured-cta">Visit live app →</span>
                  <a
                    className="featured-repo"
                    href={portfolioData.web.featuredProject.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                  >
                    GitHub repo ↗
                  </a>
                </aside>
              </div>
            </div>
          )}
          <div
            className={`projects-container${currentPortfolio === 'video' ? ' editor-layout' : ''}`}
            id="projects-container"
            style={{ opacity: contentVisible ? 1 : 0, transform: contentVisible ? 'none' : 'translateY(10px)', transition: 'opacity 0.3s ease, transform 0.3s ease' }}
          >
            {currentPortfolio === 'web' && portfolioData.web.projects.map((project, i) => (
              <div
                key={project.name}
                className={`project-card web-project-card scroll-fade-in scroll-fade-in-delay-${(i % 3) + 1}`}
              >
                <a href={project.link} target="_blank" rel="noopener noreferrer" className="project-link">
                  <div className="project-image-wrapper">
                    <FadeInImage
                      src={project.image}
                      alt={project.name}
                      className="project-image"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="project-overlay">
                      <span className="project-link-text">Visit Website →</span>
                    </div>
                  </div>
                  <div className="project-info">
                    <div className="project-header">
                      <h3 className="project-name">{project.name}</h3>
                      {project.techStack && (
                        <div className="tech-stack">
                          {project.techStack.map((tech) => (
                            <span key={tech} className="tech-badge">{tech}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <p className="project-description">{project.description}</p>
                    {project.details.length > 0 && (
                      <ul className="project-details">
                        {project.details.map((d, di) => <li key={di}>{d}</li>)}
                      </ul>
                    )}
                  </div>
                </a>
              </div>
            ))}

            {currentPortfolio === 'video' && (
              <>
                {/* Edited Videos (first so the newest edits lead the work showcase) */}
                <div id="edited-videos" className="work-section videos-section">
                  <div className="section-strip" aria-hidden="true" />
                  <h3 className="work-section-title">Edited Videos</h3>
                  <div className="videos-toolbar">
                    <button
                      type="button"
                      className={`autoplay-toggle${videosAutoplay ? ' autoplay-toggle--on' : ''}`}
                      onClick={() => setVideosAutoplay((v) => !v)}
                      aria-pressed={videosAutoplay}
                      title={videosAutoplay ? 'Turn auto-play off' : 'Turn auto-play on'}
                    >
                      <span className="autoplay-toggle-dot" />
                      Auto-play {videosAutoplay ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  {portfolioData.video.work.videoCategories.map((cat) => (
                    <div key={cat.name} className="video-category" id={categoryAnchorId(cat.name)}>
                      <h4 className="video-category-title">{cat.name}</h4>
                      {cat.isShort ? (
                        <ScrollRow
                          // A category with fewer cards than the desktop row's
                          // five slots (Motion Design Edits has four) widens the
                          // gaps between its cards to fill the rest of the row,
                          // instead of leaving dead space on the right.
                          className={`shorts-gallery${cat.ids.length < 5 ? ' shorts-gallery-fill' : ''}`}
                          count={cat.ids.length}
                          label={cat.name}
                        >
                          {cat.ids.map((id) => (
                            <VideoCard key={id} videoId={id} isShort autoplay={videosAutoplay} />
                          ))}
                        </ScrollRow>
                      ) : (
                        <div className="work-gallery">
                          {cat.ids.map((id) => (
                            <VideoCard key={id} videoId={id} isShort={false} autoplay={videosAutoplay} />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Graphics work sits below the video categories, under the
                    "Advance level edit" block, in this order: Logos + Banners,
                    then Thumbnails. */}
                <div className="work-sections-row">
                  <WorkSection
                    title="Logos"
                    images={logoImages}
                    onOpenLightbox={openLightbox}
                    scrollObserver={scrollObserver}
                  />
                  <WorkSection
                    title="Banners"
                    images={portfolioData.video.work.banners}
                    onOpenLightbox={openLightbox}
                    scrollObserver={scrollObserver}
                  />
                </div>

                <WorkSection
                  title="Thumbnails"
                  images={portfolioData.video.work.thumbnails}
                  isThumbnails
                  scrollAll
                  onOpenLightbox={openLightbox}
                  scrollObserver={scrollObserver}
                />
              </>
            )}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="section">
          <h2 className="section-title">Get In Touch</h2>
          <div className="contact-content">
            <p>Feel free to reach out for collaborations or inquiries!</p>
            <div className="contact-buttons">
              {contactLinks.map((link) => {
                const icon = iconMap[link.label];
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="contact-btn contact-btn-icon"
                  >
                    {icon && <img src={icon} alt={link.label} className="contact-icon" loading="lazy" decoding="async" />}
                    <span>{link.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Private two-way inbox: visitors ask, Shashank replies from
              #/inbox, and only his device holds the key that reads them. */}
          <Suspense fallback={null}>
            {chatReady && <AskMe />}
          </Suspense>
        </section>

        {/* Footer */}
        <footer className="footer">
          <BatEmblem className="footer-bat" />
          <p>&copy; 2025 Shashank Vishwakarma. All rights reserved.</p>
        </footer>
      </div>

      {/* Lightbox */}
      <Lightbox state={lightbox} onClose={closeLightbox} onNavigate={navigateLightbox} />
    </>
  );
}
