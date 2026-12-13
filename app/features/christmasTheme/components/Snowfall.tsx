import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { themeAttribute } from '../ChristmasThemeScript';

/**
 * Put this below the top of a page (like the character name and tabs) to let
 * snow fall over everything above it. Below it, and on pages without it, snow
 * only falls in the side gutters, so it never drifts over frame data.
 */
export const SnowAreaEnd = () => <div data-snow-area-end="" />;

// Matches the max-w-5xl of ContentContainer
const contentMaxWidthRem = 64;
const fadeDistance = 24;

type SnowBounds = { contentLeft: number; contentRight: number; stopY: number };

const getSnowBounds = (): SnowBounds => {
  const width = document.documentElement.clientWidth;
  const rootFontSize = Number.parseFloat(
    getComputedStyle(document.documentElement).fontSize,
  );
  const contentWidth = Math.min(width, contentMaxWidthRem * rootFontSize);
  const snowAreaEnd = document.querySelector('[data-snow-area-end]');
  return {
    contentLeft: (width - contentWidth) / 2,
    contentRight: (width + contentWidth) / 2,
    stopY: snowAreaEnd?.getBoundingClientRect().top ?? 0,
  };
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 1 in a gutter or above the snow area, 0 over content, faded in between */
const getVisibility = (x: number, y: number, bounds: SnowBounds) =>
  clamp01(
    Math.max(
      (bounds.contentLeft - x) / fadeDistance,
      (x - bounds.contentRight) / fadeDistance,
      (bounds.stopY - y) / fadeDistance,
    ),
  );

type Flake = { x: number; y: number; r: number; speed: number; drift: number };

const createFlake = (width: number, height: number, y?: number): Flake => ({
  x: Math.random() * width,
  y: y ?? Math.random() * height,
  r: 1 + Math.random() * 2.2,
  speed: 0.3 + Math.random() * 0.8,
  drift: Math.random() * Math.PI * 2,
});

/**
 * Snow on the page background. On the front page it falls everywhere behind
 * the content. On other pages it only falls in the side gutters and over the
 * top of the page (see SnowAreaEnd). It never takes clicks and only runs while the
 * theme is on, the tab is visible and the visitor has not asked for reduced
 * motion.
 */
export const Snowfall = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isFrontPage = useLocation().pathname === '/';
  const isFrontPageRef = useRef(isFrontPage);
  isFrontPageRef.current = isFrontPage;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let flakes: Flake[] = [];
    let frame = 0;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * ratio;
      canvas.height = window.innerHeight * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.round(
        Math.min(50, (window.innerWidth * window.innerHeight) / 20000),
      );
      flakes = Array.from({ length: count }, () =>
        createFlake(window.innerWidth, window.innerHeight),
      );
    };

    const draw = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      context.clearRect(0, 0, width, height);
      context.fillStyle = 'rgba(255, 255, 255, 0.4)';
      const bounds = isFrontPageRef.current ? null : getSnowBounds();
      for (const flake of flakes) {
        flake.y += flake.speed;
        flake.drift += 0.01;
        flake.x += Math.sin(flake.drift) * 0.3;
        if (flake.y > height + 5) {
          Object.assign(flake, createFlake(width, height, -5));
        }
        const visibility = bounds ? getVisibility(flake.x, flake.y, bounds) : 1;
        if (visibility === 0) continue;
        context.globalAlpha = visibility;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      context.clearRect(0, 0, canvas.width, canvas.height);
    };

    const update = () => {
      const shouldRun =
        root.hasAttribute(themeAttribute) &&
        !reducedMotion.matches &&
        document.visibilityState === 'visible';
      if (shouldRun && !frame) {
        resize();
        frame = requestAnimationFrame(draw);
      } else if (!shouldRun && frame) {
        stop();
      }
    };

    const onResize = () => {
      if (frame) resize();
    };

    const observer = new MutationObserver(update);
    observer.observe(root, { attributeFilter: [themeAttribute] });
    reducedMotion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('resize', onResize);
    update();

    return () => {
      stop();
      observer.disconnect();
      reducedMotion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
};
