"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const BEATS = [
  "Biggest opportunity",
  "Other segments were found",
  "One is taking off while another is slumping",
  "More opportunities by slicing the data differently",
  "Key takeaways",
];

export default function StoryArc() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px 0px" });

  return (
    <div ref={ref} className="relative rounded-[8px] bg-[#F1EEFA] px-6 py-8">
      <p className="font-mono text-[10px] text-gold tracking-[0.15em] uppercase mb-6">
        The story arc
      </p>
      <ol className="relative space-y-3">
        {/* Vertical connecting line — grows top→bottom in sync with beats */}
        <motion.span
          initial={{ scaleY: 0 }}
          animate={isInView ? { scaleY: 1 } : { scaleY: 0 }}
          transition={{ duration: 1.6, ease: "easeOut", delay: 0.15 }}
          style={{ transformOrigin: "top" }}
          className="absolute left-3 top-3 bottom-3 w-px bg-gold/40"
          aria-hidden="true"
        />
        {BEATS.map((beat, idx) => (
          <li key={beat} className="relative flex items-start gap-4">
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={
                isInView
                  ? { scale: 1, opacity: 1 }
                  : { scale: 0, opacity: 0 }
              }
              transition={{
                duration: 0.35,
                delay: 0.2 + idx * 0.28,
                ease: [0.34, 1.56, 0.64, 1],
              }}
              className="relative z-10 w-6 h-6 rounded-full bg-gold text-white flex items-center justify-center font-mono text-[10px] font-bold flex-shrink-0"
            >
              {String(idx + 1).padStart(2, "0")}
            </motion.span>
            <motion.p
              initial={{ opacity: 0, x: -6 }}
              animate={
                isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }
              }
              transition={{
                duration: 0.4,
                delay: 0.28 + idx * 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="font-mono text-[13px] text-charcoal/80 leading-[1.6] pt-1"
            >
              {beat}
            </motion.p>
          </li>
        ))}
      </ol>
    </div>
  );
}
