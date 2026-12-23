"use client";

import { PointerEvent, useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

/** Tela com espessura: levanta do plano com o scroll e segue o cursor. */
export function TiltScreen({
  src,
  alt,
  side,
  height = 1066,
}: {
  src: string;
  alt: string;
  side: 1 | -1;
  height?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const px = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 });
  const py = useSpring(useMotionValue(0), { stiffness: 140, damping: 18 });
  const scrollX = useTransform(scrollYProgress, [0, 0.5, 1], [48, 10, -8]);
  const scrollY = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [side * -34, side * -16, side * -6],
  );
  const rotateX = useTransform(() => scrollX.get() - py.get() * 14);
  const rotateY = useTransform(() => scrollY.get() + px.get() * 18);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();

    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <div
      ref={ref}
      className="[perspective:1500px]"
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
      onPointerMove={onMove}
    >
      <motion.div
        className="relative [transform-style:preserve-3d] motion-reduce:![transform:none]"
        style={{ rotateX, rotateY }}
      >
        <div className="absolute inset-0 rounded-2xl bg-azure [transform:translateZ(-90px)]" />
        <div className="absolute inset-0 rounded-2xl bg-raised [transform:translateZ(-45px)]" />
        <div className="relative overflow-hidden rounded-2xl border border-line bg-panel p-2 sm:p-3">
          <Image
            alt={alt}
            className="h-auto w-full rounded-lg"
            height={height}
            sizes="(min-width: 1024px) 60vw, 92vw"
            src={src}
            width={1900}
          />
        </div>
      </motion.div>
    </div>
  );
}
