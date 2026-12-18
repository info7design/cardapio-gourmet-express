import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Admin from "@/components/Admin";
import { getStoreBySlug } from "@/lib/stores";

export const metadata: Metadata = { title: "Painel administrativo", robots: { index: false } };

async function AdminContent({ params }: { params: PageProps<"/[slug]/admin">["params"] }) {
  const { slug } = await params;
  const store = await getStoreBySlug(slug);
  if (!store) notFound();
  return <Admin base={store} />;
}

export default function AdminPage(props: PageProps<"/[slug]/admin">) {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#f9fafb" }} />}>
      <AdminContent params={props.params} />
    </Suspense>
  );
}
