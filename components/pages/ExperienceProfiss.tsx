import { StackedCards } from "@/components/motion/StackedCards";
import { cn } from "@/lib/utils";

const jobs = [
  {
    period: "2025 – hoje",
    dates: "Desde fevereiro de 2025",
    role: "Desenvolvedor Full Stack",
    company: "MHNET Telecomunicações, Chapecó, SC",
    summary:
      "Desenvolvo sistemas corporativos de ponta a ponta: do levantamento da necessidade com as áreas de negócio até a validação e a sustentação em produção.",
    tasks: [
      "Novas funcionalidades no backend com Node.js e no frontend com React e Next.js",
      "APIs REST e integração entre sistemas",
      "Processamento assíncrono com RabbitMQ e comunicação em tempo real com Socket.IO",
      "Modelagem de dados e otimização de consultas em PostgreSQL, em cenários de alto volume",
    ],
    stack: [
      "Node.js",
      "React",
      "Next.js",
      "PostgreSQL",
      "RabbitMQ",
      "Socket.IO",
    ],
    card: "bg-azure text-night",
    chip: "bg-night text-fog",
  },
  {
    period: "2022 – 2024",
    dates: "De maio de 2022 a outubro de 2024",
    role: "Analista de Sistemas",
    company: "Precisa Tecnologia, Chapecó, SC",
    summary:
      "Transformei dados em dashboards e relatórios gerenciais para apoiar a tomada de decisão, do mapeamento dos sistemas ao treinamento dos usuários.",
    tasks: [
      "Dashboards e relatórios gerenciais com React e Next.js",
      "Criação e otimização de consultas SQL para extração e análise de dados",
      "Mapeamento e análise de sistemas e automação de processos internos",
      "Suporte técnico, treinamento de usuários e documentação técnica",
    ],
    stack: ["React", "Next.js", "PostgreSQL", "MySQL"],
    card: "border border-line bg-raised text-fog",
    chip: "bg-night text-fog",
  },
];

const period =
  "display text-[clamp(2.4rem,5vw,4.5rem)] whitespace-nowrap tabular-nums";
const role = "text-2xl font-extrabold tracking-tight [font-stretch:112%] lg:text-3xl";

export default function Experience() {
  const cards = jobs.map((job) => (
    <article
      key={job.role}
      className={cn(
        "flex flex-col justify-between gap-10 rounded-[2rem] p-7 sm:p-10 lg:min-h-[27rem] lg:p-14",
        job.card,
      )}
    >
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <p className={period}>{job.period}</p>
          <p className="mt-3 text-lg font-semibold">{job.dates}</p>
          <p className="mt-6 max-w-md text-lg leading-relaxed lg:text-xl lg:leading-relaxed">
            {job.summary}
          </p>
        </div>
        <div>
          <h3 className={role}>{job.role}</h3>
          <p className="mt-1 text-lg">{job.company}</p>
          <ul className="mt-6 list-disc space-y-3 pl-5 text-lg leading-snug">
            {job.tasks.map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ul>
        </div>
      </div>
      <ul className="flex flex-wrap gap-2">
        {job.stack.map((tec) => (
          <li
            key={tec}
            className={cn("rounded-full px-4 py-1.5 font-semibold", job.chip)}
          >
            {tec}
          </li>
        ))}
      </ul>
    </article>
  ));

  return (
    <section className="bg-night py-24 lg:py-36" id="experiencia">
      <div className="wrap-page">
        <h2 className="display mb-14 text-[clamp(2.6rem,7vw,6.5rem)] lg:mb-20">
          Experiência
        </h2>
        <StackedCards items={cards} />
      </div>
    </section>
  );
}
