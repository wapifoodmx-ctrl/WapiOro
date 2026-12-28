import Reading from "../reading";
import Link from "next/link";
export const metadata = { title: "Guía de compra | Oro Lozano" };
export default function Page() {
  return (
    <Reading title="Guía de compra" photo="Cadena">
      <h2>Elige una pieza</h2>
      <p>
        En la <Link href="/tienda">colección</Link>, filtra por tipo y abre una
        foto para revisar el precio en pesos mexicanos y el peso por pieza. Si
        dudas entre 14K y 18K, consulta la{" "}
        <Link href="/blog/quilates">guía de quilates</Link>.
      </p>
      <h2>Revisa tu bolsa</h2>
      <p>
        En <Link href="/carrito">Mi bolsa</Link> puedes cambiar cantidades antes
        de pagar. Para una pieza única, el máximo es una unidad. En esta demo
        usa datos ficticios para simular el pago.
      </p>
      <h2>Sigue tu pedido</h2>
      <p>
        Entra a <Link href="/cuenta">Mi cuenta</Link> con el mismo perfil y
        navegador. Abre el ticket para consultar el folio y saber si sigue
        pendiente, va en camino o ya se entregó.
      </p>
      <h2>Cuida el oro</h2>
      <p>
        Guarda cada joya por separado para evitar roces. Pasa un paño suave
        después de usarla y evita aplicar perfume directamente sobre la pieza.
      </p>
    </Reading>
  );
}
