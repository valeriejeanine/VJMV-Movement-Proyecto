using Microsoft.EntityFrameworkCore;
using VJMV_Movement_APi.Data;
using VJMV_Movement_APi.DTOs;
using VJMV_Movement_APi.Models;

namespace VJMV_Movement_APi.Services
{
    public class ProductoTallaService : IProductoTallaService
    {
        private readonly VjmvDbContext _contexto;

        public ProductoTallaService(VjmvDbContext contexto)
        {
            _contexto = contexto;
        }

        public async Task<IReadOnlyList<ProductoTallaDto>> ObtenerTodosAsync(int? idProducto = null)
        {
            var consulta = _contexto.ProductoTallas.AsNoTracking().AsQueryable();

            if (idProducto.HasValue && idProducto.Value > 0)
            {
                consulta = consulta.Where(t => t.IdProducto == idProducto.Value);
            }

            return await consulta
                .OrderBy(t => t.IdProducto)
                .ThenBy(t => t.Id)
                .Select(t => new ProductoTallaDto
                {
                    Id = t.Id,
                    IdProducto = t.IdProducto,
                    Talla = t.Talla,
                    Stock = t.Stock
                })
                .ToListAsync();
        }

        public async Task<ProductoTallaDto?> ObtenerPorIdAsync(int id)
        {
            return await _contexto.ProductoTallas
                .AsNoTracking()
                .Where(t => t.Id == id)
                .Select(t => new ProductoTallaDto
                {
                    Id = t.Id,
                    IdProducto = t.IdProducto,
                    Talla = t.Talla,
                    Stock = t.Stock
                })
                .FirstOrDefaultAsync();
        }

        public async Task<ProductoTallaDto?> GuardarTallaAsync(GuardarProductoTallaDto dto)
        {
            var existeProducto = await _contexto.Productos
                .AsNoTracking()
                .AnyAsync(p => p.Id == dto.IdProducto);

            if (!existeProducto) return null;

            var tallaLimpia = dto.Talla.Trim();
            var tallaExistente = await _contexto.ProductoTallas
                .FirstOrDefaultAsync(t => t.IdProducto == dto.IdProducto && t.Talla == tallaLimpia);

            if (tallaExistente is not null)
            {
                tallaExistente.Stock = dto.Stock;
            }
            else
            {
                tallaExistente = new ProductoTalla
                {
                    IdProducto = dto.IdProducto,
                    Talla = tallaLimpia,
                    Stock = dto.Stock
                };
                _contexto.ProductoTallas.Add(tallaExistente);
            }

            await _contexto.SaveChangesAsync();

            return new ProductoTallaDto
            {
                Id = tallaExistente.Id,
                IdProducto = tallaExistente.IdProducto,
                Talla = tallaExistente.Talla,
                Stock = tallaExistente.Stock
            };
        }

        public async Task<bool> EliminarAsync(int id)
        {
            var talla = await _contexto.ProductoTallas.FindAsync(id);
            if (talla is null) return false;

            _contexto.ProductoTallas.Remove(talla);
            await _contexto.SaveChangesAsync();
            return true;
        }
    }
}