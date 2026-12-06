using Microsoft.AspNetCore.Mvc;
using VJMV_Movement_APi.DTOs;
using VJMV_Movement_APi.Services;

namespace VJMV_Movement_APi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsuariosController : ControllerBase
    {
        private readonly IUsuarioService _servicio;

        public UsuariosController(IUsuarioService servicio)
        {
            _servicio = servicio;
        }

        [HttpGet]
        [ProducesResponseType<IReadOnlyList<UsuarioDto>>(StatusCodes.Status200OK)]
        public async Task<ActionResult<IReadOnlyList<UsuarioDto>>> ObtenerTodos()
        {
            return Ok(await _servicio.ObtenerTodosAsync());
        }

        [HttpGet("{id:int}")]
        [ProducesResponseType<UsuarioDto>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<UsuarioDto>> ObtenerPorId(int id)
        {
            var usuario = await _servicio.ObtenerPorIdAsync(id);
            return usuario is null ? NotFound() : Ok(usuario);
        }

        [HttpPost("/api/auth/login")]
        [HttpPost("login")]
        [ProducesResponseType<UsuarioDto>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status401Unauthorized)]
        public async Task<ActionResult<UsuarioDto>> ValidarLogin(LoginDto dto)
        {
            var usuario = await _servicio.ValidarLoginAsync(dto);
            if (usuario is null)
            {
                return Problem(
                    statusCode: StatusCodes.Status401Unauthorized,
                    title: "No autorizado",
                    detail: "Correo o contraseña incorrectos."
                );
            }

            return Ok(usuario);
        }

        [HttpPost]
        [ProducesResponseType<UsuarioDto>(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<ActionResult<UsuarioDto>> Crear(GuardarUsuarioDto dto)
        {
            var usuariosExistentes = await _servicio.ObtenerTodosAsync();
            if (usuariosExistentes.Any(u => u.Correo.Equals(dto.Correo.Trim(), StringComparison.OrdinalIgnoreCase)))
            {
                return Problem(
                    statusCode: StatusCodes.Status409Conflict,
                    title: "Conflicto",
                    detail: "Ya existe un usuario registrado con el correo indicado."
                );
            }

            var creado = await _servicio.CrearAsync(dto);
            return CreatedAtAction(nameof(ObtenerPorId), new { id = creado.Id }, creado);
        }

        [HttpPut("{id:int}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Actualizar(int id, GuardarUsuarioDto dto)
        {
            var usuarioExistente = await _servicio.ObtenerPorIdAsync(id);
            if (usuarioExistente is null)
            {
                return NotFound();
            }

            var usuarios = await _servicio.ObtenerTodosAsync();
            if (usuarios.Any(u => u.Id != id && u.Correo.Equals(dto.Correo.Trim(), StringComparison.OrdinalIgnoreCase)))
            {
                return Problem(
                    statusCode: StatusCodes.Status409Conflict,
                    title: "Conflicto",
                    detail: "Ya existe otro usuario registrado con el correo indicado."
                );
            }

            bool actualizado = await _servicio.ActualizarAsync(id, dto);
            return actualizado ? NoContent() : NotFound();
        }

        [HttpDelete("{id:int}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Eliminar(int id)
        {
            bool eliminado = await _servicio.EliminarAsync(id);
            return eliminado ? NoContent() : NotFound();
        }
    }
}