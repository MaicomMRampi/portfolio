import { Archivo } from "next/font/google";

// Uma família variável só: o eixo de largura dá o contraste entre título e texto.
export const fontSans = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});
