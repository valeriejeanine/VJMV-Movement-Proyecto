using System;
using System.Collections.Generic;

namespace VJMV_Movement_APi.Models;

public partial class ProductoTalla
{
    public int Id { get; set; }

    public int IdProducto { get; set; }

    public string Talla { get; set; } = null!;

    public int Stock { get; set; }

    public virtual Producto IdProductoNavigation { get; set; } = null!;
}
