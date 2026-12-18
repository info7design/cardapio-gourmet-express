"use client";

import { STORE_TYPES } from "@/lib/storeTypes";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { CartItem, Product, Store } from "@/lib/types";
import { getOpenStatus, type OpenStatus } from "@/lib/hours";
import styles from "./Menu.module.css";

const brl = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function Menu({ store }: { store: Store }) {
  const categories = useMemo(
    () =>
      store.categories
        .filter((c) => c.visible)
        .map((c) => ({
          ...c,
          products: store.products.filter((p) => p.categoryId === c.id),
        }))
        .filter((c) => c.products.length > 0),
    [store],
  );

  const cartKey = `cart:${store.slug}`;
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [active, setActive] = useState(categories[0]?.id ?? "");
  const [status, setStatus] = useState<OpenStatus | null>(null);
  const [customer, setCustomer] = useState({ name: "", phone: "", address: "" });
  const lockScroll = useRef(false);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // Restore cart (per store) after mount, and keep open/closed status fresh
  useEffect(() => {
    const init = setTimeout(() => {
      try {
        const saved = localStorage.getItem(cartKey);
        if (saved) setCart(JSON.parse(saved));
      } catch {}
      setCartLoaded(true);
      setStatus(getOpenStatus(store.hours));
    }, 0);
    const tick = setInterval(() => setStatus(getOpenStatus(store.hours)), 60000);
    return () => {
      clearTimeout(init);
      clearInterval(tick);
    };
  }, [cartKey, store.hours]);

  useEffect(() => {
    if (cartLoaded) localStorage.setItem(cartKey, JSON.stringify(cart));
  }, [cart, cartKey, cartLoaded]);

  const offset = () =>
    (headerRef.current?.offsetHeight ?? 0) + (navRef.current?.offsetHeight ?? 0);

  // Highlight the category currently on screen
  useEffect(() => {
    const onScroll = () => {
      if (lockScroll.current) return;
      const line = offset() + 24;
      let current = categories[0]?.id ?? "";
      for (const c of categories) {
        const el = document.getElementById(`cat-${c.id}`);
        if (el && el.getBoundingClientRect().top <= line) current = c.id;
      }
      setActive(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [categories]);

  const goTo = (id: string) => {
    const el = document.getElementById(`cat-${id}`);
    if (!el) return;
    setActive(id);
    lockScroll.current = true;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - offset() - 8,
      behavior: "smooth",
    });
    setTimeout(() => (lockScroll.current = false), 700);
  };

  const add = (p: Product) =>
    setCart((c) =>
      c.some((i) => i.id === p.id)
        ? c.map((i) => (i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i))
        : [...c, { ...p, quantity: 1 }],
    );

  const change = (id: number, delta: number) =>
    setCart((c) =>
      c
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    );

  const totalItems = cart.reduce((s, i) => s + i.quantity, 0);
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const canOrder =
    cart.length > 0 && customer.name.trim() && customer.phone.trim() && customer.address.trim();

  const checkout = () => {
    const items = cart
      .map((i) => `• ${i.quantity}x ${i.name} (${brl(i.price * i.quantity)})`)
      .join("\n");
    const msg =
      `*NOVO PEDIDO - ${store.name}*\n\n` +
      `*Cliente:* ${customer.name}\n*Telefone:* ${customer.phone}\n*Endereço:* ${customer.address}\n\n` +
      `*Itens:*\n${items}\n\n*Total:* ${brl(total)}`;
    window.open(`https://wa.me/${store.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
    setCart([]);
    setCartOpen(false);
  };

  const theme = {
    "--primary": store.primaryColor,
    "--primary-dark": store.primaryColorDark,
  } as CSSProperties;

  return (
    <div className={styles.root} style={theme}>
      <header ref={headerRef} className={styles.header}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>{store.name.charAt(0)}</div>
          <h1 className={styles.logoText}>{store.name}</h1>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h2 className={styles.heroTitle}>{store.name}</h2>
          <p className={styles.heroSubtitle}>{store.tagline}</p>
          <div className={styles.chips}>
            <span className={styles.chip}>
              {STORE_TYPES[store.type].emoji} {STORE_TYPES[store.type].label}
            </span>
            {status && (
              <span className={`${styles.chip} ${styles.status}`}>
                <span className={`${styles.dot} ${status.open ? styles.dotOpen : styles.dotClosed}`} />
                {status.open ? "Aberto" : "Fechado"} · {status.text}
              </span>
            )}
            {store.deliveryTime && <span className={styles.chip}>🕒 {store.deliveryTime}</span>}
            {store.deliveryFee && <span className={styles.chip}>🛵 {store.deliveryFee}</span>}
          </div>
        </div>
      </section>

      <nav ref={navRef} className={styles.categories}>
        <div className={styles.categoriesList}>
          {categories.map((c) => (
            <button
              key={c.id}
              className={`${styles.categoryBtn} ${active === c.id ? styles.categoryActive : ""}`}
              onClick={() => goTo(c.id)}
            >
              <span>{c.icon}</span>
              {c.name}
            </button>
          ))}
        </div>
      </nav>

      <main className={styles.products}>
        {categories.map((c) => (
          <section key={c.id} id={`cat-${c.id}`} className={styles.section}>
            <h2 className={styles.sectionTitle}>
              <span>{c.icon}</span>
              {c.name}
            </h2>
            <div className={styles.grid}>
              {c.products.map((p) => (
                <article key={p.id} className={styles.card}>
                  <div className={styles.imageWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.name} loading="lazy" className={styles.image} />
                  </div>
                  <div className={styles.info}>
                    <h3 className={styles.name}>{p.name}</h3>
                    <p className={styles.desc}>{p.description}</p>
                    <div className={styles.footer}>
                      <span className={styles.price}>{brl(p.price)}</span>
                      <button
                        className={styles.addBtn}
                        onClick={() => add(p)}
                        aria-label={`Adicionar ${p.name} ao carrinho`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>

      <div className={styles.help}>
        <a
          className={styles.helpButton}
          href={`https://wa.me/${store.whatsapp}?text=${encodeURIComponent("Olá! Preciso de ajuda.")}`}
          target="_blank"
          rel="noreferrer"
        >
          <span className={styles.helpIcon}>💬</span>
          <span className={styles.helpText}>
            <strong>Precisa de Ajuda?</strong>
            <small>Fale conosco no WhatsApp</small>
          </span>
          <span className={styles.helpArrow}>›</span>
        </a>
      </div>

      {totalItems > 0 && (
        <div className={styles.cartBar}>
          <button className={styles.cartButton} onClick={() => setCartOpen(true)}>
            <span className={styles.cartIcon}>
              🛒<span className={styles.badge}>{totalItems}</span>
            </span>
            <span className={styles.cartLabel}>Ver carrinho</span>
            <span className={styles.cartTotal}>{brl(total)}</span>
          </button>
        </div>
      )}

      {cartOpen && (
        <div className={styles.overlay} onClick={() => setCartOpen(false)}>
          <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
            <div className={styles.sheetHeader}>
              <h2>Seu pedido</h2>
              <button onClick={() => setCartOpen(false)} aria-label="Fechar">
                ✕
              </button>
            </div>
            <div className={styles.sheetBody}>
              {cart.length === 0 && <p className={styles.empty}>Seu carrinho está vazio</p>}
              {cart.map((i) => (
                <div key={i.id} className={styles.cartItem}>
                  <div>
                    <strong>{i.name}</strong>
                    <div className={styles.cartItemPrice}>{brl(i.price * i.quantity)}</div>
                  </div>
                  <div className={styles.qty}>
                    <button onClick={() => change(i.id, -1)} aria-label="Diminuir">
                      −
                    </button>
                    <span>{i.quantity}</span>
                    <button onClick={() => change(i.id, 1)} aria-label="Aumentar">
                      +
                    </button>
                  </div>
                </div>
              ))}
              <div className={styles.form}>
                <input
                  placeholder="Seu nome"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                />
                <input
                  placeholder="Telefone"
                  inputMode="tel"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                />
                <input
                  placeholder="Endereço de entrega"
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                />
              </div>
            </div>
            <div className={styles.sheetFooter}>
              <div className={styles.totalRow}>
                <span>Total</span>
                <strong>{brl(total)}</strong>
              </div>
              <button className={styles.checkout} disabled={!canOrder} onClick={checkout}>
                Enviar pedido pelo WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
