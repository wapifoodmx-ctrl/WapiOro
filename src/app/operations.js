import { useState } from "react";
import { money } from "./data";
import {
  available,
  cost,
  day,
  payment,
  quote,
  reserve,
  round,
  status,
  summary,
  sum,
} from "./business.mjs";

export const list = (s) =>
  s
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
export const clients = (db) => db.users.filter((u) => u.role === "Cliente");
const values = (e) => Object.fromEntries(new FormData(e.currentTarget));
function exportSales(db) {
  const rows = [
    ["Folio", "Fecha CDMX", "Canal", "Venta " + db.settings.currency, "Costo"],
    ...db.orders.map((o) => [
      o.id,
      day(o.date),
      o.channel,
      o.total,
      sum(o.lines, (p) => cost(p) * p.qty),
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob([rows.map((r) => r.join(",")).join("\r\n")], { type: "text/csv" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "ventas-demo.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function Dashboard({ db, date }) {
  const s = summary(db, date);
  return (
    <>
      <div className="row">
        <p>Mes en curso en CDMX / {db.settings.currency}</p>
        <button onClick={() => exportSales(db)}>Exportar ventas CSV</button>
      </div>
      <div className="metrics">
        {[
          ["Ventas de hoy", money(s.today)],
          ["Ventas del mes", money(s.total)],
          ["Utilidad bruta estimada", money(s.profit)],
          ["Pedidos del mes", s.count],
          ["Ticket promedio", money(s.average)],
          ["Piezas disponibles", s.units],
          ["Inventario a costo", money(s.value)],
          ["Apartados activos", s.pending],
        ].map(([title, n]) => (
          <div className="metric" key={title}>
            {title}
            <strong>{n}</strong>
          </div>
        ))}
      </div>
      <div className="columns">
        {[
          ["Ventas por canal", s.channels.map(([c, n]) => [c, money(n)])],
          ["Más vendidos", s.top],
          [
            "Existencias bajas",
            s.low.map((p) => [p.name + " / " + p.lot, available(p)]),
          ],
        ].map(([title, rows]) => (
          <div key={title}>
            <h2>{title}</h2>
            {rows.length ? (
              rows.map(([k, n]) => (
                <div key={k} className="row">
                  {k}
                  <strong>{n}</strong>
                </div>
              ))
            ) : (
              <p>Sin registros.</p>
            )}
          </div>
        ))}
      </div>
      <small>
        Utilidad antes de gastos e impuestos. El costo del inventario incluye
        piezas reservadas.
      </small>
    </>
  );
}
export function ProductFields({ db, p }) {
  const fields = [
    ["category", "Categoría", list(db.settings.categories)],
    ["metal", "Metal", ["Oro", "Oro blanco", "Oro rosa"]],
    ["karat", "Quilataje", [10, 14, 18, 22, 24]],
    ["branch", "Sucursal", list(db.settings.branches)],
    ["state", "Estado", ["Disponible", "En reparación", "Bajo pedido"]],
  ];
  return (
    <>
      <div className="pair">
        {fields.map(([k, label, options]) => (
          <label key={k}>
            {label}
            <select name={k} defaultValue={p?.[k] ?? options[0]}>
              {[...new Set([...options, p?.[k]].filter(Boolean))].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
        ))}
        {[
          ["net", "Metal neto (g)"],
          ["purchase", "Adquisición"],
          ["labor", "Mano de obra"],
        ].map(([k, label]) => (
          <label key={k}>
            {label}
            <input
              type="number"
              required
              min={k === "net" ? 0.01 : 0}
              step=".01"
              name={k}
              defaultValue={p?.[k] ?? (k === "net" ? 1 : 0)}
            />
          </label>
        ))}
      </div>
      <label>
        Medidas
        <input required name="size" defaultValue={p?.size || "Estándar"} />
      </label>
      <label>
        Proveedor
        <input
          required
          name="provider"
          defaultValue={p?.provider || "Taller Centro"}
        />
      </label>
      {p && (
        <label>
          Motivo del cambio
          <input required name="reason" placeholder="Ej. Conteo físico" />
        </label>
      )}
    </>
  );
}
export function Movements({ db }) {
  return (
    <details>
      <summary>Movimientos de inventario ({db.moves.length})</summary>
      {db.moves.map((m, i) => (
        <div className="row" key={i}>
          <div>
            {m.sku} / {m.reason}
            <small>
              {new Date(m.date).toLocaleString("es-MX")} / {m.state}
            </small>
          </div>
          {m.delta > 0 ? "+" : ""}
          {m.delta} / quedan {m.stock}
        </div>
      ))}
    </details>
  );
}
export function Customer({ db, optional = false }) {
  return (
    <label>
      Cliente ficticio
      <select name="client">
        {optional && <option value="">Venta de mostrador</option>}
        {clients(db).map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
        <option value="new">Registrar cliente de muestra</option>
      </select>
    </label>
  );
}
export function identify(db, id) {
  if (id !== "new")
    return { client: clients(db).find((u) => u.id === id), users: db.users };
  const n = db.users.length + 1,
    client = {
      id: crypto.randomUUID(),
      role: "Cliente",
      name: "Cliente demo " + n,
      email: "demo" + n + "@example.com",
    };
  return { client, users: [...db.users, client] };
}
export function Holds({ db, save, say, selected, close, now }) {
  const items = db.products.filter(available),
    [id, pick] = useState(selected?.id || items[0]?.id);
  const p = items.find((i) => i.id === id) || items[0];
  function create(e) {
    e.preventDefault();
    const f = values(e),
      { client, users } = identify(db, f.client);
    try {
      const change = reserve(
        db,
        p,
        client,
        +f.price,
        +f.paid,
        f.due,
        new Date().toISOString(),
      );
      if (save({ ...change, users }, "Reserva " + change.holds[0].id)) {
        close();
        say("Apartado registrado. Saldo " + money(round(f.price - f.paid)));
      }
    } catch (err) {
      say(err.message);
    }
  }
  function pay(h, n, cancel = false) {
    if (
      cancel &&
      !confirm("¿Cancelar y simular la devolución del anticipo y los abonos?")
    )
      return;
    try {
      const change = payment(db, h.id, n, new Date().toISOString(), cancel);
      if (save(change, h.id + (cancel ? " / Liberación" : " / Abono")))
        say(
          cancel
            ? "Pieza liberada"
            : change.orders
              ? "Liquidado. Ticket " + change.orders[0].id
              : "Abono registrado",
        );
    } catch (err) {
      say(err.message);
    }
  }
  return (
    <>
      {p ? (
        <form onSubmit={create} className="work" key={p.id}>
          <label>
            Pieza
            <select
              disabled={!!selected}
              value={p.id}
              onChange={(e) => pick(e.target.value)}
            >
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.lot} / {i.name}
                </option>
              ))}
            </select>
          </label>
          <Customer db={db} />
          <label>
            Precio acordado
            <input
              name="price"
              readOnly={!!selected}
              type="number"
              required
              step=".01"
              min=".02"
              defaultValue={p.price}
            />
          </label>
          <label>
            Anticipo
            <input required type="number" name="paid" min=".01" step=".01" />
          </label>
          <label>
            Fecha límite
            <input
              name="due"
              type="date"
              required
              min={day(now)}
              defaultValue={day(+now + 2592000000)}
            />
          </label>
          <button className="primary">Registrar apartado</button>
        </form>
      ) : (
        <p>Sin piezas disponibles.</p>
      )}
      {!selected && (
        <>
          <h2>Seguimiento</h2>
          {!db.holds.length && <p>Aún no hay apartados.</p>}
          {db.holds.map((h) => {
            const balance = round(h.price - h.paid);
            return (
              <div className="row" key={h.id}>
                <div>
                  {h.id} / {h.item.name} / {h.client.name}
                  <small>
                    {h.status} / Vence {h.due} / Precio {money(h.price)} /
                    Recibido {money(h.paid)}
                  </small>
                  <details>
                    <summary>Pagos</summary>
                    {h.payments.map((a, i) => (
                      <small key={i}>
                        {day(a.date)} / {money(a.amount)}
                      </small>
                    ))}
                  </details>
                </div>
                {h.status === "Activo" && (
                  <>
                    <form
                      key={balance}
                      onSubmit={(e) => {
                        e.preventDefault();
                        pay(h, +values(e).amount);
                      }}
                    >
                      <label>
                        Saldo {money(balance)}
                        <input
                          name="amount"
                          required
                          type="number"
                          min=".01"
                          step=".01"
                          max={balance}
                          defaultValue={balance}
                        />
                      </label>
                      <button>Abonar o liquidar</button>
                    </form>
                    <button onClick={() => pay(h, 0, true)}>Cancelar</button>
                  </>
                )}
              </div>
            );
          })}
        </>
      )}
    </>
  );
}
export function Gold({ db, save, say }) {
  const [v, set] = useState({
    reference: db.reference,
    karat: 18,
    net: 4,
    labor: 600,
    stones: 0,
    extra: 0,
    margin: 25,
  });
  const q = quote(v);
  return (
    <>
      <p>
        Referencia simulada en {db.settings.currency} por gramo de oro puro. No
        corresponde al mercado.
      </p>
      <form
        className="work"
        onSubmit={(e) => {
          e.preventDefault();
          if (save({ reference: v.reference }))
            say("Referencia guardada. El catálogo conserva sus precios.");
        }}
      >
        {Object.entries({
          reference: "Oro puro por gramo",
          karat: "Quilates",
          net: "Peso neto (g)",
          labor: "Mano de obra",
          stones: "Piedras",
          extra: "Otros costos",
          margin: "Margen sobre venta (%)",
        }).map(([k, label]) => (
          <label key={k}>
            {label}
            {k === "karat" ? (
              <select
                value={v[k]}
                onChange={(e) => set({ ...v, [k]: +e.target.value })}
              >
                {[10, 14, 18, 22, 24].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                required
                step=".01"
                min={["reference", "net"].includes(k) ? 0.01 : 0}
                max={k === "margin" ? 99.99 : 9999999}
                defaultValue={v[k]}
                onChange={(e) => set({ ...v, [k]: +e.target.value })}
              />
            )}
          </label>
        ))}
        <button className="primary">Guardar referencia</button>
      </form>
      {v.margin >= 0 &&
      v.margin < 100 &&
      Object.values(v).every((n) => n >= 0) ? (
        <>
          <h2>Precio sugerido {money(q.price)}</h2>
          <p>
            Metal {money(q.metal)} / Costo total {money(q.base)}
          </p>
          <p>
            El margen es {v.margin}% del precio de venta. El incremento
            equivalente es {q.markup}% del costo.
          </p>
        </>
      ) : (
        <p>Revisa los importes y el margen inferior a 100%.</p>
      )}
    </>
  );
}
export function Settings({ db, save, say }) {
  const s = db.settings;
  return (
    <form
      className="work"
      onSubmit={(e) => {
        e.preventDefault();
        const f = values(e);
        for (const k in f)
          if (!list(f[k]).length) return say("Completa los campos.");
        if (save({ settings: { ...f, holds: !!f.holds, quotes: !!f.quotes } }))
          say("Configuración guardada");
      }}
    >
      {Object.entries({
        brand: "Nombre comercial",
        contact: "Contacto de ejemplo",
        branches: "Sucursales",
        categories: "Categorías",
        methods: "Métodos de pago",
        policy: "Política de garantía",
      }).map(([k, label]) => (
        <label key={k}>
          {label}
          <input
            name={k}
            required
            maxLength={k === "brand" ? 26 : 220}
            defaultValue={s[k]}
          />
        </label>
      ))}
      <label>
        Identidad
        <select name="accent" defaultValue={s.accent}>
          <option value="#daba80">Oro clásico</option>
          <option value="#efbba8">Oro rosa</option>
          <option value="#eee6d5">Marfil</option>
        </select>
      </label>
      <label>
        Moneda de presentación
        <select name="currency" defaultValue={s.currency}>
          <option>MXN</option>
          <option>USD</option>
        </select>
      </label>
      {["holds", "quotes"].map((k) => (
        <label key={k}>
          <input type="checkbox" name={k} defaultChecked={s[k]} />{" "}
          {k === "holds" ? "Apartados en tienda" : "Solicitudes de cotización"}
        </label>
      ))}
      <p>
        Separa listas con comas. Usa datos ficticios. Cambiar moneda solo cambia
        la etiqueta, sin conversión.
      </p>
      <button className="primary">Guardar configuración</button>
    </form>
  );
}
export function Directory({ db, save }) {
  return (
    <>
      <h2>Compras por cliente</h2>
      {clients(db).map((c) => {
        const orders = db.orders.filter((o) => o.customer === c.id);
        return (
          <details key={c.id}>
            <summary>
              {c.name} / {orders.length} pedidos /{" "}
              {money(sum(orders, (o) => o.total))}
            </summary>
            {orders.map((o) => (
              <p key={o.id}>
                {o.id} / {day(o.date)} / {money(o.total)}
              </p>
            ))}
          </details>
        );
      })}
      <h2>Cotizaciones</h2>
      {!db.quotes.length && <p>No hay solicitudes pendientes.</p>}
      {db.quotes.map((q) => (
        <div className="row" key={q.id}>
          {q.name} / {q.item} / {money(q.price)}
          {q.done ? (
            "Atendida"
          ) : (
            <button
              onClick={() =>
                save({
                  quotes: db.quotes.map((i) =>
                    i === q ? { ...i, done: true } : i,
                  ),
                })
              }
            >
              Marcar atendida
            </button>
          )}
        </div>
      ))}
    </>
  );
}
export function Cash({ db, save, say }) {
  const cash = db.cash;
  const amount = cash
    ? sum(
        db.orders.filter(
          (o) =>
            o.channel === "Mostrador" &&
            o.method === "Efectivo" &&
            o.date >= cash.date,
        ),
        (o) => o.total,
      )
    : 0;
  return (
    <details>
      <summary>
        {cash ? "Caja abierta" : "Caja cerrada"} / Simulación opcional
      </summary>
      {cash ? (
        <>
          <p>
            Fondo {money(cash.amount)} / Efectivo vendido {money(amount)}
          </p>
          <button
            onClick={() => {
              if (
                confirm("¿Cerrar caja?") &&
                save({ cash: null, lastClose: round(cash.amount + amount) })
              )
                say("Caja cerrada");
            }}
          >
            Cerrar caja
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save({
              cash: {
                date: new Date().toISOString(),
                amount: +values(e).amount,
              },
            });
          }}
        >
          <label>
            Fondo inicial
            <input
              type="number"
              required
              min="0"
              step=".01"
              name="amount"
              defaultValue="500"
            />
          </label>
          <button>Abrir caja</button>
        </form>
      )}
      {db.lastClose != null && <p>Último cierre {money(db.lastClose)}</p>}
    </details>
  );
}
