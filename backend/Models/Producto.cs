using System;
using System.Collections.Generic;

namespace VJMV_Movement_APi.Models;

public partial class Producto
{
    public int Id { get; set; }

    public string Nombre { get; set; } = null!;

    public string? Descripcion { get; set; }

    public string Categoria { get; set; } = null!;

    public string Genero { get; set; } = null!;

    public string Talla { get; set; } = null!;

    public string Color { get; set; } = null!;

    public decimal Precio { get; set; }

    public int Stock { get; set; }

    public string ImagenUrl { get; set; } = null!;

    public bool Activo { get; set; }

    public DateTime FechaCreacion { get; set; }

    public virtual ICollection<ProductoTalla> ProductoTallas { get; set; } = new List<ProductoTalla>();
}
