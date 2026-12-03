/**
 * Demo data for PediBot.
 *
 * A small juice distributor that takes orders over WhatsApp. Customers,
 * conversations, products and sales are all fictional. Timestamps are built
 * relative to "now" so the dashboard always shows recent activity.
 */

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const now = Date.now()
const ago = (ms) => new Date(now - ms).toISOString()

export const DEMO_EMAIL = 'admin@pedibot.demo'
export const DEMO_PASSWORD = 'demo1234'

const ADMIN_AUTH_ID = '00000000-0000-4000-b000-000000000001'

// --- Catalog ------------------------------------------------------------------

const sabores = ['Mango', 'Durazno', 'Guayaba', 'Manzana', 'Uva', 'Pera', 'Piña', 'Naranja'].map((nombre, i) => ({
  id: i + 1,
  nombre,
  created_at: ago(120 * DAY),
}))

const products = [
  { id: 1, nombre_product: 'Néctar 250 ml', prc_menudeo: 14, cant_paquete: 24 },
  { id: 2, nombre_product: 'Néctar 1 L', prc_menudeo: 32, cant_paquete: 12 },
  { id: 3, nombre_product: 'Bebida 335 ml lata', prc_menudeo: 16, cant_paquete: 24 },
  { id: 4, nombre_product: 'Jugo 500 ml', prc_menudeo: 22, cant_paquete: 12 },
].map((p) => ({ ...p, created_at: ago(120 * DAY) }))

const flavorsByProduct = {
  1: [1, 2, 3, 4, 5, 6],
  2: [1, 2, 3, 7],
  3: [3, 5, 8],
  4: [4, 8],
}

const producto_sabores = []
const stock = []
const stock_entries = []
let id = 1
for (const [productId, flavorIds] of Object.entries(flavorsByProduct)) {
  for (const saborId of flavorIds) {
    const pid = Number(productId)
    producto_sabores.push({ id: id, product_id: pid, sabor_id: saborId, codigo: `${pid}${String(saborId).padStart(2, '0')}` })
    const received = [48, 24, 72].slice(0, 1 + ((pid + saborId) % 3))
    received.forEach((cantidad, i) => {
      stock_entries.push({
        id: stock_entries.length + 1,
        product_id: pid,
        sabor_id: saborId,
        cantidad,
        fecha_entrada: ago((i * 9 + saborId) * DAY + pid * HOUR).split('T')[0],
        created_at: ago((i * 9 + saborId) * DAY + pid * HOUR),
      })
    })
    const total = received.reduce((a, b) => a + b, 0)
    stock.push({ id, product_id: pid, sabor_id: saborId, cantidad_disponible: Math.max(0, total - ((pid * 7 + saborId * 5) % 40)) })
    id++
  }
}

// --- Customers ------------------------------------------------------------------

const customerData = [
  ['Tienda Doña Lupita', '5217771234501', 'Semanal'],
  ['Abarrotes El Güero', '5217771234502', 'Quincenal'],
  ['Miscelánea Rosita', '5217771234503', 'Semanal'],
  ['Cafetería Central', '5217771234504', 'Mensual'],
  ['Minisúper La Esquina', '5217771234505', 'Quincenal'],
  ['Carlos Mendoza', '5217771234506', null],
  ['Papelería y Dulces Ana', '5217771234507', 'Mensual'],
  ['Escuela Primaria Benito Juárez', '5217771234508', 'Semanal'],
]

const customers = customerData.map(([name, phone, frequency], i) => {
  const start = new Date(now - (90 - i * 7) * DAY)
  const stepDays = { Semanal: 7, Quincenal: 15, Mensual: 30 }[frequency]
  return {
    id: `c0000000-0000-4000-a000-00000000000${i + 1}`,
    name,
    phone,
    created_at: start.toISOString(),
    last_seen_at: ago((i * 5 + 3) * HOUR),
    metadata: {
      ...(frequency && {
        startDate: start.toISOString(),
        frequency,
        nextDate: new Date(now + ((i % 4) + 1) * DAY).toISOString(),
      }),
      ...(stepDays && { reminderEveryDays: stepDays }),
      ...(i === 5 && { blocked: false }),
    },
  }
})

// The panel admin lives in the same table, linked to an auth account.
const admin = {
  id: 'a0000000-0000-4000-a000-000000000001',
  name: 'Administrador',
  phone: null,
  id_auth: ADMIN_AUTH_ID,
  rol: 'admin',
  created_at: ago(200 * DAY),
  last_seen_at: ago(10 * MINUTE),
  metadata: {},
}

// --- Conversations -------------------------------------------------------------

const MENU_BUTTONS = { buttons: [{ body: '🛍 Hacer pedido' }, { body: '📋 Ver menú' }, { body: '❓ Ayuda' }] }

function conversation(customer, startedAgo, lines) {
  return lines.map(([direction, message, payload], i) => ({
    user_id: customer.id,
    direction,
    message,
    raw_payload: payload ?? null,
    created_at: ago(startedAgo - i * 40 * 1000),
  }))
}

const chat_history = [
  ...conversation(customers[0], 2 * HOUR, [
    ['incoming', 'Hola buenas tardes'],
    ['outgoing', '¡Hola Tienda Doña Lupita! 👋 Bienvenido.'],
    ['outgoing', '¿Qué te gustaría hacer?', MENU_BUTTONS],
    ['incoming', '🛍 Hacer pedido'],
    ['outgoing', '¡Claro! ¿Qué productos necesitas hoy?'],
    ['incoming', 'me mandas 2 paquetes de néctar chico de mango y 1 de guayaba'],
    ['outgoing', 'Perfecto, agregué a tu pedido:\n• 2 paquetes Néctar 250 ml Mango (48 pzas)\n• 1 paquete Néctar 250 ml Guayaba (24 pzas)\n\nTotal: $1,008.00\n¿Confirmo tu pedido?'],
    ['incoming', 'sí confírmalo'],
    ['outgoing', '✅ ¡Pedido confirmado! Te envío tu ticket. Llegamos mañana entre 9 y 12.'],
  ]),
  ...conversation(customers[1], 5 * HOUR, [
    ['incoming', 'Qué sabores tienen de litro?'],
    ['outgoing', 'En Néctar 1 L tenemos: Mango, Durazno, Guayaba y Piña. 🧃'],
    ['incoming', 'Y cuánto sale el paquete de durazno'],
    ['outgoing', 'El paquete de Néctar 1 L Durazno trae 12 piezas y cuesta $384.00 ($32 c/u).'],
    ['incoming', 'ok luego te confirmo'],
    ['outgoing', '¡Sin problema! Aquí estaré cuando lo necesites. 😊'],
  ]),
  ...conversation(customers[2], 26 * HOUR, [
    ['incoming', 'Buenos días'],
    ['outgoing', '¿Qué te gustaría hacer?', MENU_BUTTONS],
    ['incoming', '📋 Ver menú'],
    ['outgoing', '📋 *Menú*\n\n• Néctar 250 ml — $14\n• Néctar 1 L — $32\n• Bebida 335 ml lata — $16\n• Jugo 500 ml — $22\n\nPrecios por pieza, se venden por paquete.'],
    ['incoming', 'quiero 3 paquetes de lata de uva'],
    ['outgoing', 'Agregué 3 paquetes de Bebida 335 ml Uva (72 pzas). Total: $1,152.00 ¿Confirmo?'],
    ['incoming', 'si'],
    ['outgoing', '✅ ¡Pedido confirmado! Gracias por tu compra.'],
  ]),
  ...conversation(customers[3], 3 * DAY, [
    ['incoming', 'hola, me pueden mandar factura?'],
    ['outgoing', 'Claro, envíanos tu RFC y razón social y la generamos con tu último pedido. 🧾'],
  ]),
  ...conversation(customers[5], 4 * DAY, [
    ['incoming', 'hola'],
    ['outgoing', '¡Hola! Bienvenido a nuestro servicio de pedidos.'],
    ['outgoing', '¿Qué te gustaría hacer?', MENU_BUTTONS],
    ['incoming', '❓ Ayuda'],
    ['outgoing', 'Puedo tomar tu pedido, mostrarte el menú o resolver dudas sobre entregas. Escribe lo que necesites. 🙌'],
  ]),
  ...conversation(customers[7], 6 * DAY, [
    ['incoming', 'Buen día, para la cooperativa de la escuela necesitamos 5 paquetes de jugo de manzana'],
    ['outgoing', 'Agregué 5 paquetes de Jugo 500 ml Manzana (60 pzas). Total: $1,320.00 ¿Confirmo tu pedido?'],
    ['incoming', 'Sí por favor'],
    ['outgoing', '✅ ¡Pedido confirmado! Entregamos el lunes por la mañana.'],
  ]),
].map((m, i) => ({ id: i + 1, ...m }))

// --- Sales --------------------------------------------------------------------

const sales = []
const sale_items = []
const statuses = ['confirmed', 'confirmed', 'confirmed', 'pending', 'confirmed']
for (let i = 0; i < 34; i++) {
  const customer = customers[i % customers.length]
  const productId = (i % 4) + 1
  const product = products[productId - 1]
  const packs = (i % 3) + 1
  const total = product.prc_menudeo * product.cant_paquete * packs
  const sale = {
    id: i + 1,
    user_id: customer.id,
    status: statuses[i % statuses.length],
    total_cents: total * 100,
    ticket_url: i % 5 === 3 ? null : 'ticket-demo.pdf',
    created_at: ago((i * 2.1 + 0.2) * DAY),
  }
  sales.push(sale)
  sale_items.push({
    id: i + 1,
    sale_id: sale.id,
    product_id: productId,
    sabor_id: flavorsByProduct[productId][i % flavorsByProduct[productId].length],
    quantity: packs * product.cant_paquete,
    price_cents: product.prc_menudeo * 100,
  })
}
sales.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

// --- Promotions ---------------------------------------------------------------

const dateOnly = (iso) => iso.split('T')[0]

const promotions = [
  {
    id: 1,
    title: '2×1 en néctar de mango',
    message: '🥭 Compra un paquete de néctar de mango y llévate el segundo gratis. Válido toda la semana al pedir por WhatsApp.',
    image: '/promos/mango.svg',
    status: 'activa',
    sent_to: 245,
    send_date: dateOnly(ago(2 * DAY)),
    created_at: ago(3 * DAY),
  },
  {
    id: 2,
    title: 'Semana de la guayaba',
    message: '🤩 15% de descuento en bebida de guayaba al pedir por WhatsApp. Aplica en paquetes de 12 y 24 piezas.',
    image: '/promos/guayaba.svg',
    status: 'programada',
    sent_to: 0,
    send_date: dateOnly(ago(-5 * DAY)),
    created_at: ago(1 * DAY),
  },
  {
    id: 3,
    title: 'Combo surtido del mes',
    message: '🎁 Arma tu combo con 4 sabores y paga solo 3. Mezcla néctar, jugo y bebida en el mismo pedido.',
    image: '/promos/combo.svg',
    status: 'finalizada',
    sent_to: 189,
    send_date: dateOnly(ago(32 * DAY)),
    created_at: ago(34 * DAY),
  },
]

export const seed = {
  auth_users: [{ id: ADMIN_AUTH_ID, email: DEMO_EMAIL, password: DEMO_PASSWORD, user_metadata: { name: 'Administrador' } }],
  users: [admin, ...customers],
  chat_history,
  products,
  sabores,
  producto_sabores,
  stock,
  stock_entries,
  sales,
  sale_items,
  promotions,
}

/** Customers referenced by phone in the demo bot replies. */
export const demoCustomers = customers
