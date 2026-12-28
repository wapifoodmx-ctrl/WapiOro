import { initial, photos } from "./data";
import { commit } from "./business.mjs";
const key = "wapioro-comercial-v2";
export const defaults = {
  brand: "Oro Lozano",
  accent: "#daba80",
  contact: "ventas@example.com",
  currency: "MXN",
  branches: "Centro, Polanco",
  categories: Object.keys(photos).join(", "),
  methods: "Efectivo, Tarjeta, Transferencia",
  policy:
    "Garantía de muestra sujeta a revisión en sucursal. Conserva tu ticket.",
  holds: true,
  quotes: true,
};
export function seed(date) {
  const products = [
    ...initial.products,
    {
      id: "7",
      lot: "OL-007",
      name: "Dije Luna 10K",
      photo: "Dije",
      weight: 1.6,
      price: 3850,
      stock: 1,
      single: true,
    },
  ].map((p, i) => ({
    ...p,
    category: p.photo,
    metal: "Oro",
    karat: Number(p.name.match(/(\d+)K/)[1]),
    net: [3.5, 12.4, 3.4, 1.6, 3.4, 1, 1.5][i],
    size: ["42 cm", "18 cm", "Talla 7", "2 cm", "45 cm", "40 cm", "15 mm"][i],
    purchase: Math.round(p.price * 0.55),
    labor: 450,
    provider: "Taller Centro",
    branch: i % 2 ? "Polanco" : "Centro",
    reserved: 0,
    state: i === 5 ? "Bajo pedido" : "Disponible",
    stock: i === 5 ? 0 : p.stock,
    single: i === 5 ? false : p.single,
  }));
  const orders = date
    ? [0, 1, 0].map((i, j) => ({
        id: "OL-" + (1003 - j),
        lines: [{ ...products[i], qty: 1 }],
        name: j === 1 ? "Mostrador" : "Carlos Méndez",
        customer: j === 1 ? null : "2",
        date,
        total: products[i].price,
        channel: j === 1 ? "Mostrador" : "Tienda",
        seller: j === 1 ? "Ana García" : "Tienda en línea",
        method: "Tarjeta",
        stage: 2,
      }))
    : [];
  return {
    ...initial,
    products,
    orders,
    revision: 0,
    settings: defaults,
    reference: 1800,
    holds: [],
    quotes: [],
    moves: orders.map((o) => ({
      date,
      sku: o.lines[0].lot,
      delta: -1,
      reason: o.id,
      state: "Disponible",
      stock: o.lines[0].stock + (o.id === "OL-1001" ? 1 : 0),
    })),
    cash: null,
  };
}
export function read() {
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw);
  const db = seed(new Date().toISOString());
  localStorage.setItem(key, JSON.stringify(db));
  return db;
}
export function write(db, change, reason = "Actualización") {
  if (read().revision !== db.revision)
    throw Error("Los datos cambiaron. Recarga antes de continuar.");
  const next = commit(db, change, reason, new Date().toISOString());
  localStorage.setItem(key, JSON.stringify(next));
  return next;
}
