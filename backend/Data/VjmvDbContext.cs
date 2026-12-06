using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using VJMV_Movement_APi.Models;

namespace VJMV_Movement_APi.Data;

public partial class VjmvDbContext : DbContext
{
    public VjmvDbContext()
    {
    }

    public VjmvDbContext(DbContextOptions<VjmvDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Producto> Productos { get; set; }

    public virtual DbSet<ProductoTalla> ProductoTallas { get; set; }

    public virtual DbSet<Usuario> Usuarios { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        => optionsBuilder.UseSqlServer("Name=ConnectionStrings:VjmvConnection");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Producto>(entity =>
        {
            entity.HasIndex(e => e.Activo, "IX_Productos_Activo");

            entity.HasIndex(e => e.Categoria, "IX_Productos_Categoria");

            entity.Property(e => e.Activo).HasDefaultValue(true);
            entity.Property(e => e.Categoria).HasMaxLength(50);
            entity.Property(e => e.Color).HasMaxLength(40);
            entity.Property(e => e.Descripcion).HasMaxLength(400);
            entity.Property(e => e.FechaCreacion).HasDefaultValueSql("(sysdatetime())");
            entity.Property(e => e.Genero)
                .HasMaxLength(20)
                .HasDefaultValue("Mujer");
            entity.Property(e => e.ImagenUrl).HasMaxLength(500);
            entity.Property(e => e.Nombre).HasMaxLength(120);
            entity.Property(e => e.Precio).HasColumnType("decimal(10, 2)");
            entity.Property(e => e.Talla).HasMaxLength(10);
        });

        modelBuilder.Entity<ProductoTalla>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Producto__3214EC077156107F");

            entity.HasIndex(e => new { e.IdProducto, e.Talla }, "UQ__Producto__1F153307FDE5813F").IsUnique();

            entity.Property(e => e.Talla).HasMaxLength(10);

            entity.HasOne(d => d.IdProductoNavigation).WithMany(p => p.ProductoTallas)
                .HasForeignKey(d => d.IdProducto)
                .HasConstraintName("FK__ProductoT__IdPro__4E88ABD4");
        });

        modelBuilder.Entity<Usuario>(entity =>
        {
            entity.HasIndex(e => e.Correo, "IX_Usuarios_Correo");

            entity.HasIndex(e => e.Correo, "UQ_Usuarios_Correo").IsUnique();

            entity.Property(e => e.Activo).HasDefaultValue(true);
            entity.Property(e => e.Clave).HasMaxLength(255);
            entity.Property(e => e.Correo).HasMaxLength(120);
            entity.Property(e => e.FechaCreacion).HasDefaultValueSql("(sysdatetime())");
            entity.Property(e => e.NombreCompleto).HasMaxLength(100);
            entity.Property(e => e.Rol)
                .HasMaxLength(30)
                .HasDefaultValue("Administrador");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
