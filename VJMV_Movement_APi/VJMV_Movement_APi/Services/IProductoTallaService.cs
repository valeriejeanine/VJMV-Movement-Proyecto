using VJMV_Movement_APi.DTOs;

namespace VJMV_Movement_APi.Services
{
    public interface IProductoTallaService
    {
        Task<IReadOnlyList<ProductoTallaDto>> ObtenerTodosAsync(int? idProducto = null);
        Task<ProductoTallaDto?> ObtenerPorIdAsync(int id);
        Task<ProductoTallaDto?> GuardarTallaAsync(GuardarProductoTallaDto dto);
        Task<bool> EliminarAsync(int id);
    }
}