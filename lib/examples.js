import { SEED } from "./catalog-data";
// Anúncios de exemplo (do protótipo). Aparecem marcados como "Exemplo" enquanto há poucos anúncios reais.
export const EXAMPLES = SEED.map(it => ({ ...it, id: "ex-" + it.id, example: true, photos: [], created_at: "2026-01-01T00:00:00Z" }));
export const showExamples = realCount => process.env.NEXT_PUBLIC_SHOW_EXAMPLES !== "false" && realCount < 12;
