import { useState, useEffect } from "react";
import {
  createProduct,
  updateProduct,
  getProductoSabores,
  createProductoSabor,
  deleteProductoSabor,
  createSabor,
  updateProductoSaborCodigo,
} from "../../services/productService";
import Swal from "sweetalert2";
import { Plus, Save } from "lucide-react";

export default function ProductForm({
  product,
  saboresDisponibles,
  onClose,
  onSuccess,
  onSaborCreated,
}) {
  const [formData, setFormData] = useState({
    nombre_product: "",
    prc_menudeo: "",
    cant_paquete: "",
  });
  const [selectedSabores, setSelectedSabores] = useState([]);
  const [showNewSaborForm, setShowNewSaborForm] = useState(false);
  const [newSaborName, setNewSaborName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saboresCodigos, setSaboresCodigos] = useState({});

  useEffect(() => {
    if (product) {
      setFormData({
        nombre_product: product.nombre_product || "",
        prc_menudeo: product.prc_menudeo || "",
        cant_paquete: product.cant_paquete || "",
      });
      loadProductSabores();
    }
  }, [product]);

  const loadProductSabores = async () => {
    if (!product) return;
    try {
      const data = await getProductoSabores(product.id);
      setSelectedSabores(data.map((ps) => ps.sabor_id));

      // Cargar códigos existentes
      const codigosExistentes = {};
      data.forEach((ps) => {
        if (ps.codigo) {
          codigosExistentes[ps.sabor_id] = ps.codigo;
        }
      });
      setSaboresCodigos(codigosExistentes);
    } catch (error) {
      console.error("Error cargando sabores del producto:", error);
    }
  };

  const handleSaborToggle = (saborId) => {
    setSelectedSabores((prev) =>
      prev.includes(saborId)
        ? prev.filter((id) => id !== saborId)
        : [...prev, saborId]
    );
  };

  const handleCreateNewSabor = async () => {
    if (!newSaborName.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Campo requerido",
        text: "Por favor ingresa el nombre del sabor",
      });
      return;
    }

    try {
      // Mismo formato que los sabores existentes ("Mango", "Piña")
      const limpio = newSaborName.trim().toLocaleLowerCase("es-MX");
      const nombre = limpio.charAt(0).toLocaleUpperCase("es-MX") + limpio.slice(1);
      const newSabor = await createSabor({ nombre });
      Swal.fire({
        icon: "success",
        title: "Sabor creado",
        text: `El sabor "${newSabor.nombre}" fue creado exitosamente`,
        timer: 1500,
        showConfirmButton: false,
      });
      setSelectedSabores([...selectedSabores, newSabor.id]);
      setNewSaborName("");
      setShowNewSaborForm(false);
      // Solo recarga la lista de sabores: el formulario sigue abierto con lo
      // que el usuario ya había capturado (antes se cerraba el modal).
      onSaborCreated?.();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo crear el sabor",
      });
    }
  };

  const isFormValid = () => {
    return (
      formData.nombre_product.trim() !== "" &&
      formData.prc_menudeo !== "" &&
      parseFloat(formData.prc_menudeo) > 0 &&
      formData.cant_paquete !== "" &&
      parseInt(formData.cant_paquete) > 0 &&
      selectedSabores.length > 0
    );
  };

  const handleCodigoChange = (saborId, codigo) => {
    setSaboresCodigos((prev) => ({
      ...prev,
      [saborId]: codigo,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isFormValid()) {
      Swal.fire({
        icon: "warning",
        title: "Campos incompletos",
        text: "Por favor completa todos los campos y selecciona al menos un sabor",
      });
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const productData = {
        nombre_product: formData.nombre_product.trim(),
        prc_menudeo: parseFloat(formData.prc_menudeo),
        cant_paquete: parseInt(formData.cant_paquete),
      };

      let savedProduct;

      if (product) {
        // Actualizar producto existente
        savedProduct = await updateProduct(product.id, productData);

        // Actualizar relaciones de sabores
        const currentSabores = await getProductoSabores(product.id);
        const currentSaborIds = currentSabores.map((ps) => ps.sabor_id);

        // Eliminar sabores desmarcados
        for (const saborId of currentSaborIds) {
          if (!selectedSabores.includes(saborId)) {
            await deleteProductoSabor(product.id, saborId);
          }
        }

        // Agregar nuevos sabores
        for (const saborId of selectedSabores) {
          if (!currentSaborIds.includes(saborId)) {
            await createProductoSabor(product.id, saborId);
          }
        }

        // Actualizar códigos de todos los sabores seleccionados
        for (const saborId of selectedSabores) {
          const codigo = saboresCodigos[saborId];
          if (codigo && codigo.trim() !== "") {
            await updateProductoSaborCodigo(product.id, saborId, codigo.trim());
          }
        }
      } else {
        // Crear nuevo producto
        savedProduct = await createProduct(productData);

        // Crear relaciones de sabores
        for (const saborId of selectedSabores) {
          await createProductoSabor(savedProduct.id, saborId);
        }

        // Actualizar códigos para producto nuevo
        for (const saborId of selectedSabores) {
          const codigo = saboresCodigos[saborId];
          if (codigo && codigo.trim() !== "") {
            await updateProductoSaborCodigo(
              savedProduct.id,
              saborId,
              codigo.trim()
            );
          }
        }
      }

      await Swal.fire({
        icon: "success",
        title: product ? "Producto actualizado" : "Producto creado",
        text: `El producto "${savedProduct.nombre_product}" fue guardado exitosamente`,
        timer: 1800,
        showConfirmButton: false,
      });

      onSuccess();
    } catch (err) {
      console.error("Error guardando producto:", err);
      setError(err.message || "Error al guardar el producto");
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message || "No se pudo guardar el producto",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-form-wrapper">
      <div className="form-section">
        <h2>{product ? "Editar producto" : "Nuevo producto"}</h2>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit} className="customer-form">
          {/* Nombre, precio y piezas en una sola fila */}
          <div className="product-main-row">
            <div className="form-group">
              <label htmlFor="nombre_product">Nombre del producto *</label>
              <input
                type="text"
                id="nombre_product"
                placeholder="Ej: Néctar 250 ml"
                value={formData.nombre_product}
                onChange={(e) =>
                  setFormData({ ...formData, nombre_product: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="prc_menudeo">Precio de menudeo ($) *</label>
              <input
                type="number"
                id="prc_menudeo"
                step="0.01"
                min="0"
                placeholder="238.00"
                value={formData.prc_menudeo}
                onChange={(e) =>
                  setFormData({ ...formData, prc_menudeo: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="cant_paquete">Piezas por caja *</label>
              <input
                type="number"
                id="cant_paquete"
                min="1"
                placeholder="6"
                value={formData.cant_paquete}
                onChange={(e) =>
                  setFormData({ ...formData, cant_paquete: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="form-group">
            <div className="form-group-header">
              <label>Sabores disponibles *</label>
              {!showNewSaborForm && (
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => setShowNewSaborForm(true)}
                >
                  <Plus size={14} aria-hidden="true" />
                  Agregar sabor
                </button>
              )}
            </div>
            <small className="input-hint">
              Selecciona al menos un sabor; el código es el que aparece en la
              factura del proveedor.
            </small>

            {showNewSaborForm && (
            <div className="new-sabor-form">
              <label htmlFor="newSabor" className="sr-only">
                Nombre del nuevo sabor
              </label>
              <input
                type="text"
                id="newSabor"
                placeholder="Nombre del nuevo sabor, ej: Tamarindo"
                value={newSaborName}
                onChange={(e) => setNewSaborName(e.target.value)}
              />
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setShowNewSaborForm(false);
                  setNewSaborName("");
                }}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleCreateNewSabor}
              >
                Crear sabor
              </button>
            </div>
            )}

            <div className="sabores-grid">
              {saboresDisponibles.map((sabor) => {
                const isSelected = selectedSabores.includes(sabor.id);
                const codigoActual = saboresCodigos[sabor.id] || "";

                return (
                  <div
                    key={sabor.id}
                    className={`sabor-checkbox-wrapper ${isSelected ? "is-selected" : ""}`}
                  >
                    <label className="sabor-checkbox">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleSaborToggle(sabor.id)}
                      />
                      <span>{sabor.nombre}</span>
                    </label>
                    {isSelected && (
                      <div className="sabor-codigo">
                        <label htmlFor={`codigo-${sabor.id}`}>
                          Código en factura
                        </label>
                        <input
                          type="text"
                          id={`codigo-${sabor.id}`}
                          className="sabor-codigo-input"
                          placeholder="Ej: 303"
                          value={codigoActual}
                          onChange={(e) =>
                            handleCodigoChange(sabor.id, e.target.value)
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>

          <div className="form-actions" style={{ marginTop: "24px" }}>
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
              disabled={loading || !isFormValid()}
            >
              {!loading && <Save size={16} aria-hidden="true" />}
              {loading
                ? "Guardando..."
                : product
                ? "Actualizar producto"
                : "Guardar producto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
