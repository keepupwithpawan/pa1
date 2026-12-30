import { RoomShell } from "@/components/room/RoomShell";
import { getSettings } from "@/lib/content";

/** The public site plays on the monitor of the 3D room, so the room outlives navigation. */
export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings();
  return <RoomShell name={settings.name}>{children}</RoomShell>;
}
