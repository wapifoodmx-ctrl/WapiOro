export const photos = {
  Dije: "/1599643478518-a784e5dc4c8f.jpg",
  Anillo: "/ring.jpg",
  Collar: "/1599643478518-a784e5dc4c8f.jpg",
  Pulsera: "/1602173574767-37ac01994b2a.jpg",
  Aretes: "/1535632066927-ab7c9ab60908.jpg",
  Cadena: "/1611652022419-a9419f74343d.jpg",
  Perlas: "/1515562141207-7a88fb7ce338.jpg",
};

export const initial = {
  products: [
    ["Collar Luna 14K", "Collar", 9800, 4.2, 5],
    ["Pulsera Eslabón 18K", "Pulsera", 18200, 12.4, 3],
    ["Anillo Aurora 18K", "Anillo", 12450, 3.8, 4],
    ["Aretes Zafiro 14K", "Aretes", 8900, 2.1, 2],
    ["Cadena Alba 14K", "Cadena", 7300, 3.4, 6],
    ["Collar de perlas 14K", "Perlas", 6750, 18.6, 1],
  ].map(([name, photo, price, weight, stock], i) => ({
    id: String(i + 1),
    lot: "OL-00" + (i + 1),
    single: stock === 1,
    name,
    photo,
    price,
    weight,
    stock,
  })),
  users: [
    { id: "1", name: "Ana García", email: "ana@example.com", role: "Vendedor" },
    {
      id: "2",
      name: "Carlos Méndez",
      email: "carlos@example.com",
      role: "Cliente",
    },
    {
      id: "3",
      name: "Laura Torres",
      email: "laura@example.com",
      role: "Administrador",
    },
  ],
  current: "",
  cart: {},
  pos: {},
  orders: [],
};

export const money = (value) =>
  "$" + value.toLocaleString("es-MX", { maximumFractionDigits: 2 });
export const stages = ["Pendiente", "En camino", "Entregado"];
