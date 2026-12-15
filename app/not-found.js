import Link from "next/link";
export default function NotFound(){
  return <div className="page"><h2>Não encontrado</h2><div className="empty-state">Este anúncio já não existe ou o endereço está errado.<br /><br /><Link className="btn btn-sea" href="/">Ver anúncios</Link></div></div>;
}
