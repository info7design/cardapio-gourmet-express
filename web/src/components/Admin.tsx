"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Category, DayHours, Product, Store } from "@/lib/types";
import { STORE_TYPES } from "@/lib/storeTypes";
import { clearStoreOverride, loadStoreOverride, saveStoreOverride } from "@/lib/storeOverrides";
import styles from "./Admin.module.css";

type Tab = "produtos" | "categorias" | "horarios" | "loja";
const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const EMPTY: Omit<Product, "id"> = { categoryId: "", name: "", description: "", price: 0, image: "" };

export default function Admin({ base }: { base: Store }) {
  const [store, setStore] = useState<Store>(base);
  const [tab, setTab] = useState<Tab>("produtos");
  const [editing, setEditing] = useState<(Omit<Product, "id"> & { id?: number }) | null>(null);
  const [newCat, setNewCat] = useState({ name: "", icon: "🍽️" });
  const [saved, setSaved] = useState(false);
  const preset = STORE_TYPES[store.type];

  useEffect(() => {
    const t = setTimeout(() => {
      const o = loadStoreOverride(base.slug);
      if (o) setStore(o);
    }, 0);
    return () => clearTimeout(t);
  }, [base.slug]);

  // Every change is persisted right away (demo storage)
  function update(next: Store) {
    setStore(next);
    saveStoreOverride(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 1200);
  }

  function saveProduct() {
    if (!editing || !editing.name.trim() || !editing.categoryId) return;
    const products = editing.id
      ? store.products.map((p) => (p.id === editing.id ? ({ ...editing, id: editing.id } as Product) : p))
      : [...store.products, { ...editing, id: Math.max(0, ...store.products.map((p) => p.id)) + 1 } as Product];
    update({ ...store, products });
    setEditing(null);
  }

  function addCategory() {
    const name = newCat.name.trim();
    if (!name) return;
    const id = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-") + "-" + Date.now() % 10000;
    update({ ...store, categories: [...store.categories, { id, name, icon: newCat.icon || "🍽️", visible: true }] });
    setNewCat({ name: "", icon: "🍽️" });
  }

  const setCat = (id: string, patch: Partial<Category>) =>
    update({ ...store, categories: store.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const setDay = (i: number, patch: Partial<DayHours>) =>
    update({ ...store, hours: store.hours.map((h, j) => (j === i ? { ...h, ...patch } : h)) });

  const tabs: [Tab, string][] = [["produtos", "Produtos"], ["categorias", "Categorias"], ["horarios", "Horários"], ["loja", "Loja"]];

  return (
    <div className={styles.page} style={{ "--primary": store.primaryColor, "--primary-dark": store.primaryColorDark } as React.CSSProperties}>
      <header className={styles.header}>
        <div>
          <h1>{preset.emoji} {store.name}</h1>
          <small>Painel administrativo · dados de demonstração</small>
        </div>
        <div className={styles.headerActions}>
          {saved && <span className={styles.saved}>✓ Salvo</span>}
          <Link href={`/${store.slug}`} className={styles.btnGhost}>Ver cardápio</Link>
        </div>
      </header>

      <nav className={styles.tabs}>
        {tabs.map(([id, label]) => (
          <button key={id} className={tab === id ? styles.tabActive : ""} onClick={() => setTab(id)}>{label}</button>
        ))}
      </nav>

      <main className={styles.content}>
        {tab === "produtos" && (
          <>
            <div className={styles.bar}>
              <h2>{store.products.length} produtos</h2>
              <button className={styles.btn} onClick={() => setEditing({ ...EMPTY, categoryId: store.categories[0]?.id ?? "" })}>+ Novo produto</button>
            </div>
            {store.categories.map((c) => {
              const items = store.products.filter((p) => p.categoryId === c.id);
              return (
                <section key={c.id}>
                  <h3 className={styles.group}>{c.icon} {c.name}</h3>
                  {items.length === 0 && <p className={styles.empty}>Nenhum produto.</p>}
                  {items.map((p) => (
                    <div key={p.id} className={styles.row}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.image ? <img src={p.image} alt="" className={styles.thumb} /> : <div className={styles.thumb} />}
                      <div className={styles.grow}>
                        <strong>{p.name}</strong>
                        <small>{brl(p.price)}</small>
                      </div>
                      <button className={styles.btnGhost} onClick={() => setEditing(p)}>Editar</button>
                      <button
                        className={styles.btnDanger}
                        onClick={() => confirm(`Excluir "${p.name}"?`) && update({ ...store, products: store.products.filter((x) => x.id !== p.id) })}
                      >
                        Excluir
                      </button>
                    </div>
                  ))}
                </section>
              );
            })}
          </>
        )}

        {tab === "categorias" && (
          <>
            <div className={styles.bar}><h2>Categorias</h2></div>
            {preset.lockedCategories && (
              <p className={styles.hint}>
                Como {preset.label.toLowerCase()}, suas categorias são fixas (Pratos, Bebidas e Sobremesas). Você pode apenas mostrar ou ocultar.
              </p>
            )}
            {store.categories.map((c) => (
              <div key={c.id} className={styles.row}>
                <span className={styles.emoji}>{c.icon}</span>
                {preset.lockedCategories ? (
                  <strong className={styles.grow}>{c.name}</strong>
                ) : (
                  <input className={styles.grow} value={c.name} onChange={(e) => setCat(c.id, { name: e.target.value })} />
                )}
                <label className={styles.check}>
                  <input type="checkbox" checked={c.visible} onChange={(e) => setCat(c.id, { visible: e.target.checked })} /> Visível
                </label>
                {!preset.lockedCategories && (
                  <button
                    className={styles.btnDanger}
                    onClick={() => {
                      const n = store.products.filter((p) => p.categoryId === c.id).length;
                      if (confirm(n ? `Excluir "${c.name}" e seus ${n} produtos?` : `Excluir "${c.name}"?`))
                        update({ ...store, categories: store.categories.filter((x) => x.id !== c.id), products: store.products.filter((p) => p.categoryId !== c.id) });
                    }}
                  >
                    Excluir
                  </button>
                )}
              </div>
            ))}
            {!preset.lockedCategories && (
              <div className={styles.row}>
                <input className={styles.emojiInput} value={newCat.icon} onChange={(e) => setNewCat({ ...newCat, icon: e.target.value })} />
                <input className={styles.grow} placeholder="Nova categoria" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} />
                <button className={styles.btn} onClick={addCategory}>Adicionar</button>
              </div>
            )}
          </>
        )}

        {tab === "horarios" && (
          <>
            <div className={styles.bar}><h2>Horário de funcionamento</h2></div>
            {store.hours.map((h, i) => (
              <div key={h.day} className={styles.row}>
                <strong className={styles.day}>{h.day}</strong>
                <label className={styles.check}>
                  <input type="checkbox" checked={!h.closed} onChange={(e) => setDay(i, { closed: !e.target.checked })} /> Aberto
                </label>
                <input type="time" value={h.open} disabled={h.closed} onChange={(e) => setDay(i, { open: e.target.value })} />
                <span>às</span>
                <input type="time" value={h.close} disabled={h.closed} onChange={(e) => setDay(i, { close: e.target.value })} />
              </div>
            ))}
            <p className={styles.hint}>Fechar depois da meia-noite? Use um horário de fechamento menor que o de abertura (ex.: 18:00 às 02:00).</p>
          </>
        )}

        {tab === "loja" && (
          <>
            <div className={styles.bar}><h2>Dados da loja</h2></div>
            <div className={styles.form}>
              <label>Nome<input value={store.name} onChange={(e) => update({ ...store, name: e.target.value })} /></label>
              <label>Descrição<input value={store.tagline} onChange={(e) => update({ ...store, tagline: e.target.value })} /></label>
              <label>WhatsApp (com DDI e DDD)<input value={store.whatsapp} inputMode="tel" onChange={(e) => update({ ...store, whatsapp: e.target.value.replace(/\D/g, "") })} /></label>
              <label>Tempo de entrega<input value={store.deliveryTime ?? ""} placeholder="40-50 min" onChange={(e) => update({ ...store, deliveryTime: e.target.value })} /></label>
              <label>Taxa de entrega<input value={store.deliveryFee ?? ""} placeholder="R$ 5,00" onChange={(e) => update({ ...store, deliveryFee: e.target.value })} /></label>
              <label>Cor principal
                <input type="color" value={store.primaryColor} onChange={(e) => update({ ...store, primaryColor: e.target.value, primaryColorDark: e.target.value })} />
              </label>
            </div>
            <button
              className={styles.btnDanger}
              onClick={() => {
                if (confirm("Descartar todas as alterações e voltar aos dados de demonstração?")) {
                  clearStoreOverride(base.slug);
                  setStore(base);
                }
              }}
            >
              Restaurar dados de demonstração
            </button>
          </>
        )}
      </main>

      {editing && (
        <div className={styles.overlay} onClick={() => setEditing(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2>{editing.id ? "Editar produto" : "Novo produto"}</h2>
            <div className={styles.form}>
              <label>Nome<input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label>
              <label>Categoria
                <select value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}>
                  {store.categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </label>
              <label>Preço (R$)<input type="number" min="0" step="0.01" value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></label>
              <label>Descrição<textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></label>
              <label>URL da imagem<input value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} /></label>
            </div>
            <div className={styles.modalActions}>
              <button className={styles.btnGhost} onClick={() => setEditing(null)}>Cancelar</button>
              <button className={styles.btn} disabled={!editing.name.trim() || !editing.categoryId} onClick={saveProduct}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
