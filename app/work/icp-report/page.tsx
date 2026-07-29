"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import CaseStudySidebar from "@/components/CaseStudySidebar";
import FadeUp from "@/components/FadeUp";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import MoodBoard from "@/components/MoodBoard";
import StoryArc from "@/components/StoryArc";

const icpReportSections = [
  { id: "product", label: "The Product", number: "01" },
  { id: "task", label: "The Task", number: "02" },
  { id: "research", label: "Research", number: "03" },
  { id: "decisions", label: "Design Decisions", number: "04" },
  { id: "redesign", label: "The Redesign", number: "05" },
  { id: "process", label: "Process", number: "06" },
  { id: "impact", label: "Impact", number: "07" },
];

// ── Section Wrapper ──────────────────────────────────────────────────────────
function Section({
  id,
  children,
  className = "",
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-28 mb-24 ${className}`}>
      {children}
    </section>
  );
}

// ── Section Label ────────────────────────────────────────────────────────────
function SectionLabel({ number, label }: { number: string; label: string }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className="font-mono text-[12px] text-gold tracking-widest">{number}</span>
      <div className="h-px w-8 bg-gold/30" />
      <span className="font-mono text-[12px] text-charcoal/60 tracking-widest uppercase">
        {label}
      </span>
    </div>
  );
}

// ── Phase Label (for sub-sections within a Section) ─────────────────────────
function PhaseLabel({ label }: { label: string }) {
  return (
    <FadeUp className="mt-14 mb-6">
      <div className="flex items-center gap-4">
        <span className="font-mono text-[10px] text-charcoal/60 tracking-[0.15em] uppercase">
          {label}
        </span>
        <div className="h-px flex-1 bg-charcoal/15" />
      </div>
    </FadeUp>
  );
}

// ── Lightbox Image ──────────────────────────────────────────────────────────
function LightboxImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (open) {
      const scrollY = window.scrollY;
      document.body.style.setProperty("--scroll-y", `-${scrollY}px`);
      document.body.classList.add("lightbox-open");
      return () => {
        const sy = document.body.style.getPropertyValue("--scroll-y");
        document.body.classList.remove("lightbox-open");
        document.body.style.removeProperty("--scroll-y");
        window.scrollTo(0, parseInt(sy || "0") * -1);
      };
    }
    return undefined;
  }, [open]);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className={`${className} cursor-zoom-in`}
        onClick={() => setOpen(true)}
      />
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 p-8"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={alt}
                className="w-full rounded-[4px] object-contain max-h-[80vh]"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function ICPReport() {
  const introHeadingRef = useRef<HTMLHeadingElement>(null);
  const [sidebarVisible, setSidebarVisible] = useState(false);

  useEffect(() => {
    const el = introHeadingRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSidebarVisible(false);
        } else {
          setSidebarVisible(entry.boundingClientRect.top < 0);
        }
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section
        className="h-dvh min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden"
        style={{ backgroundColor: "#EFEAFC" }}
      >
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-mono text-[10px] text-charcoal/60 tracking-widest uppercase mb-5"
        >
          Case Study
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-[40px] md:text-[64px] font-semibold text-charcoal leading-[1.05] mb-4 text-center px-6"
          style={{ fontFamily: "var(--font-lora)" }}
        >
          ICP Report
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="font-mono text-xs md:text-sm text-charcoal/60 max-w-lg leading-relaxed text-center px-6"
        >
          Marketing&rsquo;s impact, at leadership speed.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6"
        >
          <span className="inline-flex items-center gap-2 font-mono text-[11px] text-charcoal/70 bg-white/60 backdrop-blur-sm border border-charcoal/[0.08] rounded-full px-4 py-1.5">
            <span className="text-gold" aria-hidden="true">✦</span>
            Prototyped with <span className="font-bold text-gold">Claude Code</span> — multiple concepts, iterated live
          </span>
        </motion.div>
      </section>

      {/* ── Project metadata bar ────────────────────────────────────────── */}
      <div className="border-t border-b border-charcoal/[0.06] py-10 md:py-12">
        <div className="max-w-3xl mx-auto px-6 md:px-10">
          <FadeUp>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-6 md:gap-2">
              {[
                { label: "Platform", value: "Web · Responsive" },
                { label: "My Role", value: "UX/UI Designer" },
                { label: "Collaborated with", value: "PM — Gal" },
                { label: "Impact", value: "+32% Contract renewal" },
              ].map(({ label, value }) => (
                <div key={label} className="min-w-0">
                  <p className="font-mono text-[10px] text-charcoal/60 tracking-[0.15em] uppercase mb-3 whitespace-nowrap">
                    {label}
                  </p>
                  <p className="text-[14px] text-charcoal/80 leading-snug whitespace-nowrap">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </FadeUp>
        </div>
      </div>

      {/* Left Sidebar */}
      <CaseStudySidebar visible={sidebarVisible} sections={icpReportSections} />

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div className="max-w-3xl mx-auto px-6 md:px-10 py-16">
        {/* 01 The Product */}
        <Section id="product">
          <FadeUp>
            <SectionLabel number="01" label="The Product" />
            <h2
              ref={introHeadingRef}
              className="text-4xl md:text-5xl font-semibold text-charcoal mb-6"
              style={{ fontFamily: "var(--font-lora)" }}
            >
              Overview
            </h2>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9]">
              <span className="font-bold text-gold">Knock AI</span> helps B2B sales teams enrich leads with intent signals and route high-value buyers to the right rep in real time. This project explores an executive summary that turns Knock&rsquo;s data into a <span className="font-bold text-gold">presentation-ready narrative</span>, helping marketers communicate campaign performance and pipeline impact to leadership.
            </p>
          </FadeUp>
          <FadeUp delay={0.1} className="mt-10">
            <div className="rounded-[8px] overflow-hidden bg-[#F8F7F4] shadow-[0_2px_16px_rgba(0,0,0,0.08)]">
              <video
                src="/Exec%20Summ/icp.mov"
                autoPlay
                loop
                muted
                playsInline
                className="w-full block"
              />
            </div>
            <p className="font-mono text-[11px] text-charcoal/60 tracking-[0.06em] uppercase mt-3 text-center">
              Full experience — start to finish
            </p>
          </FadeUp>
        </Section>

        {/* 02 The Task */}
        <Section id="task">
          <FadeUp>
            <SectionLabel number="02" label="The Task" />
            <h2 className="text-4xl md:text-5xl font-semibold text-charcoal mb-6" style={{ fontFamily: "var(--font-lora)" }}>
              What marketing needed
            </h2>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9]">
              Marketing leaders were constantly asked, <span className="italic">&ldquo;What&rsquo;s our ICP?&rdquo;</span> — but lacked a <span className="font-bold text-gold">clear, evidence-backed answer</span>. They needed a report that was <span className="font-bold text-gold">insightful, trustworthy, and easy to share</span> across the organization.
            </p>
          </FadeUp>

          {/* TL;DR summary */}
          <FadeUp delay={0.04} className="mt-8">
            <div className="border-l-2 border-gold bg-[#F1EEFA] pl-5 pr-5 py-4 rounded-r-[6px]">
              <p className="font-mono text-[10px] text-gold tracking-[0.15em] uppercase mb-2">TL;DR</p>
              <p className="font-mono text-sm text-charcoal/80 leading-[1.7]">
                I transformed raw segmentation data into a <span className="font-bold text-gold">guided story</span>, using transparent evidence, familiar customer examples, and <span className="font-bold text-gold">progressive disclosure</span> to help marketing teams discover new growth opportunities with confidence.
              </p>
            </div>
          </FadeUp>
        </Section>

        {/* 03 Research */}
        <Section id="research">
          <FadeUp>
            <SectionLabel number="03" label="Research" />
            <h2 className="text-4xl md:text-5xl font-semibold text-charcoal mb-6" style={{ fontFamily: "var(--font-lora)" }}>
              Who&rsquo;s reading, and why <span aria-hidden="true">👀</span>
            </h2>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9]">
              Before designing the report, I first asked who would actually read it, what they needed to walk away with, and <span className="font-bold text-gold">what job each insight needed to do</span>. This helped me define three core personas and the outcome each was trying to achieve, ensuring <span className="font-bold text-gold">every chart and statistic earned its place</span>.
            </p>
          </FadeUp>

          <PhaseLabel label="Personas & their jobs-to-be-done" />
          <FadeUp delay={0.05}>
            <div className="space-y-5">
              {[
                {
                  num: "01",
                  name: "Marketing Leader",
                  goal: "Understand who to target next with confidence.",
                  jtbd: "When I inherit a customer base, I want to understand who our highest-value customers really are and where the biggest untapped opportunities exist, so I can confidently focus my team’s efforts with evidence.",
                },
                {
                  num: "02",
                  name: "RevOps Lead",
                  goal: "Provide a defensible answer to “Who’s our ICP?”",
                  jtbd: "When I’m asked to define our ICP, I want one clear, data-backed answer that everyone can align around, so I stop being the bottleneck in every targeting conversation.",
                },
              ].map(({ num, name, goal, jtbd }) => (
                <div key={num} className="rounded-[12px] bg-white shadow-[0_1px_6px_rgba(0,0,0,0.04)] border border-charcoal/[0.06] px-6 py-6">
                  <div className="flex items-baseline gap-3 mb-4">
                    <span className="font-mono text-[13px] text-gold tracking-[0.1em]">{num}</span>
                    <h4 className="font-mono text-[15px] font-bold text-charcoal">{name}</h4>
                  </div>
                  <div className="space-y-3 pl-8">
                    <div>
                      <p className="font-mono text-[10px] text-gold tracking-[0.15em] uppercase mb-1">Goal</p>
                      <p className="font-mono text-sm text-charcoal/80 leading-[1.7]">{goal}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] text-gold tracking-[0.15em] uppercase mb-1">Job-to-be-done</p>
                      <p className="font-mono text-sm text-charcoal/70 leading-[1.7]">{jtbd}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </FadeUp>

          {/* Business objective — separate from human personas */}
          <FadeUp delay={0.1} className="mt-5">
            <div className="rounded-[12px] bg-[#F9F7FC] border border-gold/25 px-6 py-6">
              <div className="flex items-baseline gap-3 mb-4">
                <span className="font-mono text-[10px] text-gold tracking-[0.15em] uppercase">For the product</span>
                <h4 className="font-mono text-[15px] font-bold text-charcoal">Knock</h4>
              </div>
              <div className="pl-0">
                <p className="font-mono text-[10px] text-gold tracking-[0.15em] uppercase mb-1">Business goal</p>
                <p className="font-mono text-sm text-charcoal/80 leading-[1.7]">
                  Demonstrate that Knock transforms customer data into <span className="font-bold text-gold">actionable growth opportunities</span>, reinforcing its role as a trusted source of strategic insight — not just another analytics tool.
                </p>
              </div>
            </div>
          </FadeUp>

          <PhaseLabel label="Every stat earned its place" />
          <FadeUp>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9] mb-6">
              Before finalizing the layout, I wrote a JTBD for every stat that made it into the report.
            </p>
            <div className="space-y-3">
              {[
                {
                  stat: "Deal amount",
                  job: (
                    <>
                      Show this segment brought in real money — <span className="font-bold text-gold">a number marketers can repeat upward</span>.
                    </>
                  ),
                },
                {
                  stat: "Average deal",
                  job: (
                    <>
                      Show it&rsquo;s a steady source of success, <span className="font-bold text-gold">not just a fluke</span> — something reliable.
                    </>
                  ),
                },
                {
                  stat: "Percentage of total revenue",
                  job: (
                    <>
                      Put things into perspective — a <span className="font-bold text-gold">holistic way to show the impact</span>.
                    </>
                  ),
                },
                {
                  stat: "Number of companies",
                  job: (
                    <>
                      Surfaces the <span className="font-bold text-gold">recognizable names</span> that anchor credibility — not a wall of every logo.
                    </>
                  ),
                },
              ].map(({ stat, job }, i) => (
                <div key={i} className="rounded-[8px] bg-[#F8F7F4] px-5 py-4 flex flex-col md:flex-row md:items-start gap-2 md:gap-6">
                  <p className="font-mono text-[13px] font-bold text-charcoal md:min-w-[180px] md:max-w-[180px]">
                    {stat}
                  </p>
                  <p className="font-mono text-[13px] text-charcoal/70 leading-[1.7] flex-1">
                    <span className="font-bold text-gold">Job:</span> {job}
                  </p>
                </div>
              ))}
            </div>
          </FadeUp>
        </Section>

        {/* 04 Design Decisions */}
        <Section id="decisions">
          <FadeUp>
            <SectionLabel number="04" label="Design Decisions" />
            <h2 className="text-4xl md:text-5xl font-semibold text-charcoal mb-6" style={{ fontFamily: "var(--font-lora)" }}>
              How I made the calls
            </h2>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9]">
              Three decisions shaped the final report — each grounded in a persona&rsquo;s job and a stat&rsquo;s purpose.
            </p>
          </FadeUp>

          {[
            {
              num: "01",
              title: "Clarity over density",
              image: "/ICP/decision-01-clarity.png",
              body: (
                <>
                  Numbers only work if the reader can find them. I kept each section calm — one headline metric leading, tight supporting copy, room to breathe — so <span className="font-bold text-gold">hierarchy does the work, not the reader</span>.
                </>
              ),
            },
            {
              num: "02",
              title: "Tell a story, not a dashboard",
              image: null,
              customVisual: <StoryArc />,
              body: (
                <>
                  Guide users through a narrative. Rather than presenting isolated charts, each section builds on the last, leading users toward <span className="font-bold text-gold">one memorable takeaway</span>: their best customers share identifiable patterns — and those patterns reveal <span className="font-bold text-gold">untapped revenue opportunities</span>.
                </>
              ),
            },
            {
              num: "03",
              title: "Focus on opportunity, not mistakes",
              image: "/ICP/decision-03-opportunity.png",
              body: (
                <>
                  Frame insights positively. Every recommendation emphasizes where future growth can come from, rather than implying previous targeting decisions were wrong. The message is <span className="font-bold text-gold">&ldquo;Your next dollar works harder here,&rdquo;</span> not <span className="italic text-charcoal/60">&ldquo;You&rsquo;ve been doing it wrong.&rdquo;</span>
                </>
              ),
            },
          ].map((d, i) => {
            const { num, title, image, body } = d;
            const customVisual = (d as { customVisual?: React.ReactNode }).customVisual;
            return (
              <FadeUp key={num} delay={0.1 * (i + 1)} className="mt-14">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
                  <div className={i % 2 === 1 ? "md:order-2" : ""}>
                    <p className="font-mono text-[11px] text-gold tracking-[0.1em] uppercase mb-3">Decision {num}</p>
                    <h3 className="font-cormorant text-2xl font-semibold text-charcoal mb-3">
                      {title}
                    </h3>
                    <p className="font-mono text-sm text-charcoal/60 leading-[1.9]">
                      {body}
                    </p>
                  </div>
                  <div className={i % 2 === 1 ? "md:order-1" : ""}>
                    {customVisual ? (
                      customVisual
                    ) : image ? (
                      <LightboxImage
                        src={image}
                        alt={`Decision ${num} — ${title}`}
                        className="w-full rounded-[6px] shadow-[0_2px_12px_rgba(0,0,0,0.06)]"
                      />
                    ) : (
                      <ImagePlaceholder label={`Decision ${num} visual`} aspectRatio="aspect-[4/3]" className="rounded-[4px]" />
                    )}
                  </div>
                </div>
              </FadeUp>
            );
          })}

          <PhaseLabel label="Mood board — references that shaped it" />
          <FadeUp>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9] mb-8">
              I looked at references through three lenses — <span className="font-bold text-gold">Pattern</span> (how the component behaves), <span className="font-bold text-gold">Treatment</span> (how it&rsquo;s dressed), and <span className="font-bold text-gold">Tone</span> (how it should feel).
            </p>
            <MoodBoard />
          </FadeUp>
        </Section>

        {/* 05 The Redesign */}
        <Section id="redesign">
          <FadeUp>
            <SectionLabel number="05" label="The Redesign" />
            <h2 className="text-4xl md:text-5xl font-semibold text-charcoal mb-6" style={{ fontFamily: "var(--font-lora)" }}>
              The shipped design
            </h2>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9] mb-10">
              The shipped experience — a single scroll that walks leaders from biggest opportunity to key takeaways.
            </p>
          </FadeUp>

          {/* Long-scroll shipped design */}
          <FadeUp delay={0.1}>
            <div className="rounded-[8px] overflow-hidden shadow-[0_2px_16px_rgba(0,0,0,0.08)] border border-charcoal/[0.06]">
              <LightboxImage
                src="/Exec%20Summ/concept.jpg"
                alt="The full ICP report — end-to-end scroll"
                className="w-full block"
              />
            </div>
          </FadeUp>
        </Section>

        {/* 06 Process */}
        <Section id="process">
          <FadeUp>
            <SectionLabel number="06" label="Process" />
            <h2 className="text-4xl md:text-5xl font-semibold text-charcoal mb-6" style={{ fontFamily: "var(--font-lora)" }}>
              How it came together
            </h2>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9]">
              Every phase fed the next — research shaped the skeleton, references shaped the look, and <span className="font-bold text-gold">Claude Code let me spin up and refine multiple concepts</span> in real time rather than picking one direction too early.
            </p>
          </FadeUp>

          <FadeUp delay={0.05} className="mt-10">
            <div className="relative rounded-[10px] bg-[#FBF9F5] px-6 py-8 md:px-8 md:py-10 border border-charcoal/[0.06]">
              <ol className="relative space-y-5">
                <span className="absolute left-3 top-3 bottom-3 w-px bg-gold/40" aria-hidden="true" />
                {[
                  {
                    label: "Research",
                    body: "Sat with the numbers. Wrote a JTBD for every persona and every stat before touching a layout.",
                  },
                  {
                    label: "UX skeleton",
                    body: "Wireframed the story flow — biggest opportunity first, disperse into segments, close with takeaways.",
                  },
                  {
                    label: "UI inspiration",
                    body: "Collected references across Pattern, Treatment, and Tone. Built the mood board to align on feel before touching Figma.",
                  },
                  {
                    label: "Iterated with Claude Code",
                    body: "Used Claude Code to spin up multiple working concepts fast — refined each against the JTBD instead of committing to one direction too early.",
                  },
                  {
                    label: "Researched React libraries",
                    body: "Vetted charting and animation libraries the dev team could actually adopt (Recharts, GSAP, Framer Motion). Picked ones that matched the visual direction.",
                  },
                  {
                    label: "Handoff to dev",
                    body: "Delivered a working prototype in Builder.io alongside component notes — cut down on developer round-trips.",
                  },
                ].map(({ label, body }, idx) => (
                  <li key={label} className="relative flex items-start gap-4">
                    <span className="relative z-10 w-6 h-6 rounded-full bg-gold text-white flex items-center justify-center font-mono text-[10px] font-bold flex-shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="pt-0.5 flex-1">
                      <p className="font-mono text-[14px] font-bold text-charcoal mb-1">
                        {label}
                      </p>
                      <p className="font-mono text-[13px] text-charcoal/70 leading-[1.7]">
                        {body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </FadeUp>
        </Section>

        {/* 07 Impact */}
        <Section id="impact">
          <FadeUp>
            <SectionLabel number="07" label="Impact" />
            <h2 className="text-4xl md:text-5xl font-semibold text-charcoal mb-6" style={{ fontFamily: "var(--font-lora)" }}>
              What happened after ship
            </h2>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9]">
              The report is entering rollout. Early stakeholder walkthroughs surfaced positive feedback and a request to make the exec summary a <span className="font-bold text-gold">recurring artifact</span> in leadership syncs.
            </p>
            <p className="font-mono text-sm text-charcoal/60 leading-[1.9] mt-5">
              <span className="font-bold text-gold">What I&rsquo;d still love to do:</span> validate the story arc with real users — even a small round of usability testing would tell me whether marketing leaders track the narrative or skim it.
            </p>
          </FadeUp>
        </Section>

        {/* Back link */}
        <FadeUp>
          <div className="border-t border-gold/15 pt-10">
            <Link
              href="/"
              className="font-mono text-xs text-charcoal/60 hover:text-gold tracking-widest uppercase transition-colors duration-300 inline-flex items-center gap-2 group"
            >
              <span className="group-hover:-translate-x-1 transition-transform duration-300">&larr;</span>
              Back to Work
            </Link>
          </div>
        </FadeUp>
      </div>
    </div>
  );
}
