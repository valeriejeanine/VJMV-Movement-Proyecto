using VJMV_Movement_APi.DTOs;

namespace VJMV_Movement_APi.Services
{
    public interface IProductoService
    {
        Task<IReadOnlyList<ProductoDto>> ObtenerTodosAsync();
        Task<ProductoDto?> ObtenerPorIdAsync(int id);
        Task<ProductoDto> CrearAsync(GuardarProductoDto dto);
        Task<bool> ActualizarAsync(int id, GuardarProductoDto dto);
        Task<bool> EliminarAsync(int id);
    }
}