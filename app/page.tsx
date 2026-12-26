import DesignSwitcher from "@/components/DesignSwitcher";
import { getSiteData } from "@/lib/data";

// Content is edited from the admin panel, so always render fresh from the DB.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getSiteData();
  return <DesignSwitcher data={data} />;
}
