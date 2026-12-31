"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { JpRevealText } from "@/components/experience/jp-reveal-text";
import { scrollDirector } from "@/components/experience/motion/scroll-director";
import { NineRealmsMap } from "@/components/experience/nine-realms-map";
import { RippleDistortionImage } from "@/components/experience/ripple-distortion-image";
import { immersiveCopy, type Locale } from "@/content/immersive-copy";
import { realmWorld, realmWorldCopy, type RealmId } from "@/content/realm-world";

type Copy = (typeof immersiveCopy)[Locale];

type RealmAtlasProps = {
  copy: Copy;
  locale: Locale;
};

export function RealmAtlas({ copy, locale }: RealmAtlasProps) {
  const [activeRealm, setActiveRealm] = useState<RealmId>(realmWorld[0].id);
  const [previousRealm, setPreviousRealm] = useState<RealmId | null>(null);
  const indexRef = useRef<HTMLDivElement | null>(null);
  const activeButtonRef = useRef<HTMLButtonElement | null>(null);
  const localWorldCopy = realmWorldCopy[locale];
  const activeIndex = realmWorld.findIndex((realm) => realm.id === activeRealm);
  const active = realmWorld[activeIndex] ?? realmWorld[0];
  const activeCopy = localWorldCopy.realms[active.id];
  // The outgoing realm stays underneath, so the next one dissolves over it instead of over black.
  const stageRealms = realmWorld.filter((realm) => realm.id === previousRealm).concat(active);

  useEffect(() => {
    const index = indexRef.current;
    const button = activeButtonRef.current;
    if (!index || !button) return;

    const top = button.offsetTop;
    const bottom = top + button.offsetHeight;
    if (top < index.scrollTop) {
      index.scrollTop = top;
    } else if (bottom > index.scrollTop + index.clientHeight) {
      index.scrollTop = bottom - index.clientHeight;
    }
  }, [activeRealm]);

  const selectRealm = (id: RealmId) => {
    if (id === activeRealm) return;
    setPreviousRealm(activeRealm);
    setActiveRealm(id);
  };

  const exploreRealm = (id: RealmId) => {
    selectRealm(id);
    const stage = document.querySelector<HTMLElement>("[data-realm-stage]");
    if (stage) scrollDirector.toElement(stage, { align: "center" });
  };

  const moveSelection = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = realmWorld.length - 1;
    const next = {
      ArrowDown: activeIndex === last ? 0 : activeIndex + 1,
      ArrowUp: activeIndex === 0 ? last : activeIndex - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[next]?.focus();
  };

  return (
    <>
      <section id="realms" data-section className="ix-realm-atlas">
        <div className="ix-realm-atlas-head">
          <div className="ix-section-label">
            <span>{copy.realmsIntro.label}</span>
            <i />
            <span>九国</span>
          </div>
          <h2>
            <JpRevealText
              jp={copy.realmsIntro.titleJp}
              text={copy.realmsIntro.title}
              locale={locale}
            />
          </h2>
          <p data-reveal>{copy.realmsIntro.body}</p>
        </div>

        <div className="ix-realm-atlas-grid">
          <div className="ix-realm-stage" data-realm-stage>
            {stageRealms.map((realm) => (
              <div
                key={realm.id}
                className="ix-realm-stage-layer is-active ix-realm-stage-layer--mounted"
                aria-hidden={realm.id !== active.id || undefined}
              >
                <RippleDistortionImage
                  src={realm.image}
                  alt={realm.title}
                  active={realm.id === active.id}
                  tint="#a40c26"
                  sizes="(max-width: 760px) 100vw, 72vw"
                />
              </div>
            ))}
            <div className="ix-realm-stage-vignette" aria-hidden="true" />
            <div key={`${active.id}-meta`} className="ix-realm-stage-meta ix-state-in">
              <span>{String(activeIndex + 1).padStart(2, "0")}</span>
              <strong>{active.kanji}</strong>
            </div>
            <div key={`${active.id}-copy`} className="ix-realm-stage-copy ix-state-in">
              <small>{activeCopy.label}</small>
              <h3>{active.title}</h3>
              <p>{activeCopy.copy}</p>
            </div>
          </div>

          <div
            ref={indexRef}
            className="ix-realm-index"
            role="tablist"
            aria-orientation="vertical"
            onKeyDown={moveSelection}
            aria-label={copy.nav.realms}
          >
            {realmWorld.map((realm, index) => {
              const local = localWorldCopy.realms[realm.id];
              const selected = realm.id === active.id;
              return (
                <button
                  key={realm.id}
                  ref={selected ? activeButtonRef : undefined}
                  type="button"
                  role="tab"
                  tabIndex={selected ? 0 : -1}
                  data-realm-id={realm.id}
                  aria-selected={selected}
                  className={selected ? "is-active" : ""}
                  onClick={() => selectRealm(realm.id)}
                  onMouseEnter={() => selectRealm(realm.id)}
                  onFocus={() => selectRealm(realm.id)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <b>{realm.title}</b>
                    <small>{local.label}</small>
                  </div>
                  <em lang="ja">{realm.kanji}</em>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <NineRealmsMap locale={locale} onExploreRealm={exploreRealm} />
    </>
  );
}
