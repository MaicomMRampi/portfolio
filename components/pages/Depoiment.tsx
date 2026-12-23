import Image from "next/image";
import { Star } from "lucide-react";

export default function Depoiment() {
  return (
    <section className="bg-night py-24 lg:py-36">
      <figure className="wrap-page">
        <div
          aria-label="Avaliação: 5 de 5 estrelas"
          className="flex gap-1 text-azure"
          role="img"
        >
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} fill="currentColor" size={26} strokeWidth={0} />
          ))}
        </div>
        <blockquote className="mt-8 max-w-[22ch] text-[clamp(2rem,5vw,4.4rem)] font-extrabold leading-[1.04] tracking-[-0.03em] [font-stretch:112%]">
          “O nosso site ficou ótimo, atendeu a nossa demanda.”
        </blockquote>
        <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
          <p className="max-w-xl text-xl leading-relaxed text-mute">
            “O seu atendimento foi excelente. Te agradeço pelo empenho e sempre
            vai ter a nossa indicação.”
          </p>
          <figcaption className="flex items-center gap-4">
            <Image
              alt="Logo da PWA Soluções Industriais"
              className="size-16 rounded-2xl object-cover"
              height={64}
              src="/images/logo.png"
              width={96}
            />
            <span className="text-lg leading-snug">
              <strong className="block">Adilson Robaldo</strong>
              CEO, PWA Soluções Industriais
            </span>
          </figcaption>
        </div>
      </figure>
    </section>
  );
}
