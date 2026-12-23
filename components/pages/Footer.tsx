import { siteConfig } from "@/config/site";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-night py-12">
      <div className="wrap-page flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div>
          <p className="text-2xl font-extrabold tracking-tight [font-stretch:115%]">
            {siteConfig.name}
          </p>
          <p className="mt-2 text-mute">
            © {new Date().getFullYear()}. Feito com código e café em Chapecó,
            SC.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6">
          {siteConfig.navItems.map((item) => (
            <li key={item.href}>
              <a
                className="flex min-h-11 items-center font-semibold hover:text-ice"
                href={item.href}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
