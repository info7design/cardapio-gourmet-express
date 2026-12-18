import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StoreMenu from "@/components/StoreMenu";
import { getStoreBySlug, listStoreSlugs } from "@/lib/stores";

export async function generateStaticParams() {
  return (await listStoreSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const store = await getStoreBySlug(slug);
  if (!store) return {};
  return {
    title: `${store.name} - Cardápio Online`,
    description: `${store.tagline} Peça online pelo WhatsApp.`,
  };
}

async function StoreContent({ params }: { params: PageProps<"/[slug]">["params"] }) {
  const { slug } = await params;
  const store = await getStoreBySlug(slug);
  if (!store) notFound();
  return <StoreMenu store={store} />;
}

export default function StorePage(props: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#f9fafb" }} />}>
      <StoreContent params={props.params} />
    </Suspense>
  );
}
