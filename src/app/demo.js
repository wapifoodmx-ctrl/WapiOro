"use client";

import { BrandMark } from "./BrandMark";
import Showcase from "./showcase";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { money, photos, stages } from "./data";
import { read, write, seed } from "./storage";
import { available, status, round, cost } from "./business.mjs";
import {
  Dashboard,
  Movements,
  ProductFields,
  Cash,
  Customer,
  identify,
  Holds,
  Directory,
  Gold,
  Settings,
  list,
} from "./operations";

const links = {
  dashboard: "Resumen",
  inventario: "Inventario",
  vendedores: "Equipo",
  ticket: "Pedidos",
  apartados: "Apartados",
  oro: "Valor del oro",
  clientes: "Clientes",
  configuracion: "Configuración",
};
const paths = {
  Administrador: "/admin/dashboard",
  Vendedor: "/vendedor/pos",
  Cliente: "/",
};

function Modal({ close, children }) {
  return (
    <dialog
      aria-label="Oro Lozano"
      ref={(node) => {
        if (node && !node.open) node.showModal();
      }}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section>
        <button className="dismiss" aria-label="Cerrar" onClick={close}>
          ×
        </button>
        {children}
      </section>
    </dialog>
  );
}

export default function Demo({ route, children }) {
  const [db, setDb] = useState(() => seed(null));
  const [discount, setDiscount] = useState(0);
  const [filters, search] = useState({});
  const { settings: s } = db;
  const [view, show] = useState("");
  const [selected, select] = useState(null);
  const [single, setSingle] = useState(false);
  const [filter, setFilter] = useState("Todas");
  const [notice, say] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    function load() {
      try {
        setDb(read());
      } catch {
        say("No se pudo leer el almacenamiento local.");
      }
      setReady(true);
    }
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);
  function save(change, reason) {
    try {
      setDb(write(db, change, reason));
      return true;
    } catch (error) {
      say(error.message);
      return false;
    }
  }
  function reset() {
    if (
      confirm(
        "¿Restaurar el ejemplo inicial? Se perderán las operaciones de esta demo.",
      ) &&
      save(seed(new Date().toISOString()), "Restauración")
    )
      window.location.reload();
  }
  const { products, users, orders } = db;
  const user = users.find((u) => u.id === db.current);
  const pos = route === "pos";
  const home = route === "tienda";
  const shop =
    home || ["catalogo", "cuenta", "carrito", "contenido"].includes(route);
  const staff = users.filter((u) => u.role !== "Cliente");
  const cartKey = pos ? "pos" : "cart";
  const cart = db[cartKey];
  const lines = products
    .filter((p) => cart[p.id])
    .map((p) => ({ ...p, qty: cart[p.id] }));
  const count = lines.reduce((n, p) => n + p.qty, 0);
  const subtotal = round(lines.reduce((n, p) => n + p.qty * p.price, 0));
  const total = round(subtotal * (pos ? 1 - discount / 100 : 1));
  const close = () => {
    show("");
    say("");
  };
  function open(panel, item = null) {
    setSingle(item?.single || false);
    select(item);
    say("");
    show(panel);
  }
  function adjust(p, delta) {
    const qty = (cart[p.id] || 0) + delta;
    if (
      qty >= 0 &&
      qty <= available(products.find((i) => i.id === p.id)) &&
      save({ [cartKey]: { ...cart, [p.id]: qty } })
    )
      show("cart");
  }
  function checkout(e) {
    e.preventDefault();
    if (!count || lines.some((p) => p.qty > available(p)) || total <= 0)
      return say("Revisa existencias y descuento.");
    const form = new FormData(e.target),
      { client, users: updated } = identify(db, form.get("client"));
    const otherKey = pos ? "cart" : "pos";
    const remaining = { ...db[otherKey] };
    for (const p of lines)
      remaining[p.id] = Math.min(remaining[p.id] || 0, p.stock - p.qty);
    const order = {
      id: "OL-" + (1001 + orders.length),
      lines,
      total,
      date: new Date().toISOString(),
      name: pos ? client?.name || "Mostrador" : user.name,
      customer: pos ? client?.id || null : user.id,
      channel: pos ? "Mostrador" : "Tienda",
      method: pos ? form.get("method") : "Mercado Pago",
      discount: pos ? discount : 0,
      address: pos ? "" : new FormData(e.target).get("address").trim(),
      seller: pos
        ? user?.role === "Vendedor"
          ? user.name
          : "Mostrador"
        : "Tienda en línea",
      stage: pos ? 2 : 0,
    };
    if (
      save(
        {
          products: products.map((p) => ({
            ...p,
            stock: p.stock - (cart[p.id] || 0),
          })),
          users: updated,
          orders: [order, ...orders],
          [cartKey]: {},
          [otherKey]: remaining,
        },
        "Venta " + order.id,
      )
    ) {
      setDiscount(0);
      open("receipt", order);
    }
  }
  function edit(e) {
    e.preventDefault();
    const row = Object.fromEntries(new FormData(e.target));
    for (const field in row) row[field] = row[field].trim();
    if (Object.values(row).includes(""))
      return say("Completa todos los campos.");
    row.id = selected?.id || crypto.randomUUID();
    const items = db[view];
    if (view === "users") {
      if (shop) {
        if (selected) return;
        row.role = "Cliente";
      } else if (
        pos ||
        selected?.role === "Cliente" ||
        !["Administrador", "Vendedor"].includes(row.role)
      )
        return;
    }
    const unique = view === "users" ? "email" : "lot";
    if (
      items.some(
        (i) =>
          i.id !== row.id &&
          i[unique].toLowerCase() === row[unique].toLowerCase(),
      )
    )
      return say(
        unique === "lot"
          ? "Ese código de pieza o lote ya existe."
          : "Ese correo ya existe. Elige el perfil en Cuenta.",
      );
    if (view === "products") {
      row.single = single;
      row.reserved = selected?.reserved || 0;
      if (row.reserved) return say("Cierra el apartado antes de editar.");
      if (single) row.stock = selected?.stock ?? 1;
      {
        if (
          orders.some((o) =>
            o.lines.some(
              (l) =>
                l.single &&
                l.lot.toLowerCase() === row.lot.toLowerCase() &&
                l.id !== row.id,
            ),
          )
        )
          return say("Esa pieza ya se vendió.");
      }
      for (const field of [
        "price",
        "weight",
        "stock",
        "karat",
        "net",
        "purchase",
        "labor",
      ])
        row[field] = Number(row[field]);
      if (row.net > row.weight) return say("El peso neto supera al bruto.");
      if (Math.max(db.cart[row.id] || 0, db.pos[row.id] || 0) > available(row))
        return say(
          "Retira primero las piezas del carrito o del punto de venta.",
        );
    }
    const changes = {
      [view]: selected
        ? items.map((i) => (i.id === row.id ? row : i))
        : [...items, row],
    };
    if (view === "users" && (shop || pos)) changes.current = row.id;
    if (save(changes, row.reason || "Alta")) {
      if (shop || pos) show(count ? "cart" : "account");
      else close();
      say("Registro guardado");
    }
  }
  function remove(group, item) {
    if (item.role === "Cliente") return;
    if (item.single && !item.stock)
      return say("Una pieza vendida conserva su historial.");
    if (item.reserved) return say("Hay apartados activos.");
    if (group === "products" && (db.cart[item.id] || db.pos[item.id]))
      return say("Retira la pieza del carrito o del punto de venta.");
    if (confirm("¿Eliminar " + item.name + "?")) {
      save({
        [group]: db[group].filter((i) => i.id !== item.id),
        current: group === "users" && db.current === item.id ? "" : db.current,
      });
    }
  }
  const visibleOrders =
    shop || pos
      ? orders.filter((o) =>
          pos ? o.channel === "Mostrador" : o.customer === user?.id,
        )
      : orders;
  function tickets(list) {
    return list.length ? (
      list.map((o) => (
        <div className="row" key={o.id}>
          <div>
            <strong>
              {o.id} / {o.name}
            </strong>
            <small>
              {new Date(o.date).toLocaleString("es-MX")} / {o.seller}
            </small>
          </div>
          <span>{money(o.total)}</span>
          {shop || pos ? (
            <span>{stages[o.stage]}</span>
          ) : (
            <select
              aria-label={"Estado " + o.id}
              value={o.stage}
              onChange={(e) =>
                save({
                  orders: orders.map((i) =>
                    i.id === o.id ? { ...i, stage: Number(e.target.value) } : i,
                  ),
                })
              }
            >
              {stages.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
          )}
          <button onClick={() => open("receipt", o)}>Ver ticket</button>
        </div>
      ))
    ) : (
      <p>Aún no hay pedidos.</p>
    );
  }
  const group = route === "inventario" ? "products" : "users";
  const now = ready ? new Date() : null;
  const matched = products.filter(
    (p) =>
      (filter === "Todas" || p.category === filter) &&
      (!filters.k || p.karat === +filters.k) &&
      (!filters.state || status(p) === filters.state) &&
      (!filters.price || p.price <= +filters.price) &&
      (!filters.weight || p.weight <= +filters.weight) &&
      [p.name, p.lot, p.category]
        .join(" ")
        .toLowerCase()
        .includes((filters.q || "").trim().toLowerCase()),
  );
  const tools = (
    <div
      className="tools"
      onChange={(e) => search({ ...filters, [e.target.name]: e.target.value })}
    >
      <input
        name="q"
        aria-label="Buscar"
        placeholder="Nombre o SKU"
        defaultValue={filters.q}
      />
      <select name="k" aria-label="Quilataje" defaultValue={filters.k}>
        <option value="">Quilataje</option>
        {[10, 14, 18, 22, 24].map((n) => (
          <option value={n} key={n}>
            {n}K
          </option>
        ))}
      </select>
      <select
        name="state"
        aria-label="Disponibilidad"
        defaultValue={filters.state}
      >
        <option value="">Disponibilidad</option>
        {[
          "Disponible",
          "Apartado",
          "Bajo pedido",
          "En reparación",
          "Agotado",
          "Vendido",
        ].map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
      <input
        name="price"
        type="number"
        min="0"
        aria-label="Precio máximo"
        placeholder={"Máximo " + s.currency}
      />
      <input
        name="weight"
        type="number"
        step=".01"
        min="0"
        aria-label="Peso máximo"
        placeholder="Máximo en g"
      />
      <button
        onClick={(e) => {
          for (const el of e.target.parentNode.querySelectorAll("input,select"))
            el.value = "";
          search({});
          setFilter("Todas");
        }}
      >
        Limpiar
      </button>
    </div>
  );
  const ops = { db, save, say, close, now };
  return (
    <div style={{ "--gold": s.accent }} className="app">
      <div className="demoBar">
        <button onClick={() => open("guide")}>Demo / Recorrido</button>
        <Link href="/tienda">Tienda</Link>
        <Link href="/admin/dashboard">Panel</Link>
        <Link href="/vendedor/pos">Punto de venta</Link>
      </div>
      {!ready && <progress aria-label="Cargando demostración" />}
      <header>
        <nav>
          <Link className="brand" href="/">
            <BrandMark className="seal" />
            {s.brand}
          </Link>
          <div className="actions">
            {shop ? (
              <div className="shopLinks">
                <Link href="/tienda">Colección</Link>
                <Link href="/guias">Guías</Link>
                <Link href="/blog">Blog</Link>
              </div>
            ) : (
              <Link href="/tienda">Tienda</Link>
            )}
            <button onClick={() => open("account")}>
              {user?.name.split(" ")[0] || "Cuenta"}
            </button>
            {(shop || pos) && (
              <button className="bag" onClick={() => open("cart")}>
                <svg
                  width="19"
                  height="22"
                  viewBox="0 0 24 26"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="M4 8h16l2 16H2zM8 11V6a4 4 0 0 1 8 0v5" />
                </svg>
                {pos ? "Ticket" : "Bolsa"} ({count})
              </button>
            )}
          </div>
        </nav>
      </header>
      <main inert={!ready}>
        {home && (
          <Showcase
            currency={s.currency}
            products={products.filter(available)}
            onSelect={(p) => open("detail", p)}
          />
        )}
        {children ||
          (route === "cuenta" ? (
            <section>
              <h1>Mi cuenta</h1>
              {user?.role === "Cliente" ? (
                <>
                  <p>
                    {user.name} / {user.email}
                  </p>
                  <h2>Mis pedidos</h2>
                  {tickets(visibleOrders)}
                </>
              ) : (
                <p>
                  Entra con tu perfil de cliente para consultar tus compras y
                  seguir los envíos.
                </p>
              )}
              <button className="primary" onClick={() => open("account")}>
                {user ? "Cambiar perfil" : "Entrar o registrarme"}
              </button>{" "}
              <Link href="/tienda">Ver colección</Link>
            </section>
          ) : route === "carrito" ? (
            <section>
              <h1>Mi bolsa</h1>
              {lines.map((p) => (
                <div className="row" key={p.id}>
                  {p.qty} × {p.name}
                  <span>{money(p.price * p.qty)}</span>
                </div>
              ))}
              {count ? (
                <>
                  <h2>
                    {money(total)} {s.currency}
                  </h2>
                  <button className="primary" onClick={() => open("cart")}>
                    Revisar y pagar
                  </button>
                </>
              ) : (
                <p>Tu bolsa está vacía.</p>
              )}{" "}
              <Link href="/tienda">Ver colección</Link>
            </section>
          ) : shop || pos ? (
            <section id="coleccion">
              <div className="row heading">
                {pos ? (
                  <h1>Punto de venta</h1>
                ) : !home ? (
                  <h1>Comprar oro</h1>
                ) : (
                  <h2>La colección</h2>
                )}
                <select
                  aria-label="Filtrar por tipo"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  {[
                    "Todas",
                    ...new Set([
                      ...list(s.categories),
                      ...products.map((p) => p.category),
                    ]),
                  ].map((f) => (
                    <option key={f} value={f}>
                      {f === "Todas" ? "Todas las piezas" : f}
                    </option>
                  ))}
                </select>
              </div>
              {pos && <Cash {...ops} />}
              {tools}
              <div className="grid">
                {matched.map((p) => (
                  <article key={p.id}>
                    <button className="piece" onClick={() => open("detail", p)}>
                      <Image
                        src={photos[p.photo]}
                        width={600}
                        height={500}
                        alt={p.name}
                        unoptimized
                      />
                      <span>{p.name}</span>
                    </button>
                    <div className="row">
                      <div>
                        {money(p.price)} {s.currency}
                        <small>
                          {p.weight} g {p.single && " / Pieza única"} {p.karat}K
                          / {p.lot}{" "}
                          {pos && "/ " + available(p) + " disponibles"}
                        </small>
                      </div>
                      <button
                        disabled={available(p) <= (cart[p.id] || 0)}
                        onClick={() => adjust(p, 1)}
                      >
                        {!available(p)
                          ? status(p)
                          : p.stock === cart[p.id]
                            ? "En bolsa"
                            : "Agregar"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              {!matched.length && (
                <p>Sin resultados. Prueba quitar un filtro.</p>
              )}
              {pos && (
                <>
                  <h2>Ventas de mostrador</h2>
                  {tickets(visibleOrders)}
                </>
              )}
            </section>
          ) : (
            <section>
              <nav className="tabs">
                {Object.entries(links).map(([url, title]) => (
                  <Link
                    aria-current={url === route ? "page" : undefined}
                    key={url}
                    href={"/admin/" + url}
                  >
                    {title}
                  </Link>
                ))}
              </nav>
              <h1>{links[route]}</h1>
              {route === "dashboard" && now && (
                <>
                  <Dashboard db={db} date={now} />
                  <h2>Actividad reciente</h2>
                  {tickets(orders.slice(0, 5))}
                  <Movements db={db} />
                </>
              )}
              {route === "apartados" && now && <Holds {...ops} />}
              {route === "oro" && ready && <Gold {...ops} />}
              {route === "configuracion" && ready && <Settings {...ops} />}
              {route === "clientes" && <Directory {...ops} />}
              {route === "inventario" && (
                <>
                  {tools}
                  <Movements db={db} />
                  {!matched.length && <p>Sin piezas con estos filtros.</p>}
                </>
              )}
              {route === "ticket" && tickets(orders)}
              {["inventario", "vendedores"].includes(route) && (
                <>
                  <button className="primary" onClick={() => open(group)}>
                    {group === "products" ? "Nuevo lote" : "Nuevo integrante"}
                  </button>
                  {group === "products" && (
                    <button
                      className="newPiece"
                      onClick={() => {
                        open(group);
                        setSingle(true);
                      }}
                    >
                      Nueva pieza
                    </button>
                  )}
                  {(group === "users" ? staff : matched).map((i) => (
                    <div className="row" key={i.id}>
                      <div>
                        <strong>{i.name}</strong>
                        <small>
                          {i.email ||
                            (i.single ? "Pieza " : "Lote ") +
                              i.lot +
                              " / " +
                              i.weight +
                              " g por pieza"}
                        </small>
                      </div>
                      <span>
                        {i.role || (
                          <>
                            {money(i.price)} / {status(i)} ({available(i)})
                            <small>
                              {i.branch} / {i.karat}K / Costo {money(cost(i))} /
                              Margen {round(100 * (1 - cost(i) / i.price))}% /
                              Reservas {i.reserved}
                            </small>
                          </>
                        )}
                      </span>
                      <button
                        onClick={() =>
                          i.reserved
                            ? say("Cierra primero el apartado.")
                            : open(group, i)
                        }
                      >
                        Editar
                      </button>
                      <button onClick={() => remove(group, i)}>Eliminar</button>
                    </div>
                  ))}
                </>
              )}
            </section>
          ))}
        {home && (
          <section className="story">
            <Image
              src={photos.Cadena}
              width={680}
              height={510}
              unoptimized
              alt="Cadenas de oro superpuestas"
            />
            <div>
              <h2>¿14 o 18 quilates?</h2>
              <p>
                Dos joyas del mismo peso pueden contener distintas cantidades de
                oro. Aprende a leer la ficha antes de elegir la tuya.
              </p>
              <Link className="primary" href="/blog/quilates">
                Leer la guía
              </Link>
            </div>
          </section>
        )}
      </main>
      <footer>
        {shop && (
          <nav className="buyer">
            <Link href="/tienda">Comprar oro</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/guias">Guías de compra</Link>
            <Link href="/cuenta">Mi cuenta</Link>
            <Link href="/carrito">Mi bolsa</Link>
          </nav>
        )}
        <span>Demo local en {s.currency}. Sin cobros ni envíos.</span>
        <details>
          <summary>Contacto, garantía y preguntas frecuentes</summary>
          <p>{s.contact}</p>
          <p>{s.policy}</p>
          <strong>¿Cómo sigo mi pedido?</strong>
          <p>Abre Mi cuenta en este navegador.</p>
          <strong>¿Cómo cuido mi joya?</strong>
          <p>Consulta la guía de compra y cuidado.</p>
        </details>
        <button onClick={reset}>Reiniciar demo</button>
      </footer>
      {!view && notice && (
        <div role="alert" className="toast">
          {notice} <button onClick={() => say("")}>Cerrar</button>
        </div>
      )}
      {view && (
        <Modal close={close}>
          {view === "guide" && (
            <>
              <h2>Recorrido de venta</h2>
              <p>
                Perfiles de prueba y datos ficticios. Sin cobros, facturación ni
                envíos reales.
              </p>
              <ol>
                {[
                  ["/tienda", "Explora la colección y abre una ficha"],
                  ["/vendedor/pos", "Vende en mostrador"],
                  ["/admin/ticket", "Consulta el pedido"],
                  ["/admin/inventario", "Comprueba el inventario"],
                  ["/admin/dashboard", "Revisa ventas y utilidad"],
                  ["/admin/apartados", "Reserva una pieza"],
                  ["/admin/oro", "Calcula el valor del metal"],
                  ["/admin/configuracion", "Personaliza la tienda"],
                ].map(([url, text], i) => (
                  <li key={url}>
                    <Link href={url}>
                      {i + 1}. {text}
                    </Link>
                  </li>
                ))}
              </ol>
              <p>
                Futuro: CFDI 4.0, prevención de lavado de dinero e integraciones
                bancarias.
              </p>
              <button onClick={reset}>Restaurar datos</button>
            </>
          )}
          {view === "hold" && (
            <>
              <h2>Apartar {selected.name}</h2>
              <p>Simulación con clientes ficticios.</p>
              <Holds {...ops} selected={selected} />
            </>
          )}
          {view === "account" && (
            <>
              <h2>Cuenta de prueba</h2>
              <p>Elige un perfil para simular el acceso.</p>
              {(shop ? users : staff).map((u) => (
                <div className="row" key={u.id}>
                  <div>
                    {u.name}
                    <small>{u.role}</small>
                  </div>
                  <button
                    onClick={() => {
                      if (save({ current: u.id })) {
                        if (u.role === "Cliente" && shop)
                          show(count ? "cart" : "account");
                        else window.location.assign(paths[u.role]);
                      }
                    }}
                  >
                    {u.id === user?.id ? "Continuar" : "Entrar"}
                  </button>
                </div>
              ))}
              {shop && (
                <button onClick={() => open("users")}>Registrar cliente</button>
              )}
              {user && (
                <button
                  onClick={() => {
                    save({ current: "" });
                    close();
                  }}
                >
                  Salir
                </button>
              )}
              {shop && user && (
                <>
                  <h3>Mis pedidos</h3>
                  {tickets(visibleOrders)}
                </>
              )}
            </>
          )}
          {view === "detail" && (
            <>
              <h2>{selected.name}</h2>
              <Image
                src={photos[selected.photo]}
                width={500}
                height={350}
                unoptimized
                alt={selected.name}
              />
              <p>
                {selected.single && "Pieza única " + selected.lot + " / "}
                {selected.weight} g / {money(selected.price)} {s.currency}
              </p>
              <p>
                SKU {selected.lot} / {status(selected)}
                <br />
                {selected.metal} {selected.karat}K / Pureza{" "}
                {round((selected.karat / 24) * 100)}%<br />
                Metal neto {selected.net} g / {selected.size}
                <br />
                {selected.branch} / {available(selected)} disponibles
              </p>
              {s.holds && !!available(selected) && (
                <button onClick={() => open("hold", selected)}>Apartar</button>
              )}
              {s.quotes && (
                <button
                  onClick={() => {
                    if (
                      save({
                        quotes: [
                          {
                            id: crypto.randomUUID(),
                            name:
                              user?.role === "Cliente"
                                ? user.name
                                : "Visitante demo",
                            item: selected.name,
                            price: selected.price,
                          },
                          ...db.quotes,
                        ],
                      })
                    )
                      say(
                        "Solicitud registrada en Clientes. No se envió ningún mensaje.",
                      );
                  }}
                >
                  Solicitar cotización
                </button>
              )}
              <button
                className="primary"
                disabled={available(selected) <= (cart[selected.id] || 0)}
                onClick={() => adjust(selected, 1)}
              >
                {available(selected) ? "Agregar" : status(selected)}
              </button>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      selected.name +
                        " por " +
                        money(selected.price) +
                        " " +
                        s.currency +
                        " en " +
                        s.brand +
                        ". " +
                        location.origin,
                    );
                    say("Texto copiado para Facebook o Instagram.");
                  } catch {
                    say(
                      "No se pudo copiar. Revisa el permiso del portapapeles.",
                    );
                  }
                }}
              >
                Copiar publicación
              </button>
            </>
          )}
          {view === "cart" && (
            <>
              <h2>{pos ? "Ticket actual" : "Mi bolsa"}</h2>
              {!count && <p>Agrega una pieza para comenzar.</p>}
              {lines.map((p) => (
                <div className="row" key={p.id}>
                  <div>
                    {p.name}
                    <small>{money(p.price * p.qty)}</small>
                  </div>
                  <button
                    aria-label={"Quitar " + p.name}
                    onClick={() => adjust(p, -1)}
                  >
                    −
                  </button>
                  {p.qty}
                  <button
                    aria-label={"Añadir " + p.name}
                    disabled={p.qty >= p.stock}
                    onClick={() => adjust(p, 1)}
                  >
                    +
                  </button>
                </div>
              ))}
              {count > 0 && (
                <>
                  {pos && (
                    <>
                      <p>Subtotal {money(subtotal)}</p>
                      <label>
                        Descuento (%)
                        <input
                          type="number"
                          min="0"
                          max="99"
                          value={discount}
                          onChange={(e) =>
                            setDiscount(
                              Math.min(99, Math.max(0, +e.target.value)),
                            )
                          }
                        />
                      </label>
                    </>
                  )}
                  <h3>
                    Total {money(total)} {s.currency}
                  </h3>
                  {shop && user?.role !== "Cliente" ? (
                    <button className="primary" onClick={() => open("account")}>
                      Entrar como cliente
                    </button>
                  ) : (
                    <form onSubmit={checkout}>
                      {pos && (
                        <>
                          <Customer db={db} optional />
                          <label>
                            Pago simulado
                            <select name="method">
                              {list(s.methods).map((m) => (
                                <option key={m}>{m}</option>
                              ))}
                            </select>
                          </label>
                        </>
                      )}
                      {shop && (
                        <>
                          <p>Pedido de {user.name}</p>
                          <label>
                            Dirección ficticia de entrega
                            <input
                              name="address"
                              readOnly
                              defaultValue="Calle Ejemplo 10, CDMX"
                            />
                          </label>
                        </>
                      )}
                      <p>Simulación sin cobro ni envío real.</p>
                      <button className="primary">
                        {pos
                          ? "Registrar venta"
                          : "Simular pago con Mercado Pago"}
                      </button>
                    </form>
                  )}
                </>
              )}
              <button onClick={close}>Seguir viendo piezas</button>
            </>
          )}
          {view === "receipt" && (
            <>
              <h2>Ticket {selected.id}</h2>
              <p>
                {selected.name} / {stages[selected.stage]}
              </p>
              <p>
                {new Date(selected.date).toLocaleString("es-MX")}
                <br />
                {selected.address || selected.seller}
              </p>
              {selected.lines.map((p) => (
                <div className="row" key={p.id}>
                  {p.qty} × {p.name} {p.single && " / " + p.lot}
                  <span>{money(p.price * p.qty)}</span>
                </div>
              ))}
              <h3>
                Total {money(selected.total)} {s.currency}
              </h3>
              <p>
                {selected.channel} / {selected.method} / Descuento{" "}
                {selected.discount || 0}%
              </p>
              <p>{s.brand} / Demostración sin valor fiscal</p>
              <button className="primary" onClick={() => window.print()}>
                Imprimir ticket
              </button>
            </>
          )}
          {["products", "users"].includes(view) && (
            <form key={selected?.id || view} onSubmit={edit}>
              <h2>
                {view === "products"
                  ? single
                    ? "Pieza individual"
                    : "Lote de joyería"
                  : shop
                    ? "Registro de cliente"
                    : "Integrante del equipo"}
              </h2>
              <p>Usa únicamente datos ficticios.</p>
              <label>
                Nombre
                <input
                  name="name"
                  required
                  maxLength={55}
                  defaultValue={
                    selected?.name ||
                    (shop ? "Cliente demo " + (users.length + 1) : "")
                  }
                />
              </label>
              {view === "products" ? (
                <>
                  <label>
                    {single ? "Código único" : "Lote"}
                    <input
                      name="lot"
                      readOnly={single && !!selected}
                      maxLength={36}
                      required
                      defaultValue={selected?.lot}
                    />
                  </label>
                  <label>
                    Foto de referencia
                    <select name="photo" defaultValue={selected?.photo}>
                      {Object.keys(photos).map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </label>
                  <ProductFields db={db} p={selected} />
                  {[
                    ["price", "Precio en " + s.currency],
                    ["weight", "Peso bruto en gramos"],
                    ...(single ? [] : [["stock", "Piezas disponibles"]]),
                  ].map(([field, title]) => (
                    <label key={field}>
                      {title}
                      <input
                        type="number"
                        name={field}
                        required
                        step={field === "stock" ? 1 : 0.01}
                        min={field === "stock" ? 0 : 0.01}
                        max={9999999}
                        defaultValue={selected?.[field]}
                      />
                    </label>
                  ))}
                </>
              ) : (
                <>
                  <label>
                    Correo ficticio (@example.com)
                    <input
                      name="email"
                      type="email"
                      required
                      pattern=".+@example[.]com"
                      title="Usa un correo ficticio terminado en @example.com"
                      defaultValue={
                        selected?.email ||
                        "perfil" + (users.length + 1) + "@example.com"
                      }
                    />
                  </label>
                  {shop || pos ? (
                    <input type="hidden" name="role" value="Cliente" />
                  ) : (
                    <label>
                      Perfil
                      <select
                        name="role"
                        defaultValue={selected?.role || "Vendedor"}
                      >
                        {["Administrador", "Vendedor"].map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    </label>
                  )}
                </>
              )}
              <button className="primary">Guardar</button>
            </form>
          )}
          {notice && <p role="alert">{notice}</p>}
        </Modal>
      )}
    </div>
  );
}
