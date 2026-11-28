'use client';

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
      className="py-28 px-6 bg-[#EAE5D9] dark:bg-[#141414] relative overflow-hidden transition-colors border-b border-neutral-300 dark:border-neutral-800"
    >
      {/* Halftone texture background */}
      <div className="absolute inset-0 bg-halftone opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <ScrollReveal
            variant="eyebrow"
            className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F26A21] mb-4"
          >
            <span>The Narrative</span>
            <span aria-hidden="true">·</span>
            <span>Rise of the Crows</span>
          </ScrollReveal>

          <HeadingReveal
            as="h2"
            primaryText="A TEAM THAT LEARNED TO"
            accentText="FLY"
            className="font-display text-5xl sm:text-7xl tracking-tight text-neutral-900 dark:text-neutral-50 mb-6"
          />

          <LeadTextReveal
            text="Created by Haruichi Furudate, Haikyuu!! is an uncompromising portrayal of sweat, fierce rivalries, and the unwavering desire to reach the apex."
            className="text-neutral-700 dark:text-neutral-300 text-base sm:text-lg font-normal leading-relaxed"
          />
        </div>

        {/* Featured Quote Banner */}
        <ScrollReveal
          variant="scale-up"
          className="mb-24 p-8 sm:p-12 rounded-lg bg-neutral-900 text-white border border-neutral-700 hover:border-[#F26A21]/60 transition-colors duration-300 shadow-xl relative overflow-hidden text-center"
        >
          <div className="absolute -right-10 -bottom-10 opacity-10 font-display text-9xl text-[#F26A21] pointer-events-none">
            飛べ
          </div>
          <p className="font-display text-2xl sm:text-4xl text-[#F26A21] mb-4 tracking-wide">
            &ldquo;Talent is something you make bloom. Instinct is something you polish.&rdquo;
          </p>
          <span className="text-xs uppercase tracking-widest text-neutral-400 font-bold">
            — Haikyuu!! Editorial Philosophy
          </span>
        </ScrollReveal>

        {/* Editorial Narrative Grid 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <ScrollReveal
              variant="eyebrow"
              className="text-xs font-bold uppercase tracking-widest text-[#F26A21] mb-2"
            >
              01 / The Little Giant
            </ScrollReveal>

            <HeadingReveal
              as="h3"
              primaryText="HEAVENLY LEAP FROM THE"
              accentText="SHADOWS"
              accentClassName="text-neutral-900 dark:text-neutral-100"
              className="font-display text-4xl sm:text-5xl text-neutral-900 dark:text-neutral-100 mb-6"
            />

            <ScrollReveal
              as="p"
              variant="fade-up"
              delay={0.12}
              className="text-neutral-700 dark:text-neutral-300 text-base leading-relaxed mb-6 font-normal"
            >
              Watching the Little Giant dominate the court on television, a young Shoyo Hinata discovered a dream that would define his life. Despite his height, he refused to let limitations decide his future. Inspired by that extraordinary player, he began his journey toward becoming a volleyball player who could soar above the net.
            </ScrollReveal>

            <ScrollReveal
              variant="fade-up"
              delay={0.2}
              className="flex items-center gap-4 text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400"
            >
              <span>Vertical Leap</span>
              <span aria-hidden="true">·</span>
              <span>Determination</span>
              <span aria-hidden="true">·</span>
              <span>The Dream</span>
            </ScrollReveal>
          </div>

          <ScrollReveal variant="clip-reveal" delay={0.1}>
            <ParallaxElement offset={12}>
              <div className="rounded-lg overflow-hidden border border-neutral-900 dark:border-neutral-700 hover:border-[#F26A21] transition-colors duration-300 shadow-lg bg-neutral-900">
                <img
                  src="/assets/aistudio/little_giant.webp"
                  alt="Young Shoyo Hinata watching the Little Giant on television"
                  className="w-full h-[320px] sm:h-[400px] lg:h-[430px] object-cover object-[50%_22%] hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
            </ParallaxElement>
          </ScrollReveal>
        </div>

        {/* Editorial Narrative Grid 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          <ScrollReveal
            variant="clip-reveal"
            delay={0.1}
            className="order-2 md:order-1"
          >
            <ParallaxElement offset={12}>
              <div className="rounded-lg overflow-hidden border border-neutral-900 dark:border-neutral-700 hover:border-[#F26A21] transition-colors duration-300 shadow-lg bg-neutral-900">
                <img
                  src="/assets/aistudio/the_partnership.webp"
                  alt="Shoyo Hinata and Tobio Kageyama facing each other at the net"
                  className="w-full h-[320px] sm:h-[400px] lg:h-[430px] object-cover object-[50%_38%] hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
            </ParallaxElement>
          </ScrollReveal>

          <div className="order-1 md:order-2">
            <ScrollReveal
              variant="eyebrow"
              className="text-xs font-bold uppercase tracking-widest text-[#F26A21] mb-2"
            >
              02 / The Partnership
            </ScrollReveal>

            <HeadingReveal
              as="h3"
              primaryText="THE FREAK QUICK"
              accentText="DUALITY"
              accentClassName="text-neutral-900 dark:text-neutral-100"
              className="font-display text-4xl sm:text-5xl text-neutral-900 dark:text-neutral-100 mb-6"
            />

            <ScrollReveal
              as="p"
              variant="fade-up"
              delay={0.12}
              className="text-neutral-700 dark:text-neutral-300 text-base leading-relaxed mb-6 font-normal"
            >
              Once fierce rivals, Hinata and Kageyama found themselves standing on the same side of the net at Karasuno High. Through Kageyama&apos;s precise sets and Hinata&apos;s extraordinary speed and jumping ability, they developed the freak quick attack — a weapon that would challenge even the strongest opponents.
            </ScrollReveal>

            <ScrollReveal
              variant="fade-up"
              delay={0.2}
              className="flex items-center gap-4 text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400"
            >
              <span>Rivalry</span>
              <span aria-hidden="true">·</span>
              <span>Freak Quick</span>
              <span aria-hidden="true">·</span>
              <span>Trust</span>
            </ScrollReveal>
          </div>
        </div>

        {/* Karasuno Team Introduction Section */}
        <div className="mt-28 pt-20 border-t border-neutral-300 dark:border-neutral-800">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <ScrollReveal
              variant="eyebrow"
              className="text-xs font-bold uppercase tracking-widest text-[#F26A21] mb-2"
            >
              03 / The Entire Squad
            </ScrollReveal>

            <HeadingReveal
              as="h3"
              primaryText="KARASUNO HIGH"
              accentText="VOLLEYBALL CLUB"
              className="font-display text-4xl sm:text-6xl text-neutral-900 dark:text-neutral-50 mb-4"
            />

            <LeadTextReveal
              text="United beneath the banner of the crows, Karasuno is more than a collection of talented individuals. From the dependable leadership of Daichi to Nishinoya's fearless defense, every player brings something unique to the court. Together, they fight for every point, every rally, and every opportunity to fly higher."
              className="text-neutral-700 dark:text-neutral-300 text-base font-normal leading-relaxed"
            />

            <ScrollReveal
              variant="fade-up"
              delay={0.2}
              className="flex items-center justify-center gap-4 mt-5 text-xs font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-400"
            >
              <span>Unity</span>
              <span aria-hidden="true">·</span>
              <span>Teamwork</span>
              <span aria-hidden="true">·</span>
              <span>Fly High</span>
            </ScrollReveal>
          </div>

          <ScrollReveal variant="scale-up" delay={0.12}>
            <div className="relative w-full aspect-[16/9] max-h-[680px] rounded-xl overflow-hidden border-2 border-neutral-900 dark:border-neutral-700 hover:border-[#F26A21] dark:hover:border-[#F26A21] transition-colors duration-300 shadow-2xl bg-neutral-950 flex items-center justify-center group">
              {/* Blurred, enlarged background layer to fill any surrounding space smoothly */}
              <img
                src="/assets/aistudio/team.webp"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-xl brightness-[0.42] saturate-125 pointer-events-none select-none"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/15 pointer-events-none" />
              {/* Complete, uncropped landscape team photograph in the foreground */}
              <img
                src="/assets/aistudio/team.webp"
                alt="Karasuno High Volleyball Club assembled beneath the Fly banner"
                className="relative z-10 w-full h-full object-contain object-center group-hover:scale-[1.02] transition-transform duration-700 drop-shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
                referrerPolicy="no-referrer"
              />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
