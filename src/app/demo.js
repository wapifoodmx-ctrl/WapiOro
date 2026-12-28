"use client";

import { BrandMark } from "./BrandMark";
import Showcase from "./showcase";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { initial, money, photos, stages } from "./data";

const key = "oro-lozano-demo-v1";
const links = {
  dashboard: "Resumen",
  inventario: "Inventario",
  vendedores: "Equipo",
  ticket: "Pedidos",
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
  const [db, setDb] = useState(initial);
  const [view, show] = useState("");
  const [selected, select] = useState(null);
  const [single, setSingle] = useState(false);
  const [filter, setFilter] = useState("Todas");
  const [notice, say] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    function load() {
      try {
        setDb(JSON.parse(localStorage.getItem(key)) || initial);
      } catch {
        say("No se pudo leer el almacenamiento local.");
      }
      setReady(true);
    }
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);
  function save(change) {
    const next = { ...db, ...change };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      say("No se guardaron los cambios. Activa el almacenamiento local.");
      return false;
    }
    setDb(next);
    return true;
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
  const total = lines.reduce((n, p) => n + p.qty * p.price, 0);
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
      qty <= p.stock &&
      save({ [cartKey]: { ...cart, [p.id]: qty } })
    )
      show("cart");
  }
  function checkout(e) {
    e.preventDefault();
    if (!count || lines.some((p) => p.qty > p.stock)) return;
    const otherKey = pos ? "cart" : "pos";
    const remaining = { ...db[otherKey] };
    for (const p of lines)
      remaining[p.id] = Math.min(remaining[p.id] || 0, p.stock - p.qty);
    const order = {
      id: "OL-" + (1001 + orders.length),
      lines,
      total,
      date: new Date().toISOString(),
      name: pos ? "Mostrador" : user.name,
      customer: pos ? null : user.id,
      address: pos ? "" : new FormData(e.target).get("address").trim(),
      seller: pos
        ? user?.role === "Vendedor"
          ? user.name
          : "Mostrador"
        : "Tienda en línea",
      stage: pos ? 2 : 0,
    };
    if (
      save({
        products: products.map((p) => ({
          ...p,
          stock: p.stock - (cart[p.id] || 0),
        })),
        orders: [order, ...orders],
        [cartKey]: {},
        [otherKey]: remaining,
      })
    )
      open("receipt", order);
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
      for (const field of ["price", "weight", "stock"])
        row[field] = Number(row[field]);
      if (Math.max(db.cart[row.id] || 0, db.pos[row.id] || 0) > row.stock)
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
    if (save(changes)) {
      if (shop || pos) show(count ? "cart" : "account");
      else close();
      say("");
    }
  }
  function remove(group, item) {
    if (item.role === "Cliente") return;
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
      ? orders.filter((o) => (pos ? !o.customer : o.customer === user?.id))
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
  const sales = (length) =>
    orders.reduce(
      (sum, o) =>
        sum +
        (new Date(o.date).toLocaleDateString("sv-SE").slice(0, length) ===
        now.toLocaleDateString("sv-SE").slice(0, length)
          ? o.total
          : 0),
      0,
    );
  return (
    <>
      <header>
        <nav>
          <Link className="brand" href="/">
            <BrandMark className="seal" />
            Oro Lozano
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
          <Showcase products={products} onSelect={(p) => open("detail", p)} />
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
                  <h2>{money(total)} MXN</h2>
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
                  {["Todas", ...Object.keys(photos)].map((f) => (
                    <option key={f} value={f}>
                      {f === "Todas" ? "Todas las piezas" : f}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid">
                {products
                  .filter((p) => filter === "Todas" || p.photo === filter)
                  .map((p) => (
                    <article key={p.id}>
                      <button
                        className="piece"
                        onClick={() => open("detail", p)}
                      >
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
                          {money(p.price)} MXN
                          <small>
                            {p.weight} g {p.single && " / Pieza única"}{" "}
                            {pos && "/ " + p.stock + " disponibles"}
                          </small>
                        </div>
                        <button
                          disabled={p.stock <= (cart[p.id] || 0)}
                          onClick={() => adjust(p, 1)}
                        >
                          {!p.stock
                            ? "Agotado"
                            : p.stock === cart[p.id]
                              ? "En bolsa"
                              : "Agregar"}
                        </button>
                      </div>
                    </article>
                  ))}
              </div>
              {!products.some(
                (p) => filter === "Todas" || p.photo === filter,
              ) && <p>Sin piezas en esta selección.</p>}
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
              {route === "dashboard" && (
                <>
                  <div className="grid">
                    {[
                      ["Ventas de hoy", 10],
                      ["Este mes", 7],
                      ["Este año", 4],
                    ].map(([label, n]) => (
                      <div className="metric" key={label}>
                        {label}
                        <h2>{money(sales(n))}</h2>
                      </div>
                    ))}
                  </div>
                  <p>
                    Lotes registrados:{" "}
                    {products.filter((p) => !p.single).length}. Piezas únicas
                    disponibles:{" "}
                    {products.filter((p) => p.single && p.stock).length}.
                    Existencias totales:{" "}
                    {products.reduce((sum, p) => sum + p.stock, 0)}.
                  </p>
                  <h2>Últimos pedidos</h2>
                  {tickets(orders.slice(0, 5))}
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
                  {(group === "users" ? staff : products).map((i) => (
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
                        {i.role ||
                          money(i.price) +
                            " / " +
                            (i.single
                              ? i.stock
                                ? "Disponible"
                                : "Vendida"
                              : i.stock + " disponibles")}
                      </span>
                      <button onClick={() => open(group, i)}>Editar</button>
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
        <span>Demo local en MXN. Sin cobros reales.</span>
        <details>
          <summary>Equipo Oro Lozano</summary>
          <Link href="/admin/dashboard">Administración</Link>
          <Link href="/vendedor/pos">Punto de venta</Link>
        </details>
        {home && (
          <button
            onClick={() => {
              if (
                confirm("¿Restablecer los datos de la demo en este navegador?")
              ) {
                save(initial);
                setFilter("Todas");
              }
            }}
          >
            Reiniciar demo
          </button>
        )}
      </footer>
      {!view && notice && <p role="alert">{notice}</p>}
      {view && (
        <Modal close={close}>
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
                {selected.weight} g / {money(selected.price)} MXN
              </p>
              <button
                className="primary"
                disabled={selected.stock <= (cart[selected.id] || 0)}
                onClick={() => adjust(selected, 1)}
              >
                {selected.stock ? "Agregar" : "Agotado"}
              </button>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      selected.name +
                        " por " +
                        money(selected.price) +
                        " MXN en Oro Lozano. " +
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
                  <h3>Total {money(total)} MXN</h3>
                  {shop && user?.role !== "Cliente" ? (
                    <button className="primary" onClick={() => open("account")}>
                      Entrar como cliente
                    </button>
                  ) : (
                    <form onSubmit={checkout}>
                      {shop && (
                        <>
                          <p>Pedido de {user.name}</p>
                          <label>
                            Dirección ficticia de entrega
                            <input
                              name="address"
                              required
                              pattern=".*\S.*"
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
              <h3>Total {money(selected.total)} MXN</h3>
              <p>Oro Lozano / Demostración sin valor fiscal</p>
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
                  defaultValue={selected?.name}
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
                  {[
                    ["price", "Precio en MXN"],
                    ["weight", "Gramos por pieza"],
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
                    Correo de prueba
                    <input
                      name="email"
                      type="email"
                      required
                      defaultValue={selected?.email}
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
    </>
  );
}
