namespace VJMV_Movement_APi.DTOs
{
    public class ProductoTallaDto
    {
        public int Id { get; set; }
        public int IdProducto { get; set; }
        public string Talla { get; set; } = string.Empty;
        public int Stock { get; set; }
    }
}
