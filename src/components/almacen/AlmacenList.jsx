import { deleteProduct } from "../../services/productService";
import Swal from "sweetalert2";
import SaboresPopover from "./SaboresPopover";
import { useNavigate } from "react-router-dom";
import { History, Pencil, Trash2, PackageOpen } from "lucide-react";

export default function AlmacenList({ almacen, loading, onEdit, onDelete }) {
  const navigate = useNavigate();

  const handleShowHistory = (product) => {
    navigate(`/almacen/${product.id}/historial`);
  };

  const handleDelete = async (product) => {
    const result = await Swal.fire({
      title: `¿Eliminar "${product.nombre_product}"?`,
      text: "Esta acción eliminará el producto y todo su historial.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteProduct(product.id);
      await Swal.fire({
        icon: "success",
        title: "Eliminado",
        text: "El producto ha sido eliminado correctamente.",
        timer: 1800,
        showConfirmButton: false,
      });
      onDelete();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error al eliminar",
        text: error.message,
      });
    }
  };

  if (loading) {
    return (
      <div className="customers-list">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Cargando almacen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="customers-list">
      <div className="section-header">
        <h2>Inventario ({almacen.length})</h2>
      </div>

      {almacen.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <PackageOpen size={56} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <h2>No hay productos registrados</h2>
          <p>Comienza agregando tu primer producto</p>
        </div>
      ) : (
        <div className="customers-table">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Precio Menudeo</th>
                <th>Piezas/Caja</th>
                <th>Sabores</th>
                <th style={{ textAlign: "center" }}>Entradas</th>
                <th style={{ textAlign: "center" }}>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {almacen.map((product) => {
                const saboresArray = Object.values(product.saboresData);
                const totalEntradas = saboresArray.reduce(
                  (sum, s) => sum + s.entradas,
                  0
                );
                const totalStock = saboresArray.reduce(
                  (sum, s) => sum + s.stock,
                  0
                );

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="customer-name">
                        {product.nombre_product}
                      </div>
                    </td>
                    <td className="customer-phone">
                      ${parseFloat(product.prc_menudeo).toFixed(2)}
                    </td>
                    <td>{product.cant_paquete} piezas</td>
                    <td>
                      <SaboresPopover
                        saboresData={product.saboresData}
                        productoNombre={product.nombre_product}
                      />
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <strong style={{ fontSize: "16px", color: "#111827" }}>
                        {totalEntradas}
                      </strong>
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <strong style={{ fontSize: "16px", color: "#059669" }}>
                        {totalStock}
                      </strong>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn-action"
                          onClick={() => handleShowHistory(product)}
                          title="Ver historial de entradas"
                          aria-label="Ver historial de entradas"
                        >
                          <History size={16} aria-hidden="true" />
                        </button>
                        <button
                          className="btn-action"
                          onClick={() => onEdit(product)}
                          title="Editar producto"
                          aria-label="Editar producto"
                        >
                          <Pencil size={16} aria-hidden="true" />
                        </button>
                        <button
                          className="btn-action danger"
                          onClick={() => handleDelete(product)}
                          title="Eliminar producto"
                          aria-label="Eliminar producto"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
