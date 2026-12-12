import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "FitPersonal | Gestão inteligente", description: "Gestão profissional para personal trainers e seus alunos." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="pt-BR"><body>{children}</body></html>; }
