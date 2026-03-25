import { getDefaultPage, navigation } from "@/lib/site-data";
import { ProjectSiteShell } from "@/components/project-site-shell";

export default function HomePage() {
  return <ProjectSiteShell page={getDefaultPage()} navigation={navigation} />;
}
