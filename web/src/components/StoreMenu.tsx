"use client";

import { useEffect, useState } from "react";
import Menu from "./Menu";
import { loadStoreOverride } from "@/lib/storeOverrides";
import type { Store } from "@/lib/types";

/** Shows the menu, using changes saved by the (demo) admin when present. */
export default function StoreMenu({ store: base }: { store: Store }) {
  const [store, setStore] = useState(base);
  useEffect(() => {
    const t = setTimeout(() => {
      const o = loadStoreOverride(base.slug);
      if (o) setStore(o);
    }, 0);
    return () => clearTimeout(t);
  }, [base]);
  return <Menu key={JSON.stringify(store.categories) + store.products.length} store={store} />;
}
