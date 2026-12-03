/**
 * WhatsApp entrega los números de México como 521XXXXXXXXXX;
 * se muestran como +52 XXX XXX XXXX.
 */
export function formatTelefono(phone) {
  if (!phone) return "—";
  if (phone.startsWith("521") && phone.length === 13) {
    const n = phone.substring(3);
    return `+52 ${n.substring(0, 3)} ${n.substring(3, 6)} ${n.substring(6)}`;
  }
  return phone;
}
