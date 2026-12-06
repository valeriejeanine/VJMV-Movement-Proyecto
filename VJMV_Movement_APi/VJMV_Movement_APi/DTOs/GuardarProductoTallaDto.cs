using System.ComponentModel.DataAnnotations;

namespace VJMV_Movement_APi.DTOs
{
    public class GuardarProductoTallaDto
    {
        [Required(ErrorMessage = "El identificador del producto es obligatorio.")]
        [Range(1, int.MaxValue, ErrorMessage = "El identificador del producto debe ser mayor a 0.")]
        public int IdProducto { get; set; }

        [Required(ErrorMessage = "La talla es obligatoria.")]
        [RegularExpression("^(XS|S|M|L|XL|Unica|3[5-9]|4[0-4])$", ErrorMessage = "La talla debe ser XS, S, M, L, XL, Unica o un número de calzado del 35 al 44.")]
        public string Talla { get; set; } = string.Empty;

        [Required(ErrorMessage = "El stock es obligatorio.")]
        [Range(0, int.MaxValue, ErrorMessage = "El stock no puede ser negativo.")]
        public int Stock { get; set; }
    }
}
