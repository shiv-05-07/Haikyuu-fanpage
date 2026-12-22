'use client';

import DecodedImage from './DecodedImage';
import {
  ScrollReveal,
  HeadingReveal,
  LeadTextReveal,
  ParallaxElement,
} from './MotionSystem';

export default function Story() {
  return (
    <section
      id="story"
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 paper-canvas relative overflow-hidden theme-border-b"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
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
            text="Created by Haruichi Furudate, Haikyuu!! is an uncompromising portrait of sweat, fierce rivalries, and the shared resolve to reach the summit."
            className="text-[var(--text-secondary)] text-base sm:text-lg leading-[1.65] max-w-[60ch] mx-auto"
          />
        </div>

        {/* Featured Editorial Quote */}
        <ScrollReveal
          variant="scale-up"
          className="mb-20 sm:mb-24 px-6 py-10 sm:px-12 sm:py-14 rounded-2xl surface-card text-center"
        >
          <blockquote className="font-serif-accent text-2xl sm:text-4xl text-[var(--text-primary)] leading-[1.3] max-w-[28ch] mx-auto">
            &ldquo;Talent is something you make bloom. Instinct is something you polish.&rdquo;
          </blockquote>
          <p className="mt-5 text-xs font-mono tracking-[0.12em] uppercase text-[var(--text-muted)]">
            Haikyuu!! · Editorial Philosophy
          </p>
        </ScrollReveal>

        {/* Chapter 01 Spread */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center mb-20 sm:mb-28">
          <div>
            <ScrollReveal
              variant="eyebrow"
              className="font-mono text-xs text-[var(--accent-primary)] mb-3"
            >
              01. The Little Giant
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
              Watching the Little Giant dominate the court on television, a young
              Shoyo Hinata discovered a dream that would define his life. Despite
              his height, he refused to let limitations decide his future — soaring
              higher with every rally.
            </ScrollReveal>

            <ScrollReveal
              variant="fade-up"
              delay={0.14}
              className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] font-medium"
            >
              <span>Vertical Leap</span>
              <span aria-hidden="true">·</span>
              <span>Determination</span>
              <span aria-hidden="true">·</span>
              <span>The Dream</span>
            </ScrollReveal>
          </div>

          <ScrollReveal variant="clip-reveal" delay={0.08}>
            <ParallaxElement offset={12}>
              <div className="rounded-2xl overflow-hidden theme-border bg-[var(--bg-media)] aspect-[4/3] shadow-[var(--shadow-card)] group">
                <DecodedImage
                  src="/assets/aistudio/little_giant.webp"
                  alt="Young Shoyo Hinata watching the Little Giant on television"
                  className="w-full h-full object-cover object-[50%_20%] transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
                />
              </div>
            </ParallaxElement>
          </ScrollReveal>
        </div>

        {/* Chapter 02 Spread */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center mb-20 sm:mb-28">
          <ScrollReveal
            variant="clip-reveal"
            delay={0.08}
            className="order-2 md:order-1"
          >
            <ParallaxElement offset={12}>
              <div className="rounded-2xl overflow-hidden theme-border bg-[var(--bg-media)] aspect-[4/3] shadow-[var(--shadow-card)] group">
                <DecodedImage
                  src="/assets/aistudio/the_partnership.webp"
                  alt="Shoyo Hinata and Tobio Kageyama standing across from each other at the net"
                  className="w-full h-full object-cover object-[50%_38%] transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
                />
              </div>
            </ParallaxElement>
          </ScrollReveal>

          <div className="order-1 md:order-2">
            <ScrollReveal
              variant="eyebrow"
              className="font-mono text-xs text-[var(--accent-primary)] mb-3"
            >
              02. The Partnership
            </ScrollReveal>

            <HeadingReveal
              as="h3"
              primaryText="The freak quick"
              accentText="duality"
              className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.02] text-[var(--text-primary)] mb-5"
            />

            <ScrollReveal
              as="p"
              variant="fade-up"
              delay={0.08}
              className="text-[var(--text-secondary)] text-[15px] sm:text-base leading-[1.7] mb-6 max-w-[52ch]"
            >
              Once fierce rivals, Hinata and Kageyama found themselves on the same
              side of the net at Karasuno High. Precision sets fused with relentless
              speed to forge an unstoppable quick attack that shook every powerhouse
              in Japan.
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

        {/* Full Squad Showcase */}
        <div className="pt-16 sm:pt-20 theme-border-t">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <ScrollReveal
              variant="eyebrow"
              className="font-mono text-xs text-[var(--accent-primary)] mb-3"
            >
              03. The Entire Squad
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

          <ScrollReveal variant="scale-up" delay={0.08}>
            <div className="relative w-full aspect-[16/9] max-h-[640px] rounded-2xl overflow-hidden theme-border bg-[#0C0C0B] shadow-[var(--shadow-card)] flex items-center justify-center group">
              <DecodedImage
                src="/assets/aistudio/team.webp"
                alt="Karasuno High Volleyball Club gathered beneath the Fly banner"
                className="w-full h-full object-contain object-center transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.018]"
              />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
