"use client";

import { useState } from "react";
import { ArrowDownToLine, Github, Linkedin, Menu, X } from "lucide-react";

import { siteConfig } from "@/config/site";

const iconLink =
  "grid size-11 place-items-center rounded-full transition-colors hover:bg-raised";

export const Navbar = () => {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-5 sm:px-5">
      <nav
        aria-label="Principal"
        className="mx-auto max-w-5xl rounded-[1.75rem] border border-line bg-panel/90 p-1.5 text-fog backdrop-blur-md"
      >
        <div className="flex items-center justify-between gap-2">
          <a
            className="flex min-h-11 items-center rounded-full px-4 text-lg font-extrabold tracking-tight [font-stretch:115%]"
            href="#inicio"
            onClick={() => setOpen(false)}
          >
            Maicom Rampi
          </a>

          <ul className="hidden items-center lg:flex">
            {siteConfig.navItems.map((item) => (
              <li key={item.href}>
                <a
                  className="flex min-h-11 items-center rounded-full px-4 font-semibold transition-colors hover:bg-raised"
                  href={item.href}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center">
            <a
              aria-label="GitHub"
              className={iconLink}
              href={siteConfig.links.github}
              rel="noreferrer"
              target="_blank"
            >
              <Github size={20} />
            </a>
            <a
              aria-label="LinkedIn"
              className={iconLink}
              href={siteConfig.links.linkedin}
              rel="noreferrer"
              target="_blank"
            >
              <Linkedin size={20} />
            </a>
            <a
              download
              className="ml-1 hidden min-h-11 items-center gap-2 rounded-full bg-fog px-5 font-bold text-night transition-colors hover:bg-ice lg:flex"
              href={siteConfig.resume}
            >
              <ArrowDownToLine size={17} /> CV
            </a>
            <button
              aria-controls="menu-mobile"
              aria-expanded={open}
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              className="ml-1 grid size-11 place-items-center rounded-full bg-fog text-night lg:hidden"
              type="button"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {open && (
          <ul className="p-2 lg:hidden" id="menu-mobile">
            {siteConfig.navItems.map((item) => (
              <li key={item.href}>
                <a
                  className="flex min-h-12 items-center px-2 text-xl font-bold"
                  href={item.href}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a
                download
                className="flex min-h-12 items-center gap-2 px-2 text-xl font-bold text-ice"
                href={siteConfig.resume}
              >
                <ArrowDownToLine size={20} /> Baixar CV
              </a>
            </li>
          </ul>
        )}
      </nav>
    </header>
  );
};
