import { Suspense } from "react";
import SellForm from "@/components/SellForm";
export const metadata = { title: "Publicar anúncio" };
export default function Page(){ return <Suspense><SellForm /></Suspense>; }
