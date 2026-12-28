# Oro Lozano | Guion de demostración

## Publicar en Vercel

1. Incluye en el commit las carpetas src y public completas, especialmente las nuevas rutas de administración y vendedor, demo.js, data.js y las seis fotos. Sube los cambios al repositorio que vas a importar.
2. Importa la raíz del proyecto en Vercel con el ajuste Next.js. Conserva los comandos predeterminados y la salida automática. La demo no requiere variables de entorno ni claves.
3. Después del despliegue, abre el enlace en una ventana privada para comprobar que el destinatario tiene acceso. Ensaya en la misma URL y el mismo navegador durante todo el recorrido.

Para probar en local usa npm ci, npm run build y npm start. Para desarrollo usa npm run dev.

## Tienda

En / usa las flechas para cambiar de joya y pulsa la foto para abrir la ficha. Comprar oro lleva a /tienda. Muestra /blog, /guias, /cuenta y /carrito.

## Recorrido de tres minutos

1. Abre / y pulsa Reiniciar demo al pie si ya hiciste un ensayo. Abre la foto del Collar Luna y copia el texto para publicación manual en Facebook o Instagram.
2. Agrega una pieza. En la bolsa elige Entrar como cliente y selecciona Carlos Méndez. También puedes registrar un cliente con correo ficticio.
3. Conserva la dirección de ejemplo y pulsa Simular pago con Mercado Pago. Muestra el ticket OL-1001 por $9,800 MXN.
4. Cierra el ticket. Desde Equipo Oro Lozano, en Administración al pie abre /admin/dashboard. En Inventario comprueba que OL-001 pasó de cinco a cuatro piezas. En Equipo solo puedes gestionar vendedores y administradores. Los clientes se registran en la tienda.
5. En Pedidos cambia el pedido a En camino. Regresa a Tienda y pulsa Carlos para ver el seguimiento. Puedes repetir el paso con Entregado.
6. Desde Cuenta entra como Ana García para mostrar /vendedor/pos. Agrega otra pieza y registra la venta. El ticket de mostrador aparece entregado y las ventas se suman al resumen.

## Alcance

Los perfiles son accesos de muestra abiertos. El carrito y los datos se guardan en localStorage por navegador y origen. No se sincronizan entre dispositivos. No introduzcas datos personales. En Inventario usa Nuevo lote para registrar varias unidades o Nueva pieza para un ejemplar con código único. Vende el ejemplar en mostrador y verifica que quede agotado en la tienda. Los precios, pesos y existencias son ilustrativos. Las fotos de referencia proceden de Unsplash y no identifican mercancía real.

No hay cobros, autenticación segura, paquetería conectada ni publicación automática. Para operar con clientes reales hacen falta persistencia compartida, permisos en servidor, validación de existencias y pagos verificados. No compartas esta demo como tienda operativa.
