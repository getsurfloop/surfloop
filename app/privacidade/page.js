import LegalPage from "@/components/LegalPage";
import { PRIVACY, TERMS } from "@/lib/legal";
export const metadata = { title: "Política de privacidade", alternates: { canonical: "/privacidade" } };
export default function Page(){ return <LegalPage doc={PRIVACY} other={{ href: "/termos", doc: TERMS }} />; }
