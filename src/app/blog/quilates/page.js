import Reading from "../../reading";
import Link from "next/link";
export const metadata = { title: "Oro de 14 o 18 quilates | Oro Lozano" };
export default function Page() {
  return (
    <Reading title="Oro de 14 o 18 quilates" photo="Anillo">
      <p>
        Dos anillos pueden pesar lo mismo y contener cantidades distintas de
        oro. Los quilates indican qué proporción de la aleación corresponde al
        oro, en una escala de 24 partes.
      </p>
      <h2>Una comparación de cuatro gramos</h2>
      <p>
        En un anillo macizo de 14K que pesa cuatro gramos, sin piedras ni otros
        componentes, hay aproximadamente 2.33 gramos de oro fino. En uno de 18K
        del mismo peso hay tres gramos.
      </p>
      <h2>Cómo leer la ficha</h2>
      <p>
        Busca la indicación 14K o 18K junto al nombre. Si la joya lleva piedras
        o perlas, el peso total puede incluirlas. Para comparar piezas
        similares, revisa también el diseño, el cierre y el acabado.
      </p>
      <p>
        La <Link href="/guias">guía de compra</Link> explica cómo pasar de la
        ficha al pedido.
      </p>
    </Reading>
  );
}
