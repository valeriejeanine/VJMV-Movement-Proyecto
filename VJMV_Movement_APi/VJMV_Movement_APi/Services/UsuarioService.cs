using Microsoft.EntityFrameworkCore;
using VJMV_Movement_APi.Data;
using VJMV_Movement_APi.DTOs;
using VJMV_Movement_APi.Models;

namespace VJMV_Movement_APi.Services
{
    public class UsuarioService : IUsuarioService
    {
        private readonly VjmvDbContext _contexto;

        public UsuarioService(VjmvDbContext contexto)
        {
            _contexto = contexto;
        }

        public async Task<IReadOnlyList<UsuarioDto>> ObtenerTodosAsync()
        {
            return await _contexto.Usuarios
                .AsNoTracking()
                .OrderBy(u => u.Id)
                .Select(u => new UsuarioDto
                {
                    Id = u.Id,
                    NombreCompleto = u.NombreCompleto,
                    Correo = u.Correo,
                    Rol = u.Rol,
                    Activo = u.Activo,
                    FechaCreacion = u.FechaCreacion
                })
                .ToListAsync();
        }

        public async Task<UsuarioDto?> ObtenerPorIdAsync(int id)
        {
            return await _contexto.Usuarios
                .AsNoTracking()
                .Where(u => u.Id == id)
                .Select(u => new UsuarioDto
                {
                    Id = u.Id,
                    NombreCompleto = u.NombreCompleto,
                    Correo = u.Correo,
                    Rol = u.Rol,
                    Activo = u.Activo,
                    FechaCreacion = u.FechaCreacion
                })
                .FirstOrDefaultAsync();
        }

        public async Task<UsuarioDto?> ValidarLoginAsync(LoginDto dto)
        {
            var correoLimpio = dto.Correo.Trim();

            return await _contexto.Usuarios
                .AsNoTracking()
                .Where(u => u.Correo == correoLimpio && u.Clave == dto.Clave && u.Activo)
                .Select(u => new UsuarioDto
                {
                    Id = u.Id,
                    NombreCompleto = u.NombreCompleto,
                    Correo = u.Correo,
                    Rol = u.Rol,
                    Activo = u.Activo,
                    FechaCreacion = u.FechaCreacion
                })
                .FirstOrDefaultAsync();
        }

        public async Task<UsuarioDto> CrearAsync(GuardarUsuarioDto dto)
        {
            var usuario = new Usuario
            {
                NombreCompleto = dto.NombreCompleto.Trim(),
                Correo = dto.Correo.Trim(),
                Clave = dto.Clave,
                Rol = dto.Rol.Trim(),
                Activo = dto.Activo,
                FechaCreacion = DateTime.UtcNow
            };

            _contexto.Usuarios.Add(usuario);
            await _contexto.SaveChangesAsync();

            return new UsuarioDto
            {
                Id = usuario.Id,
                NombreCompleto = usuario.NombreCompleto,
                Correo = usuario.Correo,
                Rol = usuario.Rol,
                Activo = usuario.Activo,
                FechaCreacion = usuario.FechaCreacion
            };
        }

        public async Task<bool> ActualizarAsync(int id, GuardarUsuarioDto dto)
        {
            var usuario = await _contexto.Usuarios.FindAsync(id);
            if (usuario is null) return false;

            usuario.NombreCompleto = dto.NombreCompleto.Trim();
            usuario.Correo = dto.Correo.Trim();
            if (!string.IsNullOrWhiteSpace(dto.Clave))
            {
                usuario.Clave = dto.Clave;
            }
            usuario.Rol = dto.Rol.Trim();
            usuario.Activo = dto.Activo;

            await _contexto.SaveChangesAsync();
            return true;
        }

        public async Task<bool> EliminarAsync(int id)
        {
            var usuario = await _contexto.Usuarios.FindAsync(id);
            if (usuario is null) return false;

            usuario.Activo = false;
            await _contexto.SaveChangesAsync();
            return true;
        }
    }
}