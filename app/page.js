import { Suspense } from "react";
import Explore from "@/components/Explore";
import { getListings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function Home(){
  const listings = await getListings();
  return <Suspense><Explore listings={listings} /></Suspense>;
}
