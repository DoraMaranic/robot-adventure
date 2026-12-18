"use client";

// Prozor s rezultatom nakon što Robi završi: uspjeh (zvjezdice, konfeti, raketa) ili greška.

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

import type { Outcome } from "@/game/engine";
import { useSession } from "@/lib/session";

import styles from "./ResultModal.module.css";

const FAIL: Record<Exclude<Outcome, "success">, { title: string; text: string }> = {
  crash: { title: "Ups!", text: "Robi je udario u prepreku. Pogledaj kamo gleda prije koraka." },
  notAtGoal: { title: "Skoro!", text: "Blokovi su gotovi, a Robi još nije na cilju. Dodaj još koji blok." },
  empty: { title: "Nema blokova", text: "Povuci blokove i spoji ih ispod bloka „kad krene”." },
};

const CONFETTI_COLORS = ["#40D9CB", "#FFCA55", "#FF817D", "#596BCE", "#3BB273", "#ffffff"];

type Props = {
  outcome: Outcome;
  stars: number;
  blocksUsed: number;
  optimalBlocks: number;
  next: { href: string; label: string } | null;
  mapHref: string;
  onRetry: () => void;
};

function Confetti() {
  // Nasumični položaji izračunaju se jednom, da se ne mijenjaju pri svakom crtanju.
  const [pieces] = useState(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2.2 + Math.random() * 1.8,
        size: 7 + Math.random() * 8,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: i % 3 === 0,
      })),
  );

  return (
    <div className={styles.confetti} aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 0.5,
            borderRadius: p.round ? "50%" : 2,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function ResultModal({ outcome, stars, blocksUsed, optimalBlocks, next, mapHref, onRetry }: Props) {
  const { isAnonymous } = useSession();

  if (outcome !== "success") {
    const { title, text } = FAIL[outcome];
    return (
      <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="result-title">
        <div className={`${styles.card} ${styles.failCard}`}>
          <Image src="/assets/ui/wrong.png" alt="" width={80} height={72} className={styles.failIcon} />
          <h2 id="result-title" className={styles.title}>{title}</h2>
          <p className={styles.text}>{text}</p>
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={onRetry} autoFocus>
            <Image src="/assets/ui/again.png" alt="" width={26} height={26} /> Pokušaj ponovno
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="result-title">
      <Confetti />
      <Image src="/assets/rocket/raketa1.png" alt="" width={150} height={150} className={styles.rocket} aria-hidden />

      <div className={`${styles.card} ${styles.successCard}`}>
        <Image src="/assets/ui/trophy.png" alt="" width={110} height={98} className={styles.trophy} />
        <h2 id="result-title" className={styles.title}>Bravo!</h2>
        <p className={styles.text}>Robi je stigao do cilja!</p>

        <div className={styles.stars} aria-label={`${stars} od 3 zvjezdice`}>
          {[0, 1, 2].map((i) => (
            <Image
              key={i}
              src="/assets/ui/star.png"
              alt=""
              width={86}
              height={84}
              className={`${styles.star} ${i < stars ? "" : styles.starEmpty}`}
              style={{ animationDelay: `${0.4 + i * 0.35}s` }}
            />
          ))}
        </div>

        <p className={styles.small}>
          Iskoristio si {blocksUsed} {blocksUsed === 1 ? "blok" : blocksUsed < 5 ? "bloka" : "blokova"}.
          {stars < 3 && ` Može i s ${optimalBlocks}!`}
        </p>
        {isAnonymous && (
          <p className={styles.small}>Igraš kao gost, pa se rezultat ne sprema.</p>
        )}

        <div className={styles.actions}>
          <Link href={mapHref} className={`${styles.button} ${styles.secondary}`} aria-label="Mapa levela">
            <Image src="/assets/ui/home.png" alt="" width={26} height={26} />
          </Link>
          <button type="button" className={`${styles.button} ${styles.secondary}`} onClick={onRetry}>
            <Image src="/assets/ui/again.png" alt="" width={26} height={26} /> Ponovi
          </button>
          {next && (
            <Link href={next.href} className={`${styles.button} ${styles.primary}`} autoFocus>
              {next.label}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
