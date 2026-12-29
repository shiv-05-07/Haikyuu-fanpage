'use client';

import DecodedImage from './DecodedImage';
import FreakQuickBoard from './FreakQuickBoard';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  DepthLayer,
  MaskReveal,
  useIsCompactViewport,
} from './MotionSystem';

export default function Story() {
  const isCompact = useIsCompactViewport();

  return (
    <section
      id="story"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 paper-canvas relative overflow-x-clip theme-border-b"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-medium text-[var(--text-muted)] mb-4"
          >
            <span className="font-mono text-[var(--accent-primary)]">01</span>
            <span aria-hidden="true">·</span>
            <span>The Narrative</span>
            <span aria-hidden="true">·</span>
            <span>Rise of the Crows</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="A team that learned to"
            accentText="fly"
            className="font-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[0.98] text-[var(--text-primary)] mb-5"
          />

          <LeadTextReveal
            text="Created by Haruichi Furudate, Haikyuu!! follows a volleyball team learning what it means to trust the person on the other side of a set."
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.65] max-w-[60ch] mx-auto"
          />
        </div>

        {/* Featured Editorial Quote with Layer 0 Accent Drift */}
        <div className="relative mb-16 sm:mb-24">
          <ScrollReveal
            variant="scale-up"
            className="relative overflow-hidden px-6 py-10 sm:px-12 sm:py-14 rounded-2xl surface-card text-center"
          >
            {/* Subtle top hairline & corner registration marks */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-12 sm:inset-x-24 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent-primary)]/65 to-transparent"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute top-3.5 left-3.5 w-3 h-3 border-t border-l border-[var(--border-strong)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute bottom-3.5 right-3.5 w-3 h-3 border-b border-r border-[var(--border-strong)]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none flex items-center justify-center"
            >
              <DepthLayer offset={isCompact ? 8 : 26}>
                <span className="story-watermark font-jp font-bold whitespace-nowrap text-[clamp(5.5rem,18vw,13rem)] leading-none tracking-[0.06em]">
                  「飛べ」
                </span>
              </DepthLayer>
            </div>

            <div className="relative z-10">
              <blockquote className="font-serif-accent text-2xl sm:text-4xl text-[var(--text-primary)] leading-[1.3] max-w-[28ch] mx-auto">
                &ldquo;Talent is something you make bloom. Instinct is something you polish.&rdquo;
              </blockquote>
              <div className="mt-5 inline-flex items-center gap-3 text-xs font-mono tracking-[0.12em] uppercase text-[var(--text-muted)]">
                <span aria-hidden="true" className="w-5 h-px bg-[var(--accent-primary)]" />
                <span>Toru Oikawa · Aoba Johsai</span>
                <span aria-hidden="true" className="w-5 h-px bg-[var(--accent-primary)]" />
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Chapter 01 Spread — Wide-Artwork Editorial Lead with Offset Backing Plate */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center mb-16 sm:mb-24">
          {/* Layer 0 — Oversized Drifting Numeral (desktop/tablet only) */}
          <div
            aria-hidden="true"
            className="hidden md:flex pointer-events-none absolute -top-10 -left-4 lg:-left-8 z-0 overflow-hidden select-none"
          >
            <DepthLayer offset={28}>
              <span className="editorial-watermark font-display tabular-nums text-[clamp(7rem,13vw,11rem)] leading-none tracking-[-0.06em]">
                01
              </span>
            </DepthLayer>
          </div>

          {/* Layer 3 — Editorial Copy */}
          <div className="lg:col-span-5 relative z-20">
            <ScrollReveal
              variant="eyebrow"
              className="flex items-center gap-2.5 font-mono text-xs text-[var(--accent-primary)] mb-3"
            >
              <span className="w-4 h-[2px] bg-[var(--accent-primary)]" aria-hidden="true" />
              <span>01. The Little Giant</span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
              <span className="font-jp text-[var(--text-muted)]">小さな巨人</span>
            </ScrollReveal>

            <HeadingReveal
              as="h3"
              primaryText="A leap from the"
              accentText="shadows"
              className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.02] text-[var(--text-primary)] mb-5"
            />

            <ScrollReveal
              as="p"
              variant="fade-up"
              delay={0.08}
              className="text-[var(--text-secondary)] text-[15px] sm:text-base leading-[1.7] mb-6 max-w-[52ch]"
            >
              One afternoon, Shoyo Hinata saw a player called the Little Giant
              soaring above blockers towering over him. For a boy who had always
              been told he was too short, that was enough to start dreaming.
            </ScrollReveal>

            <ScrollReveal
              variant="fade-up"
              delay={0.14}
              className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] font-medium"
            >
              <span>Vertical Leap</span>
              <span aria-hidden="true">·</span>
              <span>Determination</span>
              <span aria-hidden="true">·</span>
              <span>The Dream</span>
            </ScrollReveal>
          </div>

          {/* Layer 1 — Offset Manga-Framed Artwork */}
          <div className="lg:col-span-7 relative z-10">
            <DepthLayer offset={isCompact ? 0 : 16}>
              <div className="relative pb-2.5 pr-2.5 sm:pb-3 sm:pr-3">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2.5 left-2.5 right-0 bottom-0 sm:top-3 sm:left-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas-alt)]"
                />
                <div className="relative rounded-2xl overflow-hidden theme-border bg-[var(--bg-media)] aspect-[16/10] shadow-[var(--shadow-card)] group">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 w-20 h-[2px] bg-[var(--accent-primary)] z-20"
                  />
                  <MaskReveal
                    direction={isCompact ? 'up' : 'left'}
                    delay={0.06}
                    duration={0.68}
                    settleScale={[1.045, 1]}
                    once
                    className="absolute inset-0 w-full h-full overflow-hidden"
                  >
                    <DecodedImage
                      src="/assets/aistudio/little_giant.webp"
                      alt="Young Shoyo Hinata watching the Little Giant on television"
                      className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
                    />
                  </MaskReveal>
                </div>
              </div>
            </DepthLayer>
          </div>
        </div>

        {/* Chapter 02 Spread — Staggered Matted Panel Composition */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center pt-4">
          {/* Subtle dashed court net axis behind spread */}
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[var(--accent-primary)]/15 z-0"
          />

          {/* Layer 0 — Oversized Drifting Numeral + Japanese Motif (desktop/tablet only) */}
          <div
            aria-hidden="true"
            className="hidden md:flex items-center gap-4 pointer-events-none absolute -top-10 right-0 lg:-right-4 z-0 overflow-hidden select-none"
          >
            <DepthLayer offset={-26}>
              <span className="editorial-watermark font-jp text-[clamp(2.8rem,5vw,4.5rem)] leading-none mr-3">
                変人速攻
              </span>
              <span className="editorial-watermark font-display tabular-nums text-[clamp(7rem,13vw,11rem)] leading-none tracking-[-0.06em]">
                02
              </span>
            </DepthLayer>
          </div>

          {/* Layer 1 — Double-Matted Illustration Panel */}
          <div className="lg:col-span-6 relative z-10 order-2 lg:order-1">
            <DepthLayer offset={isCompact ? 0 : -15}>
              <div className="p-2 sm:p-2.5 rounded-2xl bg-[var(--bg-card)] theme-border shadow-[var(--shadow-card)] group">
                <div className="relative rounded-xl overflow-hidden bg-[var(--bg-media)] aspect-[4/3]">
                  <MaskReveal
                    direction={isCompact ? 'up' : 'right'}
                    delay={0.06}
                    duration={0.68}
                    settleScale={[1.045, 1]}
                    once
                    className="absolute inset-0 w-full h-full overflow-hidden"
                  >
                    <DecodedImage
                      src="/assets/aistudio/the_partnership.webp"
                      alt="Shoyo Hinata and Tobio Kageyama standing across from each other at the net"
                      className="w-full h-full object-cover object-[50%_38%] transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
                    />
                  </MaskReveal>
                </div>
              </div>
            </DepthLayer>
          </div>

          {/* Layer 3 — Staggered Editorial Copy */}
          <div className="lg:col-span-6 relative z-20 order-1 lg:order-2 lg:pl-6 lg:pt-8">
            <ScrollReveal
              variant="eyebrow"
              className="flex items-center gap-2.5 font-mono text-xs text-[var(--accent-primary)] mb-3"
            >
              <span className="w-4 h-[2px] bg-[var(--accent-primary)]" aria-hidden="true" />
              <span>02. The Partnership</span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
              <span className="font-jp text-[var(--text-muted)]">相棒</span>
            </ScrollReveal>

            <HeadingReveal
              as="h3"
              primaryText="The birth of the"
              accentText="freak quick"
              className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.02] text-[var(--text-primary)] mb-5"
            />

            <div className="pl-4 border-l-2 border-[var(--accent-primary)]/70">
              <ScrollReveal
                as="p"
                variant="fade-up"
                delay={0.08}
                className="text-[var(--text-secondary)] text-[15px] sm:text-base leading-[1.7] mb-5 max-w-[50ch]"
              >
                Hinata jumped with his eyes closed. Kageyama put the ball
                exactly where his hand would be. Two former rivals had discovered
                what they could do when they trusted each other.
              </ScrollReveal>

              <ScrollReveal
                variant="fade-up"
                delay={0.14}
                className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] font-medium"
              >
                <span>Rivalry</span>
                <span aria-hidden="true">·</span>
                <span>Freak Quick</span>
                <span aria-hidden="true">·</span>
                <span>Trust</span>
              </ScrollReveal>
            </div>
          </div>
        </div>

        {/* Signature Interactive Feature — Anatomy of the Freak Quick */}
        <FreakQuickBoard />

        {/* Chapter 03 — Full-Width Squad Exhibition Plate */}
        <div className="pt-2">
          <div className="text-center max-w-3xl mx-auto mb-9 sm:mb-11">
            <ScrollReveal
              variant="eyebrow"
              className="inline-flex items-center gap-2.5 font-mono text-xs text-[var(--accent-primary)] mb-3"
            >
              <span>03. The Entire Squad</span>
              <span aria-hidden="true" className="text-[var(--border-strong)]">·</span>
              <span className="font-jp text-[var(--text-muted)]">烏野高校排球部</span>
            </ScrollReveal>

            <HeadingReveal
              as="h3"
              primaryText="Karasuno High"
              accentText="volleyball club"
              className="font-display text-[clamp(2.1rem,4.5vw,3.75rem)] leading-[1] text-[var(--text-primary)] mb-4"
            />

            <LeadTextReveal
              text="From Daichi's steady command to Nishinoya's fearless defense, every crow brings something irreplaceable to the court."
              className="text-[var(--text-secondary)] text-[15px] sm:text-base leading-[1.65] max-w-[58ch] mx-auto"
            />
          </div>

          <DepthLayer offset={isCompact ? 0 : 12}>
            <div className="p-2 sm:p-3.5 rounded-2xl bg-[var(--bg-card)] theme-border shadow-[var(--shadow-card)] group">
              <div className="relative w-full aspect-[16/9] max-h-[620px] rounded-xl overflow-hidden bg-[#0C0C0B] flex items-center justify-center">
                <MaskReveal
                  direction="up"
                  delay={0.08}
                  duration={0.72}
                  settleScale={[1.035, 1]}
                  once
                  className="absolute inset-0 w-full h-full overflow-hidden flex items-center justify-center"
                >
                  <DecodedImage
                    src="/assets/aistudio/team.webp"
                    alt="Karasuno High Volleyball Club gathered beneath the Fly banner"
                    className="w-full h-full object-contain object-center transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.018]"
                  />
                </MaskReveal>
              </div>
              <div className="px-2 pt-2.5 pb-0.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                <span>Karasuno High · Miyagi Prefecture</span>
                <span className="font-jp">「飛べ」</span>
              </div>
            </div>
          </DepthLayer>
        </div>
      </div>
    </section>
  );
}
