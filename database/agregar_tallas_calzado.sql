USE VJMV_Movement_DB;
GO

DECLARE @nombre sysname, @sql nvarchar(max);

SELECT @nombre = name
FROM sys.check_constraints
WHERE parent_object_id = OBJECT_ID(N'dbo.ProductoTallas')
  AND definition LIKE N'%Talla%'
  AND definition LIKE N'%XS%';

IF @nombre IS NOT NULL
BEGIN
    SET @sql = N'ALTER TABLE dbo.ProductoTallas DROP CONSTRAINT ' + QUOTENAME(@nombre);
    EXEC sp_executesql @sql;
    PRINT 'Restricción anterior eliminada: ' + @nombre;
END
GO

ALTER TABLE dbo.ProductoTallas
ADD CONSTRAINT CK_ProductoTallas_Talla
CHECK (Talla IN (N'XS', N'S', N'M', N'L', N'XL', N'Unica',
                 N'35', N'36', N'37', N'38', N'39', N'40', N'41', N'42', N'43', N'44'));
GO
