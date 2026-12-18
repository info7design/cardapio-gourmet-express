import Link from "next/link";
import { STORE_TYPES } from "@/lib/storeTypes";

const EXAMPLES: Record<string, string> = {
  restaurante: "/sabor-da-casa",
  hamburgueria: "/fome-de-que",
};

export default function Home() {
  return (
    <main style={{ maxWidth: 560, margin: "4rem auto", padding: "0 1rem", textAlign: "center" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 900 }}>Cardápio Digital</h1>
      <p style={{ margin: "1rem 0 2rem", color: "#6b7280" }}>
        Cada loja tem o seu cardápio em um endereço próprio.
      </p>
      <div style={{ display: "grid", gap: "0.75rem" }}>
        {Object.values(STORE_TYPES).map((t) => (
          <div key={t.type} style={{ padding: "1rem", background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12 }}>
            <strong>{t.emoji} {t.label}</strong>
            <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>{t.description}</p>
            {EXAMPLES[t.type] && (
              <Link href={EXAMPLES[t.type]} style={{ fontWeight: 700, color: t.primaryColorDark }}>
                Ver exemplo →
              </Link>
            )}
          </div>
        ))}
      </div>
      <Link href="/cadastro" style={{ display: "inline-block", marginTop: "1.5rem", padding: "0.85rem 1.5rem", background: "#d97706", color: "#fff", borderRadius: 10, fontWeight: 700 }}>
        Criar meu cardápio
      </Link>
    </main>
  );
}
