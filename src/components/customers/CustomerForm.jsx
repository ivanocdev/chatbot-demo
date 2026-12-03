import { useMemo, useState } from "react";
import { createCustomer, updateCustomer } from "../../services/customerService";
import { AlertCircle, CalendarDays, Save } from "lucide-react";
import { aISOLocal, parseFechaLocal, proximaFecha } from "../../utils/fechas";

const FRECUENCIAS = ["Semanal", "Quincenal", "Mensual"];

const fechaLarga = (iso) =>
  parseFechaLocal(iso).toLocaleDateString("es-MX", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

// La fecha guardada puede venir como "AAAA-MM-DD" o como ISO con hora
const fechaInicial = (valor) => (valor ? aISOLocal(parseFechaLocal(valor)) : "");

export default function CustomerForm({ customer, onClose, onSuccess }) {
  const fechaOriginal = fechaInicial(customer?.metadata?.startDate);
  const [formData, setFormData] = useState(() => ({
    name: customer?.name || "",
    phone: customer?.phone?.startsWith("521")
      ? customer.phone.substring(3)
      : customer?.phone || "",
    startDate: fechaOriginal,
    frequency: customer?.metadata?.frequency || "Semanal",
  }));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const manana = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return aISOLocal(d);
  }, []);

  // Al crear (o al cambiar la fecha) debe ser futura; al editar se puede
  // conservar la fecha original aunque ya haya pasado.
  const fechaCambio = !customer || formData.startDate !== fechaOriginal;
  const dateError =
    formData.startDate && fechaCambio && formData.startDate < manana
      ? "La fecha de inicio debe ser posterior a hoy"
      : "";

  const nextDate = proximaFecha(formData.startDate, formData.frequency);

  const isFormValid =
    formData.name.trim() !== "" &&
    formData.phone.length === 10 &&
    formData.startDate !== "" &&
    !dateError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    setLoading(true);
    setError(null);

    try {
      const customerData = {
        name: formData.name.trim(),
        phone: `521${formData.phone}`,
        metadata: {
          ...(customer?.metadata ?? {}),
          startDate: formData.startDate,
          frequency: formData.frequency,
          nextDate,
        },
      };

      if (customer) {
        await updateCustomer(customer.id, customerData);
      } else {
        await createCustomer(customerData);
      }

      onSuccess();
    } catch (err) {
      console.error("Error guardando cliente:", err);
      setError(err.message || "Error al guardar el cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-form-wrapper">
      <div className="form-section">
        <h2>{customer ? "Editar cliente" : "Nuevo cliente"}</h2>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} className="customer-form">
          <div className="form-group">
            <label htmlFor="name">Nombre del cliente o tienda *</label>
            <input
              type="text"
              id="name"
              placeholder="Ej: Tienda San Luis, Juan Pérez"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="phone">Número de teléfono *</label>
              <div className="phone-input-container">
                <span className="phone-prefix">+52</span>
                <input
                  type="text"
                  id="phone"
                  className="phone-input"
                  placeholder="7771234567"
                  inputMode="numeric"
                  value={formData.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setFormData({ ...formData, phone: value });
                  }}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  required
                />
              </div>
              <small className="input-hint">10 dígitos, sin el +52</small>
            </div>

            <div className="form-group">
              <label htmlFor="frequency">Frecuencia de pedido *</label>
              <select
                id="frequency"
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
              >
                {FRECUENCIAS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <small className="input-hint">El bot le recuerda hacer su pedido</small>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="startDate">Fecha de inicio del pedido *</label>
            <input
              type="date"
              id="startDate"
              className={`date-input ${dateError ? "input-error" : ""}`}
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              min={fechaCambio ? manana : undefined}
              required
            />
            {dateError ? (
              <small className="error-hint">
                <AlertCircle size={14} aria-hidden="true" />
                {dateError}
              </small>
            ) : (
              <small className="input-hint">
                {customer
                  ? "Puedes conservar la fecha original o elegir una a partir de mañana"
                  : "A partir de mañana"}
              </small>
            )}
          </div>

          {formData.startDate && !dateError && (
            <div className="dates">
              <div className="next-date-preview">
                <div className="preview-label">
                  <CalendarDays size={14} aria-hidden="true" />
                  Primer pedido
                </div>
                <div className="preview-date">{fechaLarga(formData.startDate)}</div>
              </div>
              <div className="next-date-preview">
                <div className="preview-label">
                  <CalendarDays size={14} aria-hidden="true" />
                  Próximo pedido ({formData.frequency.toLowerCase()})
                </div>
                <div className="preview-date">{fechaLarga(nextDate)}</div>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !isFormValid}
            >
              {!loading && <Save size={16} aria-hidden="true" />}
              {loading
                ? "Guardando..."
                : customer
                ? "Actualizar cliente"
                : "Guardar cliente"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
