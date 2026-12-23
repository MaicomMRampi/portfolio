"use client";

import { PointerEvent, ReactNode, useRef } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

import { cn } from "@/lib/utils";

const spring = { stiffness: 160, damping: 20 };

/** Card que levanta do plano ao entrar na tela e inclina com o mouse. */
export function TiltCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 65%"],
  });
  const enter = useTransform(scrollYProgress, [0, 1], [38, 0]);
  const px = useSpring(useMotionValue(0), spring);
  const py = useSpring(useMotionValue(0), spring);
  const rotateX = useTransform(() => enter.get() - py.get() * 10);
  const rotateY = useTransform(() => px.get() * 12);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();

    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <div
      ref={ref}
      className="h-full [perspective:1200px]"
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
      onPointerMove={onMove}
    >
      <motion.div
        className={cn(
          "h-full origin-bottom rounded-[2rem] motion-reduce:![transform:none]",
          className,
        )}
        style={{ rotateX, rotateY }}
      >
        {children}
      </motion.div>
    </div>
  );
}
