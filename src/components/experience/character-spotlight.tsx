"use client";

import Image from "@/components/shared/art-image";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { JpRevealText } from "@/components/experience/jp-reveal-text";
import { immersiveCopy, type Locale } from "@/content/immersive-copy";

type Copy = (typeof immersiveCopy)[Locale];

type CharacterSpotlightProps = {
  copy: Copy;
  locale: Locale;
};

const mosaicTiles = Array.from(
  { length: 6 },
  (_, index) => `/akari-details/detail_0${index + 1}.webp`,
);

const narrative = {
  pt: {
    eyebrow: "A GUARDIÃ DO KINTSUGI LUNAR",
    title: "Se até a Lua pode esquecer, alguém precisa lembrar por ela.",
    titleJp: "月さえ忘れるなら、誰かがその代わりに覚えていなければならない。",
    lead: [
      "Akari atravessa os Nove Reinos carregando mais do que uma espada.",
      "Cada lugar que desaparece deixa nela uma marca. Cada memória perdida se torna uma cicatriz. E enquanto o Eclipse Carmesim apaga nomes, caminhos e histórias inteiras, ela escolhe fazer o oposto: lembrar, restaurar e seguir em frente com aquilo que foi quebrado.",
    ],
    thesis: ["Seu poder não nasce da ausência de feridas.", "Nasce da capacidade de carregá-las."],
    identity: "Espadachim • Guardiã Lunar • Portadora do Kintsugi",
    editorial:
      "Entre o mundo que existiu e aquele que está sendo esquecido, Akari permanece como uma das últimas ligações entre os dois.",
    lines: [
      "Sua katana responde à energia lunar.",
      "Sua máscara desperta aquilo que estava adormecido.",
      "E suas cicatrizes revelam um poder que não busca esconder o dano, mas transformá-lo.",
    ],
    quote:
      "Eu não preciso que o mundo volte a ser como era. Preciso que ele se lembre do que ainda pode ser.",
    detailLabel: "ANATOMIA DE UMA MEMÓRIA",
    completeLabel: "OS FRAGMENTOS REVELAM O TODO",
    details: [
      {
        label: "OLHAR",
        title: "Memórias deixam vestígios.",
        body: "Akari consegue perceber fragmentos que já desapareceram para todos os outros.",
        jp: "眼差し",
      },
      {
        label: "MÁSCARA KITSUNE",
        title: "O rosto entre duas existências.",
        body: "Ao vestir a máscara, Akari rompe parcialmente a fronteira entre memória, matéria e energia lunar.",
        jp: "狐面",
      },
      {
        label: "KATANA",
        title: "Uma lâmina feita para cortar aquilo que não deveria existir.",
        body: "Sua espada canaliza o Kintsugi Lunar e responde às fissuras deixadas pelo Eclipse.",
        jp: "刀",
      },
      {
        label: "VESTES",
        title: "História transformada em armadura.",
        body: "Cada camada combina tradição, combate e elementos dos antigos guardiões lunares.",
        jp: "装束",
      },
      {
        label: "KINTSUGI LUNAR",
        title: "Não esconda a ruptura. Transforme-a.",
        body: "As fissuras que percorrem seu corpo e equipamento não representam corrupção: são a manifestação visível de algo quebrado que se recusou a desaparecer.",
        jp: "月継",
      },
    ],
    closingA: "Ela não foi escolhida para salvar um mundo perfeito.",
    closingAJp: "彼女は完璧な世界を救うために選ばれたのではない。",
    closingB: "Foi escolhida para salvar um mundo quebrado.",
    closingBJp: "壊れた世界を救うために選ばれた。",
  },
  en: {
    eyebrow: "GUARDIAN OF LUNAR KINTSUGI",
    title: "If even the Moon can forget, someone has to remember for her.",
    titleJp: "月さえ忘れるなら、誰かがその代わりに覚えていなければならない。",
    lead: [
      "Akari crosses the Nine Realms carrying more than a sword.",
      "Every place that disappears leaves a mark on her. Every lost memory becomes a scar. And while the Crimson Eclipse erases names, paths and entire histories, she chooses the opposite: to remember, restore and move forward with what was broken.",
    ],
    thesis: ["Her power is not born from the absence of wounds.", "It is born from carrying them."],
    identity: "Swordswoman • Lunar Guardian • Bearer of Kintsugi",
    editorial:
      "Between the world that existed and the one being forgotten, Akari remains one of the last links between them.",
    lines: [
      "Her katana answers to lunar energy.",
      "Her mask awakens what had fallen dormant.",
      "And her scars reveal a power that does not hide damage, but transforms it.",
    ],
    quote:
      "I don't need the world to return to what it was. I need it to remember what it can still become.",
    detailLabel: "ANATOMY OF A MEMORY",
    completeLabel: "THE FRAGMENTS REVEAL THE WHOLE",
    details: [
      {
        label: "GAZE",
        title: "Memories leave traces.",
        body: "Akari can perceive fragments that have already disappeared for everyone else.",
        jp: "眼差し",
      },
      {
        label: "KITSUNE MASK",
        title: "The face between two existences.",
        body: "When she wears the mask, Akari partially breaks the boundary between memory, matter and lunar energy.",
        jp: "狐面",
      },
      {
        label: "KATANA",
        title: "A blade made to cut what should not exist.",
        body: "Her sword channels Lunar Kintsugi and responds to the fractures left by the Eclipse.",
        jp: "刀",
      },
      {
        label: "GARMENTS",
        title: "History transformed into armor.",
        body: "Every layer combines tradition, combat and elements inherited from the ancient lunar guardians.",
        jp: "装束",
      },
      {
        label: "LUNAR KINTSUGI",
        title: "Do not hide the fracture. Transform it.",
        body: "The fissures crossing her body and equipment are not corruption: they are the visible manifestation of something broken that refused to disappear.",
        jp: "月継",
      },
    ],
    closingA: "She was not chosen to save a perfect world.",
    closingAJp: "彼女は完璧な世界を救うために選ばれたのではない。",
    closingB: "She was chosen to save a broken world.",
    closingBJp: "壊れた世界を救うために選ばれた。",
  },
} as const;

export function CharacterSpotlight({ locale }: CharacterSpotlightProps) {
  const rootRef = useRef<HTMLElement>(null);
  const beat = narrative[locale];

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tiles = gsap.utils.toArray<HTMLElement>("[data-akari-mosaic-tile]", root);
    const items = gsap.utils.toArray<HTMLElement>("[data-akari-detail-item]", root);
    const progress = root.querySelector<HTMLElement>("[data-akari-detail-progress]");
    const introVisual = root.querySelector<HTMLElement>("[data-akari-intro-visual]");
    const detailStage = root.querySelector<HTMLElement>("[data-akari-details-stage]");
    const stickyStage = root.querySelector<HTMLElement>("[data-akari-details-sticky]");
    const mosaicBoard = root.querySelector<HTMLElement>("[data-akari-mosaic-board]");
    const fullFigure = root.querySelector<HTMLElement>("[data-akari-mosaic-figure]");
    const completeLabel = root.querySelector<HTMLElement>("[data-akari-complete-label]");

    const setPhase = (phase: number) => {
      const tilePhase = Math.min(tiles.length - 1, phase);
      const activeText = Math.min(items.length - 1, phase);
      const complete = phase >= tiles.length;

      tiles.forEach((tile, index) => {
        tile.classList.toggle("is-revealed", index <= tilePhase);
        tile.classList.toggle("is-current", index === tilePhase && !complete);
      });

      items.forEach((item, index) => {
        const active = index === activeText;
        item.hidden = !active;
        item.classList.toggle("is-active", active);
      });

      mosaicBoard?.classList.toggle("is-complete", complete);
      fullFigure?.classList.toggle("is-revealed", complete);
      completeLabel?.classList.toggle("is-visible", complete);
    };

    setPhase(0);

    if (reduced) {
      setPhase(tiles.length);
      return;
    }

    let removeMosaicPointerListeners: (() => void) | undefined;

    const ctx = gsap.context(() => {
      if (introVisual) {
        gsap.fromTo(
          introVisual,
          { yPercent: 5, scale: 1.04 },
          {
            yPercent: -4,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "38% top",
              scrub: 1.1,
            },
          },
        );
      }

      if (detailStage && stickyStage) {
        gsap.fromTo(
          stickyStage,
          { autoAlpha: 0.68, y: 34, clipPath: "inset(6% 0 0 0)" },
          {
            autoAlpha: 1,
            y: 0,
            clipPath: "inset(0% 0 0 0)",
            ease: "none",
            scrollTrigger: {
              trigger: detailStage,
              start: "top 92%",
              end: "top 54%",
              scrub: 0.8,
            },
          },
        );

        gsap.to(stickyStage, {
          autoAlpha: 0.42,
          y: -28,
          ease: "none",
          scrollTrigger: {
            trigger: detailStage,
            start: "bottom 120%",
            end: "bottom 88%",
            scrub: 0.85,
          },
        });
      }

      if (detailStage) {
        ScrollTrigger.create({
          trigger: detailStage,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.35,
          onUpdate: ({ progress: value }) => {
            const phases = tiles.length + 1;
            const phase = Math.min(phases - 1, Math.floor(value * phases));
            setPhase(phase);
            if (progress) gsap.set(progress, { scaleX: Math.max(0.02, value) });
          },
        });
      }

      gsap.utils.toArray<HTMLElement>("[data-akari-reveal]", root).forEach((element) => {
        gsap.fromTo(
          element,
          { y: 30, autoAlpha: 0, filter: "blur(8px)" },
          {
            y: 0,
            autoAlpha: 1,
            filter: "blur(0px)",
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: element, start: "top 88%", once: true },
          },
        );
      });

      if (mosaicBoard) {
        const onPointerMove = (event: PointerEvent) => {
          const rect = mosaicBoard.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          const rotateY = ((x / rect.width - 0.5) * 2.4).toFixed(2);
          const rotateX = ((0.5 - y / rect.height) * 1.8).toFixed(2);

          mosaicBoard.style.setProperty("--akari-cursor-x", `${x}px`);
          mosaicBoard.style.setProperty("--akari-cursor-y", `${y}px`);
          gsap.to(mosaicBoard, {
            rotateX: Number(rotateX),
            rotateY: Number(rotateY),
            duration: 0.5,
            ease: "power2.out",
            transformPerspective: 1200,
          });
        };

        const onPointerLeave = () => {
          gsap.to(mosaicBoard, {
            rotateX: 0,
            rotateY: 0,
            duration: 0.75,
            ease: "power3.out",
          });
        };

        mosaicBoard.addEventListener("pointermove", onPointerMove);
        mosaicBoard.addEventListener("pointerleave", onPointerLeave);
        removeMosaicPointerListeners = () => {
          mosaicBoard.removeEventListener("pointermove", onPointerMove);
          mosaicBoard.removeEventListener("pointerleave", onPointerLeave);
        };
      }
    }, root);

    return () => {
      removeMosaicPointerListeners?.();
      ctx.revert();
    };
  }, [locale]);

  return (
    <section ref={rootRef} id="akari" data-section className="akari-chapter">
      <div className="akari-chapter__kanji" aria-hidden="true">
        朱莉
      </div>

      <div className="akari-intro">
        <div className="akari-intro__copy">
          <p className="akari-overline" data-akari-reveal>
            <span>04</span>
            {beat.eyebrow}
          </p>
          <span className="akari-intro__jp" lang="ja" data-akari-reveal>
            {beat.titleJp}
          </span>
          <h2 data-akari-reveal>{beat.title}</h2>
          <div className="akari-intro__body" data-akari-reveal>
            {beat.lead.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="akari-intro__thesis" data-akari-reveal>
            <span>{beat.thesis[0]}</span>
            <strong>{beat.thesis[1]}</strong>
          </div>
        </div>

        <div className="akari-intro__visual" data-akari-intro-visual>
          <div className="akari-intro__halo" aria-hidden="true" />
          <Image
            src="/akari-details/akari_focus.webp"
            alt="Akari no Rei"
            fill
            quality={100}
            sizes="(max-width: 760px) 100vw, 56vw"
            className="akari-intro__focus"
          />
          <Image
            src="/akari-details/akari_full_body.webp"
            alt=""
            fill
            quality={100}
            sizes="(max-width: 760px) 90vw, 44vw"
            className="akari-intro__figure"
          />
          <span className="akari-intro__vertical" lang="ja">
            月継ノ守護者
          </span>
        </div>
      </div>

      <div className="akari-editorial">
        <div className="akari-editorial__identity" data-akari-reveal>
          <span>AKARI NO REI</span>
          <strong>{beat.identity}</strong>
        </div>
        <div className="akari-editorial__copy" data-akari-reveal>
          <p>{beat.editorial}</p>
          <ul>
            {beat.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <blockquote data-akari-reveal>“{beat.quote}”</blockquote>
        <div className="akari-editorial__relic" aria-hidden="true">
          <Image src="/akari-details/detail_06.webp" alt="" fill quality={100} sizes="28vw" />
        </div>
      </div>

      <div className="akari-details akari-details--mosaic" data-akari-details-stage>
        <div className="akari-details__sticky akari-mosaic-layout" data-akari-details-sticky>
          <div className="akari-mosaic-stage">
            <div className="akari-mosaic-board" data-akari-mosaic-board>
              <div className="akari-mosaic-figure" data-akari-mosaic-figure>
                <Image
                  src="/akari-details/akari_detailed.jpg"
                  alt=""
                  fill
                  quality={100}
                  sizes="(max-width: 760px) 88vw, 24vw"
                />
                <span className="akari-mosaic-figure__veil" />
              </div>

              <div className="akari-mosaic-grid">
                {mosaicTiles.map((image, index) => (
                  <div
                    key={image}
                    className={[
                      "akari-mosaic-tile",
                      `akari-mosaic-tile--${index + 1}`,
                      index === 0 ? "is-revealed is-current" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    data-akari-mosaic-tile
                  >
                    <Image
                      src={image}
                      alt=""
                      fill
                      quality={100}
                      sizes="(max-width: 760px) 44vw, 20vw"
                    />
                    <span className="akari-mosaic-tile__edge" />
                    <span className="akari-mosaic-tile__number">0{index + 1}</span>
                  </div>
                ))}
              </div>

              <div className="akari-mosaic-spotlight" aria-hidden="true" />
              <span className="akari-mosaic-complete" data-akari-complete-label>
                {beat.completeLabel}
              </span>
            </div>

            <div className="akari-mosaic-counter" aria-hidden="true">
              <span>01</span>
              <i />
              <span>06</span>
            </div>
          </div>

          <div className="akari-details__content akari-mosaic-copy">
            <p className="akari-overline">
              <span>朱莉</span>
              {beat.detailLabel}
            </p>
            <div className="akari-details__items">
              {beat.details.map((detail, index) => (
                <article
                  key={detail.label}
                  className={["akari-detail", index === 0 ? "is-active" : ""]
                    .filter(Boolean)
                    .join(" ")}
                  data-akari-detail-item
                  hidden={index !== 0}
                >
                  <div className="akari-detail__index">
                    <span>0{index + 1}</span>
                    <em lang="ja">{detail.jp}</em>
                  </div>
                  <div>
                    <small>{detail.label}</small>
                    <h3>{detail.title}</h3>
                    <p>{detail.body}</p>
                  </div>
                </article>
              ))}
            </div>
            <div className="akari-details__progress" aria-hidden="true">
              <i data-akari-detail-progress />
            </div>
          </div>
        </div>
      </div>

      <div className="akari-closing" data-akari-release>
        <div className="akari-closing__portrait" aria-hidden="true">
          <Image src="/akari-details/akari_exaltada.webp" alt="" fill quality={100} sizes="55vw" />
        </div>
        <div className="akari-closing__copy">
          <span lang="ja" data-akari-reveal>
            傷は記憶になる
          </span>
          <p data-akari-reveal>
            <JpRevealText
              jp={beat.closingAJp}
              text={beat.closingA}
              locale={locale}
              duration={980}
              delay={40}
            />
          </p>
          <strong data-akari-reveal>
            <JpRevealText
              jp={beat.closingBJp}
              text={beat.closingB}
              locale={locale}
              duration={1040}
              delay={100}
            />
          </strong>
        </div>
      </div>
    </section>
  );
}
