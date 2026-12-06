using VJMV_Movement_APi.DTOs;

namespace VJMV_Movement_APi.Services
{
    public interface IUsuarioService
    {
        Task<IReadOnlyList<UsuarioDto>> ObtenerTodosAsync();
        Task<UsuarioDto?> ObtenerPorIdAsync(int id);
        Task<UsuarioDto?> ValidarLoginAsync(LoginDto dto);
        Task<UsuarioDto> CrearAsync(GuardarUsuarioDto dto);
        Task<bool> ActualizarAsync(int id, GuardarUsuarioDto dto);
        Task<bool> EliminarAsync(int id);
    }
}