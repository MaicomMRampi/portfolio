"use client";

import { FormEvent, useState } from "react";
import axios from "axios";
import { addToast } from "@heroui/toast";
import { ArrowUpRight, LoaderCircle, Send } from "lucide-react";

import { siteConfig } from "@/config/site";

const EMPTY = { name: "", email: "", message: "" };

const contacts = [
  {
    label: "WhatsApp",
    value: "(49) 99194-2288",
    href: siteConfig.links.whatsapp,
  },
  {
    label: "E-mail",
    value: "maicom.mateus@yahoo.com.br",
    href: "mailto:maicom.mateus@yahoo.com.br",
  },
  { label: "LinkedIn", value: "maicom-rampi", href: siteConfig.links.linkedin },
];

const field =
  "mt-2 w-full rounded-2xl border border-line bg-night px-5 py-4 text-lg text-fog outline-none transition-shadow focus:ring-3 focus:ring-azure";

export default function Opportunity() {
  const [values, setValues] = useState(EMPTY);
  const [sending, setSending] = useState(false);

  const change = (name: keyof typeof EMPTY, value: string) =>
    setValues((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);

    try {
      await axios.post("https://api.emailjs.com/api/v1.0/email/send", {
        service_id: "service_ud9ddr9",
        template_id: "template_z6sr29i",
        user_id: "u0NQo0sRKaS8Kg6Wc",
        template_params: {
          nome: values.name,
          mensagem: values.message,
          email: values.email,
        },
      });
      addToast({
        title: "Mensagem enviada!",
        description: "Obrigado pelo contato. Respondo em breve.",
        color: "success",
        timeout: 5000,
      });
      setValues(EMPTY);
    } catch {
      // Mantém o texto digitado para a pessoa poder tentar de novo
      addToast({
        title: "A mensagem não foi enviada.",
        description: "Tente de novo ou me chame no WhatsApp.",
        color: "danger",
        timeout: 7000,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="bg-night py-24 lg:py-36" id="contato">
      <div className="wrap-page">
        <h2 className="display max-w-[12ch] text-[clamp(2.8rem,8.4vw,8rem)]">
          Vamos criar algo incrível?
        </h2>

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="max-w-md text-xl leading-relaxed text-mute">
              Estou sempre aberto a novos desafios e oportunidades. Me conte
              sobre o seu próximo projeto.
            </p>
            <ul className="mt-10">
              {contacts.map((contact) => (
                <li key={contact.label} className="border-t border-line">
                  <a
                    className="group flex items-center justify-between gap-4 py-5"
                    href={contact.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <span className="min-w-0">
                      <span className="block text-mute">{contact.label}</span>
                      <span className="block break-words text-xl font-bold sm:text-2xl">
                        {contact.value}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                      size={28}
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <form
            className="rounded-[2rem] border border-line bg-panel p-6 sm:p-10"
            onSubmit={handleSubmit}
          >
            <label className="block font-bold" htmlFor="nome">
              Seu nome
              <input
                required
                autoComplete="name"
                className={field}
                id="nome"
                type="text"
                value={values.name}
                onChange={(e) => change("name", e.target.value)}
              />
            </label>
            <label className="mt-5 block font-bold" htmlFor="email">
              Seu e-mail
              <input
                required
                autoComplete="email"
                className={field}
                id="email"
                type="email"
                value={values.email}
                onChange={(e) => change("email", e.target.value)}
              />
            </label>
            <label className="mt-5 block font-bold" htmlFor="mensagem">
              Sua mensagem
              <textarea
                required
                className={field}
                id="mensagem"
                rows={5}
                value={values.message}
                onChange={(e) => change("message", e.target.value)}
              />
            </label>
            <button
              className="btn mt-6 w-full cursor-pointer bg-azure text-lg text-night hover:bg-ice disabled:opacity-70"
              disabled={sending}
              type="submit"
            >
              {sending ? (
                <>
                  Enviando <LoaderCircle className="animate-spin" size={20} />
                </>
              ) : (
                <>
                  Enviar mensagem <Send size={19} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
