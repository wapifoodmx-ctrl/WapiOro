# WapiOro

Demo comercial para joyerías de México. Consulta [el guion de cinco minutos](./DEMO_GUIDE.md) y [las limitaciones y hoja de ruta](./ROADMAP.md).

## Ejecución

Con Node.js y npm, ejecuta en la raíz del repositorio los siguientes comandos. En PowerShell puedes usar npm.cmd.

```sh
npm ci
npm run lint
node --test tests/business.test.mjs
npm run build
npm start
```

Abre http://localhost:3000. Para desarrollar usa npm run dev en lugar de build y start. Las pruebas de lógica usan el módulo de pruebas de Node. Chrome se utilizó para ensayos locales adicionales con herramientas temporales, sin dependencias de navegador en el proyecto.

## Vercel

Con autorización, incluye todos los archivos nuevos de src/app y las fotos de public en la revisión que se vaya a publicar. Usa el proyecto existente con raíz del repositorio, ajuste Next.js, npm run build y salida predeterminada. No requiere variables de entorno ni credenciales. Comprueba en una vista previa la portada, la venta, el panel y la restauración antes de promoverla. Los datos de prueba se generan al abrir el sitio en cada navegador.

## Arquitectura y auditoría

Next.js App Router, React, Tailwind y CSS. Las páginas estáticas pasan la ruta al componente cliente demo.js. El punto de partida reunía tienda, guías, blog, perfiles, ventas y tickets en almacenamiento local. El panel tenía solo acumulados y el historial de mostrador dependía de que una venta no tuviera cliente. No había scripts de prueba, caja ni reservas. El historial ahora usa el canal explícito.

- data.js y showcase.js contienen el catálogo base, fotos y portada.
- storage.js inicializa la versión comercial y encapsula lectura y escritura. La clave wapioro-comercial-v2 deja intacta la demo anterior.
- business.mjs calcula costos, existencia disponible, indicadores por fecha de CDMX, reservas, pagos y movimientos. tests/business.test.mjs cubre casos de cálculo y límites.
- demo.js coordina navegación, cuenta, catálogo, fichas, edición, venta, ticket y restauración. operations.js contiene las vistas comerciales. globals.css define la presentación.
- Las páginas de admin/apartados, admin/clientes, admin/oro y admin/configuracion complementan dashboard, inventario, vendedores y ticket.
- docs/panel-demo.png muestra los indicadores iniciales. Las capturas anteriores de la tienda son históricas.

No hay backend, integración fiscal, cobros, mensajes automáticos ni envíos. Usa únicamente datos de prueba.