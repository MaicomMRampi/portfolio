"use client";

import { ReactNode, useRef } from "react";
import {
  motion,
  MotionValue,
  useScroll,
  useTransform,
} from "motion/react";

function StackedCard({
  children,
  index,
  total,
  progress,
}: {
  children: ReactNode;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const from = index / total;
  const depth = total - 1 - index;
  const scale = useTransform(progress, [from, 1], [1, 1 - depth * 0.05]);
  const rotateX = useTransform(progress, [from, 1], [0, depth * -4]);

  return (
    <div
      className="[perspective:1400px] lg:sticky"
      style={{ top: `${7 + index * 1.75}rem` }}
    >
      <motion.div
        className="origin-top motion-reduce:![transform:none]"
        style={{ scale, rotateX }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** No desktop os cards se empilham em profundidade; no celular, lista normal. */
export function StackedCards({ items }: { items: ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  return (
    <div ref={ref} className="flex flex-col gap-6 lg:gap-[22vh]">
      {items.map((item, i) => (
        <StackedCard
          key={i}
          index={i}
          progress={scrollYProgress}
          total={items.length}
        >
          {item}
        </StackedCard>
      ))}
    </div>
  );
}
