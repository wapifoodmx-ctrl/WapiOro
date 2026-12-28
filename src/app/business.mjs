export const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
export const cost = (p) => p.purchase + p.labor;
export const available = (p) => (p.state === "Disponible" ? p.stock : 0);
export const status = (p) =>
  p.state === "Bajo pedido" && !p.reserved
    ? "Bajo pedido"
    : p.stock
      ? p.state
      : p.reserved
        ? "Apartado"
        : p.single
          ? "Vendido"
          : "Agotado";
export const sum = (items, fn) => round(items.reduce((n, i) => n + fn(i), 0));
export const day = (date) =>
  new Date(date).toLocaleDateString("sv-SE", {
    timeZone: "America/Mexico_City",
  });
export function quote({ net, karat, reference, labor, stones, extra, margin }) {
  const metal = round((net * reference * karat) / 24),
    base = round(metal + labor + stones + extra);
  return {
    metal,
    base,
    price: round(base / (1 - margin / 100)),
    markup: round((100 * margin) / (100 - margin)),
  };
}
export function summary(db, date) {
  const today = day(date),
    { orders, products } = db;
  const month = orders.filter(
    (o) => day(o.date).slice(0, 7) === today.slice(0, 7),
  );
  const total = sum(month, (o) => o.total),
    top = new Map();
  for (const o of month)
    for (const l of o.lines) top.set(l.name, (top.get(l.name) || 0) + l.qty);
  return {
    today: sum(
      month.filter((o) => day(o.date) === today),
      (o) => o.total,
    ),
    total,
    count: month.length,
    average: month.length ? round(total / month.length) : 0,
    profit: round(
      total - sum(month, (o) => sum(o.lines, (l) => cost(l) * l.qty)),
    ),
    units: sum(products, available),
    value: sum(products, (p) => cost(p) * (p.stock + p.reserved)),
    low: products.filter((p) => available(p) <= 1),
    pending: db.holds.filter((h) => h.status === "Activo").length,
    top: [...top].sort((a, b) => b[1] - a[1]).slice(0, 5),
    channels: ["Tienda", "Mostrador", "Apartado"].map((c) => [
      c,
      sum(
        month.filter((o) => o.channel === c),
        (o) => o.total,
      ),
    ]),
  };
}
export function reserve(db, item, client, price, paid, due, date) {
  const p = db.products.find((i) => i.id === item.id);
  if (
    !p ||
    !available(p) ||
    !client ||
    paid <= 0 ||
    paid >= price ||
    due < day(date)
  )
    throw Error("Revisa disponibilidad, cliente, fecha y anticipo.");
  const h = {
    id: "AP-" + (db.holds.length + 1),
    item: p,
    client,
    price,
    paid,
    due,
    status: "Activo",
    payments: [{ date, amount: paid }],
  };
  return {
    holds: [h, ...db.holds],
    products: db.products.map((i) =>
      i === p ? { ...i, stock: i.stock - 1, reserved: i.reserved + 1 } : i,
    ),
  };
}
export function payment(db, id, amount, date, cancel = false) {
  const h = db.holds.find((h) => h.id === id);
  if (
    !h ||
    h.status !== "Activo" ||
    (!cancel &&
      (!Number.isFinite(amount) ||
        amount <= 0 ||
        amount > round(h.price - h.paid)))
  )
    throw Error("Abono inválido o apartado cerrado.");
  const paid = cancel ? 0 : round(h.paid + amount),
    done = paid === h.price;
  const result = {
    holds: db.holds.map((i) =>
      i !== h
        ? i
        : {
            ...i,
            paid,
            status: cancel ? "Cancelado" : done ? "Liquidado" : "Activo",
            payments: [
              ...h.payments,
              { date, amount: cancel ? -h.paid : amount },
            ],
          },
    ),
  };
  if (cancel || done)
    result.products = db.products.map((p) =>
      p.id === h.item.id
        ? { ...p, reserved: p.reserved - 1, stock: p.stock + Number(cancel) }
        : p,
    );
  if (done)
    result.orders = [
      {
        id: "OL-" + (1001 + db.orders.length),
        channel: "Apartado",
        method: "Abonos",
        name: h.client.name,
        customer: h.client.id,
        seller: h.id,
        total: h.price,
        stage: 2,
        date,
        lines: [{ ...h.item, price: h.price, qty: 1 }],
      },
      ...db.orders,
    ];
  return result;
}
export function commit(db, change, reason, date) {
  const next = { ...db, ...change, revision: db.revision + 1 };
  if (change.products) {
    const moves = [];
    for (const p of next.products) {
      if (
        !Number.isInteger(p.stock) ||
        p.stock < 0 ||
        p.reserved < 0 ||
        (p.single && p.stock + p.reserved > 1)
      )
        throw Error("Existencias inválidas.");
      const old = db.products.find((i) => i.id === p.id);
      if (
        !old ||
        old.stock !== p.stock ||
        old.reserved !== p.reserved ||
        old.state !== p.state
      )
        moves.push({
          date,
          reason,
          sku: p.lot,
          delta: p.stock - (old?.stock || 0),
          stock: p.stock,
          state: status(p),
        });
      for (const k of ["cart", "pos"])
        if (next[k][p.id] > available(p))
          next[k] = { ...next[k], [p.id]: available(p) };
    }
    for (const p of db.products)
      if (!next.products.some((i) => i.id === p.id))
        moves.push({
          date,
          reason,
          sku: p.lot,
          delta: -p.stock,
          stock: 0,
          state: "Baja",
        });
    next.moves = [...moves, ...db.moves];
  }
  return next;
}
