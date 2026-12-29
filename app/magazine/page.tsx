import { Magazine } from "@/components/Magazine";
import { getPages } from "@/lib/content";

export const revalidate = 3600;

export default async function MagazinePage() {
  return <Magazine pages={await getPages()} />;
}
