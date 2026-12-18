import Link from "next/link";

export default function Home() {
  return (
    <main style={{ maxWidth: 560, margin: "4rem auto", padding: "0 1rem", textAlign: "center" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 900 }}>Cardápio Digital</h1>
      <p style={{ margin: "1rem 0 2rem", color: "#6b7280" }}>
        Cada loja tem o seu cardápio em um endereço próprio.
      </p>
      <Link href="/fome-de-que" style={{ fontWeight: 700, color: "#d97706" }}>
        Ver loja de exemplo →
      </Link>
    </main>
  );
}
