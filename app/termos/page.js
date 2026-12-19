import LegalPage from "@/components/LegalPage";
import { PRIVACY, TERMS } from "@/lib/legal";
export const metadata = { title: "Termos de utilização", alternates: { canonical: "/termos" } };
export default function Page(){ return <LegalPage doc={TERMS} other={{ href: "/privacidade", doc: PRIVACY }} />; }
