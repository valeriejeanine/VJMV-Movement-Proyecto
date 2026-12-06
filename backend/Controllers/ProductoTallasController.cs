using Microsoft.AspNetCore.Mvc;
using VJMV_Movement_APi.DTOs;
using VJMV_Movement_APi.Services;

namespace VJMV_Movement_APi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductoTallasController : ControllerBase
    {
        private readonly IProductoTallaService _servicio;
        private readonly IProductoService _productoServicio;

        public ProductoTallasController(IProductoTallaService servicio, IProductoService productoServicio)
        {
            _servicio = servicio;
            _productoServicio = productoServicio;
        }

        [HttpGet]
        [ProducesResponseType<IReadOnlyList<ProductoTallaDto>>(StatusCodes.Status200OK)]
        public async Task<ActionResult<IReadOnlyList<ProductoTallaDto>>> ObtenerTodos([FromQuery] int? idProducto)
        {
            return Ok(await _servicio.ObtenerTodosAsync(idProducto));
        }

        [HttpGet("{id:int}")]
        [ProducesResponseType<ProductoTallaDto>(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<ProductoTallaDto>> ObtenerPorId(int id)
        {
            var talla = await _servicio.ObtenerPorIdAsync(id);
            return talla is null ? NotFound() : Ok(talla);
        }

        [HttpPost]
        [ProducesResponseType<ProductoTallaDto>(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<ProductoTallaDto>> Crear(GuardarProductoTallaDto dto)
        {
            var producto = await _productoServicio.ObtenerPorIdAsync(dto.IdProducto);
            if (producto is null)
            {
                return Problem(
                    statusCode: StatusCodes.Status400BadRequest,
                    title: "Solicitud incorrecta",
                    detail: "El producto especificado no existe."
                );
            }

            var guardada = await _servicio.GuardarTallaAsync(dto);
            return CreatedAtAction(nameof(ObtenerPorId), new { id = guardada!.Id }, guardada);
        }

        [HttpPut("{id:int}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Actualizar(int id, GuardarProductoTallaDto dto)
        {
            var tallaActual = await _servicio.ObtenerPorIdAsync(id);
            if (tallaActual is null)
            {
                return NotFound();
            }

            dto.IdProducto = tallaActual.IdProducto;
            var actualizada = await _servicio.GuardarTallaAsync(dto);
            return actualizada is null ? NotFound() : NoContent();
        }

        [HttpDelete("{id:int}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Eliminar(int id)
        {
            bool eliminada = await _servicio.EliminarAsync(id);
            return eliminada ? NoContent() : NotFound();
        }
    }
}