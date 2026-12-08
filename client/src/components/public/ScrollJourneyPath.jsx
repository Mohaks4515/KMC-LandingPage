import { useEffect, useRef } from 'react';

const VB_W = 1200;
const VB_H = 5400;
const START_SVG_Y = 48;
const END_SVG_Y = 5290;

// Starts at the top of Hero (y=48) and zig-zags monotonically down to #contact (y=5290)
const ZIGZAG_PATH = [
  'M 640 48',
  'C 1080 170, 1130 430, 590 590',
  'C 90 740, 90 1080, 610 1250',
  'C 1110 1420, 1110 1760, 580 1940',
  'C 90 2120, 95 2460, 620 2650',
  'C 1110 2840, 1105 3180, 580 3370',
  'C 95 3560, 95 3900, 620 4090',
  'C 1100 4280, 1080 4680, 600 4940',
  'L 600 5290',
].join(' ');

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Binary search path arc-length at desired SVG Y (all segments descend monotonically in Y)
function findLengthAtY(pathEl, totalLen, targetY) {
  let lo = 0;
  let hi = totalLen;
  for (let i = 0; i < 16; i += 1) {
    const mid = (lo + hi) * 0.5;
    if (pathEl.getPointAtLength(mid).y < targetY) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) * 0.5;
}

/**
 * Full-page zig-zag journey path starting at the top of Hero (#home)
 * and gliding down to the Contact & Enquiry Form (#contact).
 * Locks vertical tracking to the active viewport band so fast scrolling never leaves the plane behind.
 */
export function ScrollJourneyPath() {
  const wrapperRef = useRef(null);
  const activePathRef = useRef(null);
  const planeRef = useRef(null);

  useEffect(() => {
    let rafId = 0;
    let currentLen = 0;
    let initialized = false;

    const getTargetLength = (pathEl, wrapEl, totalLen) => {
      const rect = wrapEl.getBoundingClientRect();
      if (rect.height <= 0) return 0;

      const vh = window.innerHeight || 800;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const pageProgress = Math.max(0, Math.min(1, scrollY / maxScroll));

      const startLocalY = (START_SVG_Y / VB_H) * rect.height;
      const endLocalY = (END_SVG_Y / VB_H) * rect.height;
      // Keep the plane anchored around 42% viewport height so fast scrolls stay synced in view
      const viewportFocusLocalY = vh * 0.42 - rect.top;

      const topBlend = smoothstep(0, 0.08, pageProgress);
      const bottomBlend = smoothstep(0.88, 1.0, pageProgress);

      let desiredLocalY = startLocalY + (viewportFocusLocalY - startLocalY) * topBlend;
      desiredLocalY += (endLocalY - desiredLocalY) * bottomBlend;
      desiredLocalY = Math.max(startLocalY, Math.min(endLocalY, desiredLocalY));

      const targetSvgY = Math.max(
        START_SVG_Y,
        Math.min(END_SVG_Y, (desiredLocalY / rect.height) * VB_H)
      );
      return findLengthAtY(pathEl, totalLen, targetSvgY);
    };

    const renderAtLength = (pathEl, planeEl, wrapEl, totalLen, len) => {
      const safeLen = Math.max(2, Math.min(totalLen, len));
      pathEl.style.strokeDasharray = `${totalLen}`;
      pathEl.style.strokeDashoffset = `${Math.max(0, totalLen - safeLen)}`;

      const pt = pathEl.getPointAtLength(safeLen);
      const prevPt = pathEl.getPointAtLength(Math.max(0, safeLen - 6));
      const nextPt = pathEl.getPointAtLength(Math.min(totalLen, safeLen + 6));

      const rect = wrapEl.getBoundingClientRect();
      const scaleX = rect.width / VB_W || 1;
      const scaleY = rect.height / VB_H || 1;

      const dx = (nextPt.x - prevPt.x) * scaleX;
      const dy = (nextPt.y - prevPt.y) * scaleY;
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

      planeEl.style.left = `${(pt.x / VB_W) * 100}%`;
      planeEl.style.top = `${(pt.y / VB_H) * 100}%`;
      planeEl.style.transform = `translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg)`;
    };

    const tick = () => {
      rafId = 0;
      const pathEl = activePathRef.current;
      const planeEl = planeRef.current;
      const wrapEl = wrapperRef.current;
      if (!pathEl || !planeEl || !wrapEl) return;

      const totalLen = pathEl.getTotalLength();
      if (!totalLen) return;

      const targetLen = getTargetLength(pathEl, wrapEl, totalLen);

      if (!initialized) {
        currentLen = targetLen;
        initialized = true;
      } else {
        const diff = targetLen - currentLen;
        if (Math.abs(diff) <= 0.75) {
          currentLen = targetLen;
        } else {
          // Responsive catch-up (~60-120ms settle) eliminates spring lag behind fast wheel scrolling
          currentLen += diff * 0.45;
          rafId = requestAnimationFrame(tick);
        }
      }

      renderAtLength(pathEl, planeEl, wrapEl, totalLen, currentLen);
    };

    const scheduleTick = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    scheduleTick();
    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick, { passive: true });

    const ro =
      typeof ResizeObserver !== 'undefined' && wrapperRef.current
        ? new ResizeObserver(scheduleTick)
        : null;
    if (ro && wrapperRef.current) ro.observe(wrapperRef.current);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', scheduleTick);
      if (ro) ro.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[4] overflow-hidden opacity-75 sm:opacity-100"
    >
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        className="h-full w-full"
        fill="none"
      >
        <defs>
          <linearGradient id="kmc-zigzag-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E09F3E" />
            <stop offset="30%" stopColor="#0D9488" />
            <stop offset="65%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#E09F3E" />
          </linearGradient>
        </defs>

        {/* Subtle dashed guide rail */}
        <path
          d={ZIGZAG_PATH}
          stroke="#0D9488"
          strokeOpacity="0.18"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
          strokeDasharray="8 10"
          strokeLinecap="round"
        />

        {/* Scroll-drawn gradient path synchronized to the Paper Plane */}
        <path
          ref={activePathRef}
          d={ZIGZAG_PATH}
          stroke="url(#kmc-zigzag-grad)"
          strokeWidth="3.5"
          strokeOpacity="0.9"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
        />
      </svg>

      {/* Hand-crafted Top-Down Airplane Doodle */}
      <div
        ref={planeRef}
        className="absolute drop-shadow-[0_10px_18px_rgba(9,30,44,0.24)] will-change-[left,top,transform]"
        style={{
          left: '53.3%',
          top: '0.9%',
          transform: 'translate(-50%, -50%) rotate(22deg)',
        }}
      >
        <svg viewBox="0 0 80 80" className="h-11 w-11 sm:h-14 sm:w-14 lg:h-[72px] lg:w-[72px]" fill="none">
          {/* Soft golden compass halo behind airplane */}
          <circle cx="40" cy="40" r="30" fill="#E09F3E" fillOpacity="0.13" />

          {/* Subtle doodle contrail wisps behind tail */}
          <path
            d="M4 34C8 34 10 35 13 35M3 46C7 46 10 45 13 45"
            stroke="#0D9488"
            strokeOpacity="0.55"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="3 3"
          />

          {/* Swept main wings (doodle ink + crisp white fill + teal leading accent) */}
          <path
            d="M47 34.5L26 9.5C24.5 8 22 8.5 21.5 10.5L20 15.5L32.5 35.5"
            fill="#FFFFFF"
            stroke="#091E2C"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M47 45.5L26 70.5C24.5 72 22 71.5 21.5 69.5L20 64.5L32.5 44.5"
            fill="#F0FDFA"
            stroke="#091E2C"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Twin wing-mounted jet engines */}
          <rect
            x="31"
            y="21"
            width="9"
            height="4.8"
            rx="2.4"
            fill="#E09F3E"
            stroke="#091E2C"
            strokeWidth="1.6"
          />
          <rect
            x="31"
            y="54.2"
            width="9"
            height="4.8"
            rx="2.4"
            fill="#E09F3E"
            stroke="#091E2C"
            strokeWidth="1.6"
          />

          {/* Wingtip doodle stripes */}
          <path
            d="M23.5 12.5L26.5 15.5M23.5 67.5L26.5 64.5"
            stroke="#0D9488"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Rear horizontal tail stabilizers */}
          <path
            d="M21 36L11.5 25.5C10.5 24.5 9 25 8.8 26.5L13 37.5"
            fill="#CCFBF1"
            stroke="#091E2C"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M21 44L11.5 54.5C10.5 55.5 9 55 8.8 53.5L13 42.5"
            fill="#CCFBF1"
            stroke="#091E2C"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Sleek airplane fuselage */}
          <path
            d="M11 40C11 36.8 18 34.5 28 34.5H54C63 34.5 72 37.2 72 40C72 42.8 63 45.5 54 45.5H28C18 45.5 11 43.2 11 40Z"
            fill="#FFFFFF"
            stroke="#091E2C"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          {/* Cockpit windshield doodle */}
          <path
            d="M59 36.6C62.5 37.3 65.5 38.5 66.2 40C65.5 41.5 62.5 42.7 59 43.4C58.2 41.2 58.2 38.8 59 36.6Z"
            fill="#0D9488"
            stroke="#091E2C"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Cabin windows along fuselage */}
          <circle cx="30" cy="40" r="1.25" fill="#091E2C" />
          <circle cx="36" cy="40" r="1.25" fill="#091E2C" />
          <circle cx="42" cy="40" r="1.25" fill="#091E2C" />
          <circle cx="48" cy="40" r="1.25" fill="#091E2C" />
          <circle cx="53.5" cy="40" r="1.25" fill="#091E2C" />

          {/* Doodle tail fin ridge */}
          <path
            d="M12.5 40H21.5"
            stroke="#E09F3E"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
