import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// O Safari apaga ao fim de 7 dias as cookies escritas pelo JavaScript da página, e a pessoa teria de voltar a entrar.
// Aqui o servidor volta a escrever as mesmas cookies de sessão, que assim duram 400 dias.
const SESSION = /^sb-.+-auth-token(\.\d+)?$/;
export async function POST(){
  const store = await cookies();
  for (const { name, value } of store.getAll())
    if (value && SESSION.test(name)) store.set(name, value, { path: "/", sameSite: "lax", maxAge: 400 * 24 * 3600, secure: process.env.NODE_ENV === "production" });
  return new NextResponse(null, { status: 204 });
}
