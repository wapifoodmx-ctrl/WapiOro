import Reading from "../../reading";
import Link from "next/link";
export const metadata = { title: "¿Qué hace única a una pieza? | Oro Lozano" };
export default function Page() {
  return (
    <Reading title="¿Qué hace única a una pieza?" photo="Pulsera">
      <p>
        Imagina que buscas dos pulseras iguales para regalar. Si eliges un
        modelo de un lote, puedes añadir dos unidades siempre que queden
        existencias. Cada una tiene el precio indicado en la ficha.
      </p>
      <h2>Una pieza con código propio</h2>
      <p>
        Cuando una joya aparece como pieza única, su código identifica un solo
        ejemplar. Abre la ficha y comprueba el peso y el código. La bolsa solo
        permite agregar una unidad.
      </p>
      <h2>Después de la compra</h2>
      <p>
        Al confirmar el pedido, esa pieza se marca como agotada. El ticket
        conserva su código, aunque cambie el catálogo. Puedes consultarlo desde{" "}
        <Link href="/cuenta">Mi cuenta</Link>.
      </p>
    </Reading>
  );
}
