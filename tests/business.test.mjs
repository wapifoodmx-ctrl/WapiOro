import test from "node:test";
import assert from "node:assert/strict";
import {
  quote,
  reserve,
  payment,
  commit,
  summary,
  available,
} from "../src/app/business.mjs";
const date = "2026-12-28T17:00:00Z",
  p = {
    id: 1,
    stock: 1,
    state: "Disponible",
    single: true,
    reserved: 0,
    price: 100,
    purchase: 50,
    labor: 10,
  };
const db = {
  revision: 0,
  products: [p],
  holds: [],
  moves: [],
  orders: [],
  cart: { 1: 1 },
  pos: {},
};
const hold = () =>
  commit(
    db,
    reserve(db, p, { name: "Demo" }, 100, 20, "2026-12-30", date),
    "Reserva",
    date,
  );
test("reserva única y liberación", () => {
  const d = hold();
  assert.equal(d.cart[1], 0);
  assert.throws(() => reserve(d, p, {}, 100, 20, "2026-12-30", date));
  assert.equal(available(payment(d, "AP-1", 0, date, true).products[0]), 1);
  assert.throws(() => commit(db, { products: [{ ...p, stock: -1 }] }));
});
test("abonos, liquidación única y utilidad", () => {
  let d = hold();
  assert.equal(summary(d, date).total, 0);
  assert.throws(() => payment(d, "AP-1", 81, date));
  for (const n of [30, 50])
    d = commit(d, payment(d, "AP-1", n, date), "Pago", date);
  assert.equal(summary(d, date).profit, 40);
  assert.equal(summary(d, date).value, 0);
  assert.throws(() => payment(d, "AP-1", 1, date));
});
test("margen y aumento sobre costo", () =>
  assert.deepEqual(
    quote({
      net: 4,
      karat: 18,
      reference: 1800,
      labor: 600,
      extra: 0,
      stones: 0,
      margin: 25,
    }),
    { metal: 5400, base: 6000, price: 8000, markup: 33.33 },
  ));
