"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { BestiaryBossesChapter } from "@/components/experience/bestiary-bosses-chapter";
import { CharacterSpotlight } from "@/components/experience/character-spotlight";
import { CinematicEpilogue } from "@/components/experience/cinematic-epilogue";
import { CinematicHero } from "@/components/experience/cinematic-hero";
import {
  CinematicPreloader,
  type EntryGatewayPhase,
} from "@/components/experience/cinematic-preloader";
import { CompanionsChapter } from "@/components/experience/companions-chapter";
import { ExperiencePillars } from "@/components/experience/experience-pillars";
import { FallingSakura } from "@/components/experience/falling-sakura";
import { GameplayChapter } from "@/components/experience/gameplay-chapter";
import { KintsugiChapter } from "@/components/experience/kintsugi-chapter";
import { KintsugiLunarChapter } from "@/components/experience/kintsugi-lunar-chapter";
import { MotherMoonChapter } from "@/components/experience/mother-moon-chapter";
import { scrollDirector } from "@/components/experience/motion/scroll-director";
import { useStoryMotion } from "@/components/experience/motion/use-story-motion";
import { NavLabelSwap } from "@/components/experience/nav-label-swap";
import { RealmAtlas } from "@/components/experience/realm-atlas";
import { RememberGateway } from "@/components/experience/remember-gateway";
import { SoundToggle } from "@/components/shared/sound-toggle";
import { immersiveCopy, type Locale } from "@/content/immersive-copy";

const AUDIO_VOLUME = 0.12;
type ExperienceGate = EntryGatewayPhase | "ready";

/** Chapters without their own menu entry keep the entry of the chapter they extend. */
const navOwner: Record<string, string> = { "world-map": "realms", "kintsugi-lunar": "akari" };

export function ImmersiveExperience() {
  const root = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [locale, setLocale] = useState<Locale>("pt");
  const [gate, setGate] = useState<ExperienceGate>("loading");
  const [muted, setMuted] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("top");
  const copy = immersiveCopy[locale];
  const activeNav = navOwner[active] ?? active;
  const experienceReady = gate === "ready";
  const experienceVisible = gate === "revealing" || experienceReady;

  const finishPreload = useCallback(() => {
    setGate((current) => (current === "loading" ? "entry" : current));
  }, []);

  const finishReveal = useCallback(() => {
    setGate("ready");
  }, []);

  useEffect(() => {
    if (experienceReady) return;

    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [experienceReady]);

  useStoryMotion(root, { ready: experienceReady, locale, veilRef, onSection: setActive });

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const desktop = window.matchMedia("(min-width: 981px)");
    const closeOnDesktop = () => desktop.matches && setMenuOpen(false);

    scrollDirector.hold();
    window.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      scrollDirector.release();
      window.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [menuOpen]);

  const followAnchor = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const anchor = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!anchor || anchor.target === "_blank" || anchor.dataset.anchorOwner) return;

    const href = anchor.getAttribute("href") ?? "";
    if (href === "/remember") {
      scrollDirector.depart();
      return;
    }

    const target = href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
    if (!target) return;
    event.preventDefault();
    if (window.location.hash !== href) window.history.pushState(null, "", href);
    scrollDirector.toElement(target, { focus: true });
  };

  const changeLocale = (next: Locale) => {
    setLocale(next);
    document.documentElement.lang = next === "pt" ? "pt-BR" : "en";
  };

  const enter = (withSound: boolean) => {
    const audio = audioRef.current;
    // Deep links (such as leaving REMEMBER) are staged behind the curtains, before they open.
    const { hash } = window.location;
    const deepLink = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (deepLink) scrollDirector.toElement(deepLink);
    setGate("revealing");
    setMuted(!withSound);

    if (!audio) return;
    audio.volume = AUDIO_VOLUME;
    audio.muted = !withSound;
    void audio.play().catch(() => {
      audio.muted = true;
      setMuted(true);
    });
  };

  const toggleMute = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.volume = AUDIO_VOLUME;
      try {
        await audio.play();
      } catch {
        return;
      }
    }
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  };

  const nav = [
    ["gate", copy.nav.threshold, copy.navJp.threshold],
    ["realms", copy.nav.realms, copy.navJp.realms],
    ["akari", copy.nav.akari, copy.navJp.akari],
    ["lore", copy.nav.lore, copy.navJp.lore],
    ["eclipse", copy.nav.eclipse, copy.navJp.eclipse],
  ] as const;

  return (
    <div ref={root} className="ix-shell ix-overhaul-shell" onClickCapture={followAnchor}>
      {gate !== "ready" && (
        <CinematicPreloader
          phase={gate}
          copy={copy.enter}
          onLoaded={finishPreload}
          onChoose={enter}
          onRevealComplete={finishReveal}
        />
      )}

      <audio ref={audioRef} src="/audio/tsukihara-theme.mp3" loop preload="metadata" />

      <div
        className={experienceVisible ? "ix-experience-layer is-visible" : "ix-experience-layer"}
        aria-hidden={!experienceReady}
      >
        <div className="ix-vignette" aria-hidden="true" />
        <div className="ix-grain" aria-hidden="true" />
        <FallingSakura />

        <header className="ix-header">
          <Link href="#top" className="ix-brand" aria-label="Tsukihara">
            <span className="ix-brand-moon" />
            <span>TSUKIHARA</span>
            <small>月の原</small>
          </Link>
          <nav className="ix-nav" aria-label="Main navigation">
            {nav.map(([id, label, jp]) => (
              <Link
                key={id}
                href={`#${id}`}
                className={activeNav === id ? "is-active" : ""}
                aria-current={activeNav === id ? "location" : undefined}
              >
                <NavLabelSwap primary={label} secondary={jp} />
              </Link>
            ))}
          </nav>
          <div className="ix-header-actions">
            <div className="ix-language" role="group" aria-label={copy.languageLabel}>
              <button
                type="button"
                className={locale === "pt" ? "is-active" : ""}
                aria-pressed={locale === "pt"}
                onClick={() => changeLocale("pt")}
              >
                PT
              </button>
              <span>/</span>
              <button
                type="button"
                className={locale === "en" ? "is-active" : ""}
                aria-pressed={locale === "en"}
                onClick={() => changeLocale("en")}
              >
                EN
              </button>
            </div>
            <SoundToggle
              muted={muted}
              label={copy.nav.sound}
              onToggle={toggleMute}
              className="ix-sound"
            />
            <Link href="/remember" className="ix-remember-nav">
              REMEMBER
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              className="ix-menu"
              aria-controls="story-menu"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
            >
              {menuOpen ? copy.nav.close : copy.nav.menu}
            </button>
          </div>
        </header>

        <div
          className="ix-menu-scrim"
          data-open={menuOpen || undefined}
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
        <div
          id="story-menu"
          className="ix-mobile-menu"
          data-open={menuOpen || undefined}
          inert={!menuOpen}
        >
          {nav.map(([id, label, jp], index) => (
            <Link key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>
              <span>0{index + 1}</span>
              <b>{label}</b>
              <small lang="ja">{jp}</small>
            </Link>
          ))}
          <Link
            href="/remember"
            className="ix-mobile-menu__remember"
            onClick={() => setMenuOpen(false)}
          >
            <span>06</span>
            <b>REMEMBER</b>
          </Link>
        </div>

        <main className="ix-story ix-story-overhaul" inert={menuOpen}>
          <CinematicHero copy={copy} locale={locale} />
          <KintsugiChapter copy={copy} locale={locale} />
          <RealmAtlas copy={copy} locale={locale} />
          <CharacterSpotlight copy={copy} locale={locale} />
          <KintsugiLunarChapter locale={locale} />
          <GameplayChapter locale={locale} />
          <RememberGateway locale={locale} />
          <CompanionsChapter locale={locale} />
          <BestiaryBossesChapter locale={locale} />
          <MotherMoonChapter locale={locale} />
          <ExperiencePillars copy={copy} locale={locale} />
          <CinematicEpilogue copy={copy} locale={locale} />
        </main>
        <div ref={veilRef} className="ix-travel-veil" aria-hidden="true">
          <i />
        </div>
      </div>
    </div>
  );
}
