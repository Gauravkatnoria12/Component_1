import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useScroll, useTransform } from "framer-motion";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/**
 * 21 verified cute animal photos for the 7x5 GSAP scroll-reveal grid.
 */
const GSAP_ANIMAL_IMAGES = [
  "https://cdn2.thecatapi.com/images/a43.jpg",
  "https://images.dog.ceo/breeds/pembroke/n02113023_1785.jpg",
  "https://randomfox.ca/images/122.jpg",
  "https://images.dog.ceo/breeds/samoyed/n02111889_1340.jpg",
  "https://cdn2.thecatapi.com/images/b5p.jpg",
  "https://images.dog.ceo/breeds/pomeranian/n02112018_4206.jpg",
  "https://images.dog.ceo/breeds/shiba/shiba-4.jpg",
  "https://images.dog.ceo/breeds/retriever-golden/n02099601_5857.jpg",
  "https://cdn2.thecatapi.com/images/MjA1NjAyNw.jpg",
  "https://images.dog.ceo/breeds/pug/n02110958_14647.jpg",
  "https://images.dog.ceo/breeds/beagle/n02088364_14095.jpg",
  "https://cdn2.thecatapi.com/images/3g0.jpg",
  "https://images.dog.ceo/breeds/pembroke/n02113023_631.jpg",
  "https://randomfox.ca/images/98.jpg",
  "https://cdn2.thecatapi.com/images/e56.jpg",
  "https://images.dog.ceo/breeds/samoyed/n02111889_2186.jpg",
  "https://images.dog.ceo/breeds/pomeranian/n02112018_2154.jpg",
  "https://cdn2.thecatapi.com/images/1cl.jpg",
  "https://images.dog.ceo/breeds/shiba/shiba-1.jpg",
  "https://images.dog.ceo/breeds/retriever-golden/n02099601_1743.jpg",
  "https://cdn2.thecatapi.com/images/cen.jpg",
];

/**
 * 20 verified cute animal photos for the 5x4 3D perspective scroll-reveal grid.
 */
const MOTION_ANIMAL_IMAGES = [
  "https://images.dog.ceo/breeds/pembroke/n02113023_6269.jpg",
  "https://cdn2.thecatapi.com/images/wgoLPWPZQ.jpg",
  "https://images.dog.ceo/breeds/samoyed/n02111889_4159.jpg",
  "https://cdn2.thecatapi.com/images/MTY2OTE3MA.jpg",
  "https://images.dog.ceo/breeds/pomeranian/pomeranian_black_006.jpg",
  "https://cdn2.thecatapi.com/images/GAmy2bg8G.jpg",
  "https://images.dog.ceo/breeds/shiba/shiba-13.jpg",
  "https://cdn2.thecatapi.com/images/MTkyMzMzMQ.jpg",
  "https://images.dog.ceo/breeds/retriever-golden/n02099601_7803.jpg",
  "https://cdn2.thecatapi.com/images/8r0.jpg",
  "https://images.dog.ceo/breeds/pug/n02110958_15014.jpg",
  "https://cdn2.thecatapi.com/images/aB3eTwbRQ.jpg",
  "https://images.dog.ceo/breeds/beagle/n02088364_11231.jpg",
  "https://cdn2.thecatapi.com/images/eft.jpg",
  "https://cdn2.thecatapi.com/images/9v.jpg",
  "https://cdn2.thecatapi.com/images/40n.jpg",
  "https://cdn2.thecatapi.com/images/MTc0OTIyNA.jpg",
  "https://cdn2.thecatapi.com/images/ddc.jpg",
  "https://cdn2.thecatapi.com/images/a9r.jpg",
  "https://cdn2.thecatapi.com/images/5ju.jpg",
];

/**
 * Deterministic pseudo-random helper in [0, 1) so each tile keeps consistent
 * 3D transform parameters across renders without hydration mismatches.
 */
function seededValue(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const MOTION_TILE_CONFIGS = MOTION_ANIMAL_IMAGES.map((src, index) => {
  const r1 = seededValue(index + 1);
  const r2 = seededValue(index + 21);
  const r3 = seededValue(index + 41);
  const r4 = seededValue(index + 61);

  const initialZ = -(150 + Math.round(r1 * 260)); // -150px to -410px
  const initialY = 550 + Math.round(r2 * 900); // +550px to +1450px
  const initialRotateX = Math.round((initialZ / 10) * 10) / 10; // -15deg to -41deg
  const initialOpacity = Number((0.28 + r3 * 0.28).toFixed(2)); // 0.28 to 0.56
  const startOffset = Number((r4 * 0.14).toFixed(2));
  const endOffset = Number((0.84 + r1 * 0.16).toFixed(2));

  return {
    src,
    initialY,
    initialZ,
    initialRotateX,
    initialOpacity,
    startOffset,
    endOffset,
  };
});

/**
 * Shared floating section label with downward fading hairline indicator.
 */
function SectionHeading({ label }) {
  return (
    <div className="pointer-events-none absolute left-1/2 top-[5.5rem] z-10 grid -translate-x-1/2 content-start justify-items-center gap-6 text-center">
      <span className="relative max-w-[12ch] text-xs uppercase leading-tight opacity-40 after:absolute after:left-1/2 after:top-full after:h-16 after:w-px after:bg-gradient-to-b after:from-[#09090b] after:to-[#fafafa] after:content-['']">
        {label}
      </span>
    </div>
  );
}

/**
 * Variant 1: 7x5 GSAP ScrollTrigger grid reveal forming a center-apex pyramid
 * that flattens smoothly into aligned rows as the user scrolls.
 */
export function WithGsap() {
  const gridRef = useRef(null);

  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const ctx = gsap.context(() => {
      const items = gridEl.querySelectorAll(".grid-full-item");

      gsap.fromTo(
        items,
        {
          yPercent: (index) => {
            const col = index % 7;
            const distFromCenter = Math.abs(col - 3);
            return 200 + distFromCenter * 215;
          },
          opacity: (index) => {
            const col = index % 7;
            const distFromCenter = Math.abs(col - 3);
            return 0.55 - distFromCenter * 0.48;
          },
        },
        {
          yPercent: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: gridEl,
            start: "top bottom",
            end: "bottom center",
            scrub: true,
          },
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="relative w-full overflow-hidden">
      <SectionHeading label="Scroll effect with GSAP" />
      <div
        ref={gridRef}
        className="my-[10vh] grid aspect-[1.5] h-auto w-full grid-cols-7 grid-rows-5 gap-4 p-4"
      >
        {GSAP_ANIMAL_IMAGES.map((src, index) => (
          <figure
            key={src + index}
            className="grid-full-item relative z-10"
            style={{ perspective: "800px", willChange: "transform" }}
          >
            <div
              role="img"
              aria-label={`Cute animal ${index + 1}`}
              className="grid-item-img h-full w-full rounded bg-cover bg-center [backface-visibility:hidden]"
              style={{ backgroundImage: `url(${src})` }}
            />
          </figure>
        ))}
      </div>
    </section>
  );
}

/**
 * Single 3D animated image tile driven by Framer Motion's scrollYProgress.
 */
function MotionGridTile({ config, index, scrollYProgress }) {
  const y = useTransform(
    scrollYProgress,
    [config.startOffset, config.endOffset],
    [config.initialY, 0]
  );
  const z = useTransform(
    scrollYProgress,
    [config.startOffset, config.endOffset],
    [config.initialZ, 0]
  );
  const rotateX = useTransform(
    scrollYProgress,
    [config.startOffset, config.endOffset],
    [config.initialRotateX, 0]
  );
  const opacity = useTransform(
    scrollYProgress,
    [config.startOffset, config.endOffset],
    [config.initialOpacity, 1]
  );

  return (
    <motion.img
      src={config.src}
      alt={`Cute animal tile ${index + 1}`}
      loading="lazy"
      className="h-full w-full object-cover"
      style={{
        y,
        z,
        rotateX,
        opacity,
        willChange: "transform, opacity",
      }}
    />
  );
}

/**
 * Variant 2: 5x4 Framer Motion 3D perspective fly-in reveal pinned inside a
 * 300vh sticky scroll track.
 */
export function WithFramerMotion() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <section ref={containerRef} className="relative z-0 h-[300vh] overflow-x-clip">
      <SectionHeading label="Scroll effect with motion.dev" />
      <div
        className="sticky top-0 grid h-screen grid-cols-5 grid-rows-4 gap-2"
        style={{ transformStyle: "preserve-3d", perspective: "200px" }}
      >
        {MOTION_TILE_CONFIGS.map((config, index) => (
          <MotionGridTile
            key={config.src + index}
            config={config}
            index={index}
            scrollYProgress={scrollYProgress}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * Skiper32 ("Scroll images reveal 001") recreation with cute animal imagery.
 * Combines Lenis smooth scrolling, GSAP ScrollTrigger, and Framer Motion 3D reveals.
 *
 * Dependencies: `gsap`, `framer-motion`, `lenis`, and Tailwind CSS.
 */
export function Skiper32() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <main className="min-h-screen w-full bg-[#09090b] text-[#fafafa]">
      <WithGsap />
      <WithFramerMotion />
    </main>
  );
}

export default Skiper32;
