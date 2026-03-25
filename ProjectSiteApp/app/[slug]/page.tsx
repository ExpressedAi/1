import { notFound } from "next/navigation";
import { ProjectSiteShell } from "@/components/project-site-shell";
import { allSlugs, getPage, navigation } from "@/lib/site-data";

export function generateStaticParams() {
  return allSlugs.map((slug) => ({ slug }));
}

export default async function DynamicPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getPage(slug);

  if (!page) {
    notFound();
  }

  return <ProjectSiteShell page={page} navigation={navigation} />;
}
