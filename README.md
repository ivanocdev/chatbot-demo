<p align="center">
  <img src="public/logo.svg" width="72" alt="PediBot" />
</p>

<h1 align="center">PediBot · Panel</h1>

<p align="center">
  Panel web para atender un negocio que recibe pedidos por WhatsApp: conversaciones en vivo, clientes, inventario por sabor y ventas.
</p>

<p align="center">
  <img alt="CI" src="https://github.com/ivanocdev/chatbot-demo/actions/workflows/ci.yml/badge.svg" />
  <img alt="React" src="https://img.shields.io/badge/React-19-61dafb" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-7-646cff" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-realtime-3ecf8e" />
</p>

![Conversaciones](docs/chats.png)

## ¿Qué problema resuelve?

Una distribuidora de bebidas atendía pedidos de tiendas y escuelas por WhatsApp, a mano y desde un solo teléfono. PediBot automatiza esa atención con un bot (ver [chatbot-api-demo](https://github.com/ivanocdev/chatbot-api-demo)) que toma pedidos, responde dudas con IA y genera el ticket. Este panel es donde el equipo:

- **Ve las conversaciones en tiempo real** y puede escribirle al cliente directamente cuando el bot no basta.
- **Bloquea** números que hacen spam.
- **Administra clientes** con su frecuencia de compra (semanal, quincenal, mensual) para enviar recordatorios automáticos.
- **Controla el inventario por producto y sabor**, registra entradas a mano o **cargando la factura en PDF** del proveedor.
- **Revisa ventas y tickets** desde el dashboard.
- **Prepara promociones** y ve cómo se verán en WhatsApp antes de enviarlas.

## Demo

> Corre completa en el navegador con **datos ficticios**: no necesitas cuenta, servidor ni WhatsApp.

En el login pulsa **Entrar a la demo** (o usa `admin@pedibot.demo` / `demo1234`).

Prueba esto: abre **Chats**, elige una conversación y envía un mensaje. Unos segundos después el "cliente" responde y el chat se actualiza solo, igual que con la base real.

| Dashboard | Inventario |
| --- | --- |
| ![Dashboard](docs/dashboard.png) | ![Inventario](docs/almacen.png) |

## Stack

| Capa | Tecnología | Por qué |
| --- | --- | --- |
| UI | React 19 + Vite | Rápido en desarrollo y build ligero. |
| Estado | Zustand + hooks propios | Pocos estados globales (sesión); el resto vive en cada página. |
| Datos | Supabase (Postgres, Auth, Realtime, Storage) | El bot y el panel comparten la misma base; Realtime empuja mensajes nuevos al panel. |
| Facturas | pdfjs-dist | Extrae productos, sabores y cantidades del PDF del proveedor. |
| Calidad | Vitest, ESLint, GitHub Actions | Lint, tests y build en cada push. |

## Arquitectura

```
src/
├── api/client.js      # Cliente de datos: Supabase real o base demo en memoria
├── services/          # Una capa por dominio: chats, clientes, ventas, almacén, bot
├── hooks/             # useChats (suscripción en vivo), rutas protegidas
├── pages/             # Dashboard, Chats, Clientes, Almacén, Promociones
├── components/        # UI por módulo (chat, customers, almacen, promotions...)
├── demo/              # Base de datos en memoria y datos ficticios
└── utils/             # Parser de facturas PDF
```

**Decisiones importantes**

- **El bot es dueño de WhatsApp.** El panel nunca habla con la API de Meta; envía mensajes y bloqueos al servidor del bot (`services/botApi.js`), que es quien tiene el token. Así el token nunca llega al navegador.
- **Una sola fuente de verdad.** Bot y panel leen y escriben la misma base. El panel se suscribe a `chat_history` y `users` por Realtime, así que un mensaje entrante aparece sin recargar.
- **Modo demo sin backend.** `api/client.js` usa una base en memoria compatible con `supabase-js` (filtros, relaciones, auth, storage y realtime) cuando no hay credenciales. Las pantallas ejecutan exactamente el mismo código en los dos modos.

## Correr el proyecto

Requisitos: Node 22.

```bash
npm install
npm run dev     # http://localhost:5173 en modo demo
npm test
npm run lint
npm run build
```

Para usar una base real, copia `.env.example` a `.env` y llena las variables de Supabase y la URL del servidor del bot.

## Deploy

Incluye `vercel.json` y `netlify.toml` con rutas de SPA y headers de seguridad. La demo no necesita variables de entorno.

## Autor

**Angel Iván Ortega Chavarría** · [ivx](https://github.com/ivanocdev)

Diseñé y desarrollé el bot, la base de datos y este panel.
