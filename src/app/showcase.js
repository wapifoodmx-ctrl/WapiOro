import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { money, photos } from "./data";

export default function Showcase({ products, onSelect, currency }) {
  const [index, setIndex] = useState(0);
  const available = products
    .filter((p) => p.stock)
    .sort(
      (a, b) => Number(b.photo === "Anillo") - Number(a.photo === "Anillo"),
    );
  const current = index % available.length;
  const item = available[current];
  return (
    <div className="showcase">
      <Image
        key={item?.id}
        className="featureImage"
        unoptimized
        priority
        src={photos[item?.photo] || photos.Anillo}
        width={1200}
        height={800}
        alt={item?.name || ""}
      />
      {item && (
        <button
          className="photoTarget"
          aria-label={"Ver " + item.name}
          onClick={() => onSelect(item)}
        />
      )}
      <div className="intro">
        <h1>
          Oro para <br />
          cada día.
        </h1>
        <p>Elige tu joya en oro de 14 o 18 quilates.</p>
        <Link className="primary" href="/tienda">
          Comprar oro
        </Link>
        <Link className="secondary" href="/guias">
          Guía de compra
        </Link>
      </div>
      {item && (
        <div className="featureControls">
          <button aria-live="polite" onClick={() => onSelect(item)}>
            {item.name}
            <small>
              {money(item.price)} {currency}
            </small>
          </button>
          {available.length > 1 && (
            <div>
              {[-1, 1].map((step) => (
                <button
                  key={step}
                  aria-label={step === 1 ? "Siguiente pieza" : "Pieza anterior"}
                  onClick={() =>
                    setIndex(
                      (current + step + available.length) % available.length,
                    )
                  }
                >
                  <svg
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d={step === 1 ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
                  </svg>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
