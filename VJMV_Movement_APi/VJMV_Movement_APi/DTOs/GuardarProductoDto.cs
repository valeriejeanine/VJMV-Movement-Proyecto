using System.ComponentModel.DataAnnotations;

namespace VJMV_Movement_APi.DTOs
{
    public class GuardarProductoDto
    {
        [Required(ErrorMessage = "El nombre del producto es obligatorio.")]
        [StringLength(120, ErrorMessage = "El nombre no puede superar los 120 caracteres.")]
        public string Nombre { get; set; } = string.Empty;

        [StringLength(400, ErrorMessage = "La descripción no puede superar los 400 caracteres.")]
        public string? Descripcion { get; set; }

        [Required(ErrorMessage = "La categoría es obligatoria.")]
        [StringLength(50, ErrorMessage = "La categoría no puede superar los 50 caracteres.")]
        public string Categoria { get; set; } = string.Empty;

        [Required(ErrorMessage = "El género es obligatorio.")]
        [RegularExpression("^(Mujer|Hombre|Unisex)$", ErrorMessage = "El género debe ser Mujer, Hombre o Unisex.")]
        public string Genero { get; set; } = "Mujer";

        [Required(ErrorMessage = "La talla principal es obligatoria.")]
        [RegularExpression("^(XS|S|M|L|XL|Unica|3[5-9]|4[0-4])$", ErrorMessage = "La talla debe ser XS, S, M, L, XL, Unica o un número de calzado del 35 al 44.")]
        public string Talla { get; set; } = "Unica";

        [Required(ErrorMessage = "El color es obligatorio.")]
        [StringLength(40, ErrorMessage = "El color no puede superar los 40 caracteres.")]
        public string Color { get; set; } = string.Empty;

        [Required(ErrorMessage = "El precio es obligatorio.")]
        [Range(0.01, 99999999.99, ErrorMessage = "El precio debe ser mayor a 0.00.")]
        public decimal Precio { get; set; }

        [Required(ErrorMessage = "El stock inicial es obligatorio.")]
        [Range(0, int.MaxValue, ErrorMessage = "El stock no puede ser negativo.")]
        public int Stock { get; set; }

        [Required(ErrorMessage = "La URL de la imagen es obligatoria.")]
        [StringLength(500, ErrorMessage = "La URL de la imagen no puede superar los 500 caracteres.")]
        public string ImagenUrl { get; set; } = string.Empty;
    }
}
