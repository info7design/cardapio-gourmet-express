"use client";

import { useState } from "react";
import Link from "next/link";
import { STORE_TYPES } from "@/lib/storeTypes";
import type { StoreType } from "@/lib/types";
import styles from "./SignupForm.module.css";

function slugify(v: string) {
  return v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export default function SignupForm() {
  const [step, setStep] = useState(1);
  const [type, setType] = useState<StoreType | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");

  const preset = type ? STORE_TYPES[type] : null;
  const digits = whatsapp.replace(/\D/g, "");
  const valid = name.trim().length >= 2 && slug.length >= 3 && digits.length >= 10 && /\S+@\S+\.\S+/.test(email);

  function onName(v: string) {
    setName(v);
    if (!slugEdited) setSlug(slugify(v));
  }

  if (step === 3 && preset) {
    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>Tudo pronto! {preset.emoji}</h1>
          <p className={styles.sub}>
            Dados de <strong>{name}</strong> ({preset.label}) recebidos. O endereço do cardápio será:
          </p>
          <p className={styles.url}>seusaas.com/{slug}</p>
          <p className={styles.note}>
            Por enquanto este cadastro é só visual: ainda não salva dados nem cria login. Isso chega com a
            integração do banco.
          </p>
          <Link href="/" className={styles.primary}>Voltar ao início</Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.card} style={preset ? ({ "--primary": preset.primaryColor, "--primary-dark": preset.primaryColorDark } as React.CSSProperties) : undefined}>
        <p className={styles.steps}>Passo {step} de 2</p>

        {step === 1 && (
          <>
            <h1 className={styles.title}>Que tipo de negócio você tem?</h1>
            <p className={styles.sub}>Isso define as categorias iniciais do seu cardápio.</p>
            <div className={styles.types}>
              {Object.values(STORE_TYPES).map((t) => (
                <button
                  key={t.type}
                  type="button"
                  className={`${styles.type} ${type === t.type ? styles.typeActive : ""}`}
                  style={{ "--primary": t.primaryColor } as React.CSSProperties}
                  onClick={() => setType(t.type)}
                >
                  <span className={styles.emoji}>{t.emoji}</span>
                  <strong>{t.label}</strong>
                  <small>{t.description}</small>
                  <span className={styles.cats}>
                    {t.categories.map((c) => `${c.icon} ${c.name}`).join(" · ")}
                  </span>
                </button>
              ))}
            </div>
            <button className={styles.primary} disabled={!type} onClick={() => setStep(2)}>
              Continuar
            </button>
          </>
        )}

        {step === 2 && preset && (
          <>
            <h1 className={styles.title}>Dados do {preset.label.toLowerCase()}</h1>
            <label className={styles.label}>
              Nome do estabelecimento
              <input value={name} onChange={(e) => onName(e.target.value)} placeholder="Ex.: Sabor da Casa" />
            </label>
            <label className={styles.label}>
              Endereço do cardápio
              <div className={styles.slugRow}>
                <span>seusaas.com/</span>
                <input
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="sabor-da-casa"
                />
              </div>
            </label>
            <label className={styles.label}>
              WhatsApp para receber pedidos
              <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="(11) 99999-9999" inputMode="tel" />
            </label>
            <label className={styles.label}>
              E-mail
              <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" type="email" />
            </label>
            <div className={styles.actions}>
              <button className={styles.ghost} onClick={() => setStep(1)}>Voltar</button>
              <button className={styles.primary} disabled={!valid} onClick={() => setStep(3)}>
                Criar meu cardápio
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
