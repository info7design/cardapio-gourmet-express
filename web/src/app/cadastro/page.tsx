import type { Metadata } from "next";
import SignupForm from "@/components/SignupForm";

export const metadata: Metadata = { title: "Criar meu cardápio" };

export default function CadastroPage() {
  return <SignupForm />;
}
