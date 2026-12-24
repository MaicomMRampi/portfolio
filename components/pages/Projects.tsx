import { ArrowUpRight } from "lucide-react";

import { TiltCard } from "@/components/motion/TiltCard";
import { TiltScreen } from "@/components/motion/TiltScreen";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const projects = [
  {
    image: "/images/Financa.png",
    alt: "Painel do sistema de finanças com investimentos, contas e despesas do mês",
    title: "Sistema de controle de finanças",
    description:
      "Sistema completo para controle do orçamento pessoal: patrimônio, investimentos, contas, despesas e assinaturas.",
    technology: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "MySQL"],
  },
  {
    image: "/images/Pwa.png",
    alt: "Página de produtos do site da PWA Soluções Industriais",
    title: "Site da PWA Soluções Industriais",
    description:
      "Site profissional para uma empresa cliente, da arquitetura ao design responsivo e à implementação técnica.",
    technology: ["Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    image: "/images/logi.png",
    height: 907,
    alt: "Tela de login do Logi-Track, com um caminhão na estrada e um mapa de rotas",
    title: "Logi-Track",
    description:
      "Plataforma de gestão logística com rastreamento em tempo real. Projeto de estudo, pensado para praticar a divisão da arquitetura em módulos, cada um com a sua responsabilidade.",
    technology: ["Clean Architecture", "SOLID", "RabbitMQ", "Socket.IO"],
  },
];

const more = [
  {
    group: "Principais sistemas desenvolvidos",
    columns: "lg:grid-cols-3",
    items: [
      {
        title: "Simulador de Viabilidade Comercial",
        description:
          "Sistema interno que analisa a viabilidade financeira de projetos, com impostos, fluxo de caixa, acesso por hierarquia e etapas de aprovação.",
        tags: ["Margem", "CAPEX", "Payback", "TIR"],
      },
      {
        title: "Service Desk",
        description:
          "Agendamento de manutenções, com regras de disponibilidade no banco e atualização em tempo real.",
        tags: ["PostgreSQL", "Socket.IO"],
      },
      {
        title: "Automação de Processos",
        description:
          "Automações que reduzem tarefas manuais, integrando sistemas e processando em segundo plano.",
        tags: ["APIs", "Processamento assíncrono"],
      },
    ],
  },
  {
    group: "Projeto pessoal",
    columns: "",
    items: [
      {
        title: "Sistema de Controle de Chamados",
        description:
          "Aplicação full stack com perfis de acesso e autenticação JWT.",
        tags: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL", "JWT"],
      },
    ],
  },
];

export default function Projects() {
  return (
    <section className="overflow-x-clip bg-night py-24 lg:py-36" id="projetos">
      <div className="wrap-page">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-[clamp(2.6rem,7vw,6.5rem)]">
            Projetos em destaque
          </h2>
          <a
            className="btn border border-line bg-panel hover:bg-raised"
            href={siteConfig.links.github}
            rel="noreferrer"
            target="_blank"
          >
            Mais no GitHub <ArrowUpRight size={19} />
          </a>
        </div>

        <div className="mt-16 space-y-24 lg:mt-24 lg:space-y-40">
          {projects.map((project, i) => (
            <article
              key={project.title}
              className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
            >
              <div className={cn("lg:col-span-8", i % 2 && "lg:order-2")}>
                <TiltScreen
                  alt={project.alt}
                  height={project.height}
                  side={i % 2 ? 1 : -1}
                  src={project.image}
                />
              </div>
              <div className="lg:col-span-4">
                <h3 className="text-3xl font-extrabold leading-[1.05] tracking-tight [font-stretch:112%] lg:text-4xl">
                  {project.title}
                </h3>
                <p className="mt-4 text-lg leading-relaxed text-mute">
                  {project.description}
                </p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {project.technology.map((tec) => (
                    <li
                      key={tec}
                      className="rounded-full border border-line bg-panel px-4 py-1.5 font-semibold"
                    >
                      {tec}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {more.map(({ group, columns, items }) => (
          <div key={group} className="mt-24 lg:mt-36">
            <h3 className="display text-[clamp(1.9rem,4vw,3.6rem)]">{group}</h3>
            <div className={cn("mt-8 grid gap-6 lg:mt-12", columns)}>
              {items.map((item) => (
                <TiltCard
                  key={item.title}
                  className="flex flex-col border border-line bg-panel p-7 sm:p-9"
                >
                  <h4 className="text-2xl font-extrabold leading-[1.1] tracking-tight [font-stretch:112%] lg:text-3xl">
                    {item.title}
                  </h4>
                  <p className="mb-8 mt-4 text-lg leading-relaxed text-mute">
                    {item.description}
                  </p>
                  <ul className="mt-auto flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-line bg-raised px-4 py-1.5 font-semibold"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
