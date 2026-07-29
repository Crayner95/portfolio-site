"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type Category = {
  id: string;
  label: string;
  description: string;
  color: string;
  refs: string[];
};

const CATEGORIES: Category[] = [
  {
    id: "pattern",
    label: "Pattern",
    description: "How the component works — states, flows, edge cases.",
    color: "#6D5ACF",
    refs: [
      "/Exec%20Summ/Pattern/1.jpg",
      "/Exec%20Summ/Pattern/2.jpg",
    ],
  },
  {
    id: "treatment",
    label: "Treatment",
    description: "How the same component gets dressed differently.",
    color: "#3D7A5F",
    refs: [
      "/Exec%20Summ/Treatment/1.jpg",
      "/Exec%20Summ/Treatment/2.jpg",
    ],
  },
  {
    id: "tone",
    label: "Tone",
    description: "Feel, not reuse — emotion I want the design to hold.",
    color: "#C4632A",
    refs: [
      "/Exec%20Summ/Tone/1.jpg",
      "/Exec%20Summ/Tone/2.jpg",
    ],
  },
];

// Flattened reference list
const ALL_REFS = CATEGORIES.flatMap((cat) =>
  cat.refs.map((src, refIdx) => ({
    src,
    categoryId: cat.id,
    refIdx,
  }))
);

export default function MoodBoard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const headersRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    const headers = headersRef.current;
    if (!container || !headers) return;

    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];
    if (cards.length === 0) return;

    const headerEls = Array.from(headers.children) as HTMLElement[];

    // Find the nearest scrolling ancestor — PageTransition uses fixed+overflow-auto on project pages,
    // so ScrollTrigger needs to watch that container, not the window.
    const findScroller = (el: HTMLElement): HTMLElement | Window => {
      let parent = el.parentElement;
      while (parent) {
        const overflowY = getComputedStyle(parent).overflowY;
        if (overflowY === "auto" || overflowY === "scroll") return parent;
        parent = parent.parentElement;
      }
      return window;
    };

    const scroller = findScroller(container);
    console.log("[MoodBoard] setup", { cards: cards.length, headers: headerEls.length, scroller });

    // Hide everything up front
    gsap.set(headerEls, { opacity: 0, y: -14 });
    gsap.set(cards, { opacity: 0 });

    // Wait for images so measurements are accurate
    const imgs = cards
      .map((c) => c.querySelector("img"))
      .filter(Boolean) as HTMLImageElement[];
    const waitForImages = () =>
      Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((r) => {
                img.addEventListener("load", () => r(null), { once: true });
                img.addEventListener("error", () => r(null), { once: true });
              })
        )
      );

    let trigger: ScrollTrigger | null = null;

    waitForImages().then(() => {
      const containerRect = container.getBoundingClientRect();
      const isMobile = window.innerWidth < 640;
      const cardWidth = isMobile ? 82 : 120;
      const cardGap = isMobile ? 8 : 16;
      const totalWidth = cards.length * cardWidth + (cards.length - 1) * cardGap;
      const startX = (containerRect.width - totalWidth) / 2;
      const rowY = isMobile ? 96 : 118;

      // For each card, compute delta between natural (final sorted) position and the row entry position
      const deltas = cards.map((el, i) => {
        const rect = el.getBoundingClientRect();
        const naturalX = rect.left - containerRect.left;
        const naturalY = rect.top - containerRect.top;
        const targetX = startX + i * (cardWidth + cardGap);
        const targetY = rowY;
        return { dx: targetX - naturalX, dy: targetY - naturalY };
      });

      trigger = ScrollTrigger.create({
        trigger: container,
        scroller: scroller === window ? undefined : (scroller as HTMLElement),
        start: "top 80%",
        once: true,
        onEnter: () => {
          console.log("[MoodBoard] onEnter fired");
          const tl = gsap.timeline();

          // 1. Headers fade in gently (no motion, they're just there)
          tl.to(headerEls, {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.08,
            ease: "power2.out",
          });

          // 2. Cards jump to the row entry point (off-screen left, at rowY)
          tl.set(cards, {
            x: (i) => deltas[i].dx - containerRect.width,
            y: (i) => deltas[i].dy,
            rotation: 0,
            scale: 0.95,
            opacity: 1,
          });

          // 3. Cards slide in from the left as a line
          tl.to(cards, {
            x: (i) => deltas[i].dx,
            duration: 0.9,
            stagger: 0.08,
            ease: "power3.out",
          });

          // 4. Pause, then disperse to their sorted category columns
          tl.to(
            cards,
            {
              x: 0,
              y: 0,
              scale: 1,
              rotation: (i) =>
                (i % 2 === 0 ? 1 : -1) * (1 + Math.random() * 2.5),
              duration: 1.1,
              stagger: { each: 0.1, from: "random" },
              ease: "power3.inOut",
            },
            "+=0.5"
          );
        },
      });
    });

    const refreshTimeout = setTimeout(() => ScrollTrigger.refresh(), 500);

    return () => {
      clearTimeout(refreshTimeout);
      trigger?.kill();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative bg-[#FBF9F5] rounded-[10px] px-5 py-8 md:px-8 md:py-10 border border-charcoal/[0.06] overflow-hidden min-h-[500px]"
    >
      {/* Category headers */}
      <div
        ref={headersRef}
        className="grid grid-cols-3 gap-3 md:gap-5 mb-6 md:mb-10 relative z-20"
      >
        {CATEGORIES.map((cat) => (
          <div
            key={cat.id}
            className="text-center px-2 md:px-3 py-3 md:py-4 rounded-[8px] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] border border-charcoal/[0.06]"
          >
            <div className="flex items-center justify-center gap-2 mb-1">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              <p className="font-mono text-[11px] md:text-[13px] font-bold text-charcoal tracking-wide">
                {cat.label}
              </p>
            </div>
            <p className="hidden md:block font-mono text-[10px] text-charcoal/60 leading-[1.5]">
              {cat.description}
            </p>
          </div>
        ))}
      </div>

      {/* Cards grid — natural DOM positions define final sorted state */}
      <div className="grid grid-cols-3 gap-3 md:gap-5 relative z-10">
        {CATEGORIES.map((cat) => (
          <div key={cat.id} className="space-y-3 md:space-y-4">
            {cat.refs.map((src, refIdx) => {
              const flatIdx = ALL_REFS.findIndex(
                (r) => r.categoryId === cat.id && r.refIdx === refIdx
              );
              return (
                <div
                  key={src}
                  ref={(el) => {
                    cardsRef.current[flatIdx] = el;
                  }}
                  className="relative rounded-[4px] overflow-hidden shadow-[0_3px_10px_rgba(0,0,0,0.1)] bg-white"
                  style={{ willChange: "transform" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`${cat.label} reference`}
                    className="w-full h-auto block"
                    draggable={false}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
