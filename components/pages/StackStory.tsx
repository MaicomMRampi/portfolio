"use client";

import { CSSProperties, ReactNode, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import CountUp from "react-countup";
import { ArrowDownToLine, ArrowRight } from "lucide-react";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const layers = [
  {
    title: "Interface",
    text: "O que o usuário vê e toca: telas responsivas, rápidas e fáceis de manter.",
    skills: ["Next.js", "TypeScript", "React", "Tailwind CSS"],
    also: "Vite",
  },
  {
    title: "Servidor",
    text: "APIs e integrações que fazem sistemas corporativos conversarem entre si.",
    skills: ["Node.js", "APIs", "Socket.IO"],
    also: "RabbitMQ",
  },
  {
    title: "Dados",
    text: "Modelagem, relatórios gerenciais e consultas otimizadas.",
    skills: ["PostgreSQL"],
  },
  {
    title: "Deploy",
    text: "Código versionado e publicado, do primeiro commit até o ar.",
    skills: ["Git"],
    also: "Vercel",
  },
];

const stats = [
  { value: 14, label: "projetos" },
  { value: 2, label: "anos" },
  { value: 5, label: "clientes" },
  { value: 950, label: "commits" },
];

/** A cena carrega à parte; sem WebGL a página continua inteira, só sem ela. */
function StackCanvas() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = !!useReducedMotion();

  useEffect(() => {
    const container = ref.current;
    const track = container?.closest<HTMLElement>("[data-track]");

    if (!container || !track) return;
    let cancelled = false;
    let cleanup = () => {};

    const getProgress = () => {
      const range = track.offsetHeight - window.innerHeight;
      const ratio = -track.getBoundingClientRect().top / range;

      return Math.min(Math.max(ratio, 0), 1) * (layers.length + 1);
    };

    import("@/components/liquid/createLiquidScene")
      .then(({ createLiquidScene }) => {
        if (cancelled) return;
        const scene = createLiquidScene(container, { getProgress, reduced });
        const observer = new IntersectionObserver(([entry]) =>
          scene.setActive(entry.isIntersecting),
        );

        observer.observe(track);
        cleanup = () => {
          observer.disconnect();
          scene.dispose();
        };
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [reduced]);

  // No celular a máscara apaga a escultura antes de chegar no texto
  return (
    <div
      ref={ref}
      className="sticky top-0 z-10 h-svh overflow-hidden max-lg:[mask-image:linear-gradient(#000_56%,transparent_67%)]"
    />
  );
}

/** Some ao sair do centro, para o texto não disputar com a camada seguinte. */
function Panel({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const opacity = useTransform(
    scrollYProgress,
    [0.2, 0.42, 0.6, 0.78],
    [0, 1, 1, 0],
  );

  return (
    <section
      ref={ref}
      className={cn(
        "wrap-page flex min-h-svh items-end pb-10 lg:items-center lg:pb-0",
        className,
      )}
      id={id}
    >
      <motion.div
        className="relative z-20 w-full motion-reduce:!opacity-100 lg:max-w-[32rem]"
        style={{ opacity }}
      >
        {children}
      </motion.div>
    </section>
  );
}

function Letters({ text, from }: { text: string; from: number }) {
  return (
    <span className="block">
      {text.split("").map((char, i) => (
        <span
          key={i}
          className="letter"
          style={{ "--i": from + i } as CSSProperties}
        >
          {char}
        </span>
      ))}
    </span>
  );
}

export default function StackStory() {
  const reduced = !!useReducedMotion();

  return (
    <div data-track className="relative isolate bg-night text-fog" id="inicio">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* Luz azul atrás da escultura */}
        <div className="absolute inset-0 -z-10">
          <div className="sticky top-0 h-svh bg-[radial-gradient(60%_60%_at_50%_34%,#0a1734_0%,transparent_70%)] lg:bg-[radial-gradient(46%_62%_at_71%_50%,#0a1734_0%,transparent_72%)]" />
        </div>
        <StackCanvas />
      </div>

      {/* Abertura: o nome fica atrás da escultura, o resto na frente */}
      <section className="wrap-page flex min-h-svh flex-col justify-between pb-8 pt-24 sm:pt-28 lg:pb-12">
        <h1
          aria-label="Maicom Rampi"
          className="display text-[17.5vw] sm:text-[15vw] lg:text-[clamp(5.5rem,10.4vw,11.5rem)] !leading-[0.86] !tracking-[-0.05em]"
        >
          <Letters from={0} text="Maicom" />
          <Letters from={6} text="Rampi" />
        </h1>
        <div className="relative z-20 max-w-[31rem] lg:max-w-[25rem] xl:max-w-[31rem]">
          <p className="text-2xl font-bold leading-tight sm:text-3xl">
            Desenvolvedor full stack
          </p>
          <p className="mt-3 text-lg leading-relaxed text-mute">
            Transformo ideias em sistemas rápidos, seguros e escaláveis, da
            interface ao banco de dados. De Chapecó, SC.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a className="btn bg-azure text-night hover:bg-ice" href="#projetos">
              Ver projetos <ArrowRight size={19} />
            </a>
            <a
              download
              className="btn border border-line bg-panel hover:bg-raised"
              href={siteConfig.resume}
            >
              <ArrowDownToLine size={19} /> Baixar CV
            </a>
          </div>
        </div>
      </section>

      {layers.map((layer, i) => (
        <Panel key={layer.title} id={i === 0 ? "stack" : undefined}>
          <h2 className="display text-[clamp(2.6rem,6.2vw,5.6rem)]">
            {layer.title}
          </h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-mute lg:text-xl">
            {layer.text}
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {layer.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full bg-fog px-4 py-2 font-bold text-night lg:px-5 lg:text-lg"
              >
                {skill}
              </li>
            ))}
            {layer.also && (
              <li className="rounded-full border border-line bg-panel px-4 py-2 font-semibold lg:px-5 lg:text-lg">
                {layer.also}
              </li>
            )}
          </ul>
        </Panel>
      ))}

      <Panel>
        <h2 className="display text-[clamp(2.2rem,4.6vw,4.2rem)]">
          Tudo encaixado, funcionando junto.
        </h2>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="text-lg font-semibold text-mute">{stat.label}</dt>
              <dd className="display text-5xl tabular-nums lg:text-6xl">
                <CountUp
                  enableScrollSpy
                  scrollSpyOnce
                  duration={reduced ? 0 : 2}
                  end={stat.value}
                />
                +
              </dd>
            </div>
          ))}
        </dl>
      </Panel>
    </div>
  );
}
