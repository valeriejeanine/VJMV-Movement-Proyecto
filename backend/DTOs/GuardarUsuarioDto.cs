using System.ComponentModel.DataAnnotations;

namespace VJMV_Movement_APi.DTOs
{
    public class GuardarUsuarioDto
    {
        [Required(ErrorMessage = "El nombre completo es obligatorio.")]
        [StringLength(100, ErrorMessage = "El nombre completo no puede superar los 100 caracteres.")]
        public string NombreCompleto { get; set; } = string.Empty;

        [Required(ErrorMessage = "El correo es obligatorio.")]
        [EmailAddress(ErrorMessage = "El formato del correo electrónico no es válido.")]
        [StringLength(120, ErrorMessage = "El correo no puede superar los 120 caracteres.")]
        public string Correo { get; set; } = string.Empty;

        [Required(ErrorMessage = "La clave es obligatoria.")]
        [StringLength(255, MinimumLength = 6, ErrorMessage = "La clave debe tener entre 6 y 255 caracteres.")]
        public string Clave { get; set; } = string.Empty;

        [Required(ErrorMessage = "El rol es obligatorio.")]
        [RegularExpression("^(Administrador|Gestor|Cliente)$", ErrorMessage = "El rol debe ser Administrador, Gestor o Cliente.")]
        public string Rol { get; set; } = "Cliente";

        public bool Activo { get; set; } = true;
    }
}
