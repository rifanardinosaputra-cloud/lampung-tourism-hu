import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MapPageClient } from "@/components/MapPageClient";
import { getCurrentUser } from "@/lib/auth";
import {
  listCategories,
  listMapDestinations,
  listRegions,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  const user = await getCurrentUser();
  const destinations = listMapDestinations({});
  const categories = listCategories(true);
  const regions = listRegions();

  return (
    <>
      <Navbar active="peta" user={user} />
      <MapPageClient
        destinations={destinations}
        categories={categories}
        regions={regions}
      />
      <Footer />
    </>
  );
}
