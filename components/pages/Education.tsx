import Image from "next/image";

import { TiltCard } from "@/components/motion/TiltCard";

const courses = [
  {
    title: "AWS Academy Cloud Foundations",
    school: "AWS Academy, em andamento",
    text: "Fundamentos de computação em nuvem na AWS, da segurança à arquitetura e aos custos.",
    topics: ["IAM", "VPC", "EC2", "Lambda", "S3", "RDS", "DynamoDB"],
  },
  {
    title: "Bootcamp AWS: Cibersegurança",
    school: "DIO, 46 horas, em andamento",
    text: "Segurança em nuvem AWS, com Linux, redes, análise de vulnerabilidades e resposta a incidentes.",
    topics: ["IAM", "KMS", "GuardDuty", "Linux", "Redes", "Pentest"],
  },
];

const heading =
  "font-extrabold leading-[1.05] tracking-tight [font-stretch:112%]";

export default function Education() {
  return (
    <section className="overflow-x-clip bg-night py-24 lg:py-36" id="formacao">
      <div className="wrap-page">
        <h2 className="display text-[clamp(2.6rem,7vw,6.5rem)]">Formação</h2>

        <div className="mt-14 grid gap-6 lg:mt-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <TiltCard className="flex flex-col justify-between gap-12 bg-azure p-7 text-night sm:p-10 lg:p-14">
              <p className="text-lg font-bold">Pós-graduação em andamento</p>
              <div>
                <h3 className={`${heading} text-[clamp(2rem,4vw,3.6rem)]`}>
                  Arquitetura de Software e Soluções com IA
                </h3>
                <p className="mt-5 text-lg lg:text-xl">
                  XP Educação. Conclusão prevista para julho de 2027.
                </p>
              </div>
            </TiltCard>
          </div>

          <div className="lg:col-span-5">
            <TiltCard className="flex flex-col overflow-hidden bg-fog text-night">
              <div className="relative min-h-60 flex-1">
                <Image
                  fill
                  alt="Canudos de diploma empilhados na cerimônia de formatura"
                  className="object-cover object-right"
                  sizes="(min-width: 1024px) 34rem, 92vw"
                  src="/images/forma.jpg"
                />
              </div>
              <div className="p-7 sm:p-10">
                <h3 className={`${heading} text-2xl lg:text-3xl`}>
                  Análise e Desenvolvimento de Sistemas
                </h3>
                <p className="mt-3 text-lg">
                  Graduação concluída em 2022, complementada pela Formação Full
                  Stack de Tiago M. Medeiros.
                </p>
              </div>
            </TiltCard>
          </div>

          {courses.map((course) => (
            <div key={course.title} className="lg:col-span-6">
              <TiltCard className="flex flex-col border border-line bg-panel p-7 sm:p-10">
                <h3 className={`${heading} text-2xl lg:text-3xl`}>
                  {course.title}
                </h3>
                <p className="mt-2 text-lg font-semibold text-ice">
                  {course.school}
                </p>
                <p className="mb-8 mt-4 text-lg leading-relaxed text-mute">
                  {course.text}
                </p>
                <ul className="mt-auto flex flex-wrap gap-2">
                  {course.topics.map((topic) => (
                    <li
                      key={topic}
                      className="rounded-full border border-line bg-raised px-4 py-1.5 font-semibold"
                    >
                      {topic}
                    </li>
                  ))}
                </ul>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
