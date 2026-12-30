import { Home } from "@/components/Home";
import { getProjects, getSettings } from "@/lib/content";

// Saving in /admin refreshes this straight away; the timer is a safety net.
export const revalidate = 3600;

export default async function HomePage() {
  const [projects, settings] = await Promise.all([getProjects(), getSettings()]);
  return <Home projects={projects} settings={settings} />;
}
