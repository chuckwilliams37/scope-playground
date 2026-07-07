import { redirect } from "next/navigation";

export default async function LegacySharedRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/share/${slug}`);
}
