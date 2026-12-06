using Microsoft.EntityFrameworkCore;
using VJMV_Movement_APi.Data;
using VJMV_Movement_APi.DTOs;
using VJMV_Movement_APi.Models;

namespace VJMV_Movement_APi.Services
{
    public class ProductoService : IProductoService
    {
        private readonly VjmvDbContext _contexto;

        public ProductoService(VjmvDbContext contexto)
        {
            _contexto = contexto;
        }

        public async Task<IReadOnlyList<ProductoDto>> ObtenerTodosAsync()
        {
            return await _contexto.Productos
                .AsNoTracking()
                .Where(p => p.Activo)
                .OrderByDescending(p => p.Id)
                .Select(p => new ProductoDto
                {
                    Id = p.Id,
                    Nombre = p.Nombre,
                    Descripcion = p.Descripcion,
                    Categoria = p.Categoria,
                    Genero = p.Genero,
                    Talla = p.Talla,
                    Color = p.Color,
                    Precio = p.Precio,
                    Stock = p.Stock,
                    ImagenUrl = p.ImagenUrl,
                    Activo = p.Activo,
                    FechaCreacion = p.FechaCreacion,
                    Tallas = p.ProductoTallas.Select(t => new ProductoTallaDto
                    {
                        Id = t.Id,
                        IdProducto = t.IdProducto,
                        Talla = t.Talla,
                        Stock = t.Stock
                    }).ToList()
                })
                .ToListAsync();
        }

        public async Task<ProductoDto?> ObtenerPorIdAsync(int id)
        {
            return await _contexto.Productos
                .AsNoTracking()
                .Where(p => p.Id == id)
                .Select(p => new ProductoDto
                {
                    Id = p.Id,
                    Nombre = p.Nombre,
                    Descripcion = p.Descripcion,
                    Categoria = p.Categoria,
                    Genero = p.Genero,
                    Talla = p.Talla,
                    Color = p.Color,
                    Precio = p.Precio,
                    Stock = p.Stock,
                    ImagenUrl = p.ImagenUrl,
                    Activo = p.Activo,
                    FechaCreacion = p.FechaCreacion,
                    Tallas = p.ProductoTallas.Select(t => new ProductoTallaDto
                    {
                        Id = t.Id,
                        IdProducto = t.IdProducto,
                        Talla = t.Talla,
                        Stock = t.Stock
                    }).ToList()
                })
                .FirstOrDefaultAsync();
        }

        public async Task<ProductoDto> CrearAsync(GuardarProductoDto dto)
        {
            var producto = new Producto
            {
                Nombre = dto.Nombre.Trim(),
                Descripcion = string.IsNullOrWhiteSpace(dto.Descripcion) ? null : dto.Descripcion.Trim(),
                Categoria = dto.Categoria.Trim(),
                Genero = dto.Genero.Trim(),
                Talla = dto.Talla.Trim(),
                Color = dto.Color.Trim(),
                Precio = dto.Precio,
                Stock = dto.Stock,
                ImagenUrl = dto.ImagenUrl.Trim(),
                Activo = true,
                FechaCreacion = DateTime.UtcNow
            };

            _contexto.Productos.Add(producto);
            await _contexto.SaveChangesAsync();

            return new ProductoDto
            {
                Id = producto.Id,
                Nombre = producto.Nombre,
                Descripcion = producto.Descripcion,
                Categoria = producto.Categoria,
                Genero = producto.Genero,
                Talla = producto.Talla,
                Color = producto.Color,
                Precio = producto.Precio,
                Stock = producto.Stock,
                ImagenUrl = producto.ImagenUrl,
                Activo = producto.Activo,
                FechaCreacion = producto.FechaCreacion,
                Tallas = new List<ProductoTallaDto>()
            };
        }

        public async Task<bool> ActualizarAsync(int id, GuardarProductoDto dto)
        {
            var producto = await _contexto.Productos.FindAsync(id);
            if (producto is null) return false;

            producto.Nombre = dto.Nombre.Trim();
            producto.Descripcion = string.IsNullOrWhiteSpace(dto.Descripcion) ? null : dto.Descripcion.Trim();
            producto.Categoria = dto.Categoria.Trim();
            producto.Genero = dto.Genero.Trim();
            producto.Talla = dto.Talla.Trim();
            producto.Color = dto.Color.Trim();
            producto.Precio = dto.Precio;
            producto.Stock = dto.Stock;
            producto.ImagenUrl = dto.ImagenUrl.Trim();

            await _contexto.SaveChangesAsync();
            return true;
        }

        public async Task<bool> EliminarAsync(int id)
        {
            var producto = await _contexto.Productos.FindAsync(id);
            if (producto is null) return false;

            producto.Activo = false;
            await _contexto.SaveChangesAsync();
            return true;
        }
    }
}