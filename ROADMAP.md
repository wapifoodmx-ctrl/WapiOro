# Alcance comercial y próximos pasos

## Disponible en la demostración

Catálogo y búsqueda por SKU, filtros combinables, fichas con fotos de referencia, bolsa, compra simulada, seguimiento manual, blog y guías. El POS permite elegir cliente ficticio o generar uno, aplicar descuento porcentual, seleccionar pago, imprimir el ticket y consultar el historial. La caja es opcional y suma al fondo solo ventas de mostrador con el método Efectivo desde la apertura.

El panel calcula importes del mes, ventas diarias, ticket promedio, utilidad bruta, canales, existencias y ventas por producto. El CSV incluye todas las ventas. Costo unitario equivale a adquisición más mano de obra. El inventario a costo incluye reservas. Existencias bajas significa una unidad disponible o menos. La liquidación reconoce una venta completa una sola vez. Los anticipos no se suman a la caja de mostrador.

Una ficha representa un lote o una pieza única. El código de lote o pieza funciona como SKU. Ajusta existencias desde Editar con un motivo. Los apartados activos bloquean la edición de su ficha. El peso neto y los quilates alimentan un cálculo manual independiente. La referencia es simulada.

La configuración cambia nombre visible de tienda, acento, contacto mostrado, listas de sucursales, categorías, métodos, política de garantía y disponibilidad de solicitudes y apartados en tienda. La moneda cambia la etiqueta sin conversión. El contenido editorial, los metadatos y las fotografías de referencia se personalizan en código. Clientes es de consulta y permite marcar solicitudes atendidas.

## Límites de la demo

- Un solo navegador y origen. Las operaciones persisten en localStorage y pueden perderse al limpiar el navegador. El control de revisión local no garantiza transacciones simultáneas entre dispositivos o pestañas. No usar para existencias reales.
- Roles y perfiles simulados, rutas abiertas. Sin datos personales reales, documentos, credenciales ni cuentas bancarias. Los precios, fotos, políticas y pesos son ejemplos.
- Mercado Pago, métodos de pago, envíos, anticipos, devoluciones y caja son simulaciones. El ticket carece de valor fiscal. Copiar una publicación no la envía. No se generan notificaciones externas.
- No hay conciliación, conversiones, vencimientos automáticos, inventario compartido por sucursal ni administración completa de garantías. El estado en reparación no constituye una orden de taller.

## Plan de desarrollo sujeto al negocio

1. Validar con el cliente permisos, flujos, costos, políticas, catálogos reales y responsables. Diseñar autenticación, persistencia compartida y controles de acceso antes de incorporar información real.
2. Implementar reservas transaccionales, trazabilidad, conciliación de caja, respaldos, pruebas concurrentes, pagos verificados y logística.
3. Desarrollar proveedores, traspasos entre sucursales, taller, reparaciones, fabricación personalizada, garantías y órdenes de servicio.
4. Evaluar integración de CFDI 4.0 y procesos de prevención de lavado de dinero con especialistas y proveedores autorizados según el caso. No se certifica cumplimiento.