using Microsoft.AspNetCore.Mvc;
using VJMV_Movement_APi.DTOs;
using VJMV_Movement_APi.Services;

namespace VJMV_Movement_APi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductosController : ControllerBase
    {
        private readonly IProductoService _servicio;

        public ProductosController(IProductoService servicio)
        {
            _servicio = servicio;
        }

        [HttpGet]
        [ProducesResponseType<IReadOnlyList<ProductoDto>>(StatusCodes.Status200OK)]
        public async Task<ActionResult<IReadOnlyList<ProductoDto>>> ObtenerTodos()
        {
            return Ok(await _servicio.ObtenerTodosAsync());
        }

        [HttpGet("{id:int}")]
        [ProducesResponseType<ProductoDto>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<ProductoDto>> ObtenerPorId(int id)
        {
            var producto = await _servicio.ObtenerPorIdAsync(id);
            return producto is null ? NotFound() : Ok(producto);
        }

        [HttpPost]
        [ProducesResponseType<ProductoDto>(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<ProductoDto>> Crear(GuardarProductoDto dto)
        {
            var creado = await _servicio.CrearAsync(dto);
            return CreatedAtAction(nameof(ObtenerPorId), new { id = creado.Id }, creado);
        }

        [HttpPut("{id:int}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Actualizar(int id, GuardarProductoDto dto)
        {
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