-- =====================================================================================
-- VJMV Movement - Agrega el usuario "Cliente" que usa la interfaz (login de tienda).
-- El script original solo crea al Administrador; sin este usuario, el login del cliente
-- (cliente@vjmvmovement.com) falla cuando la interfaz está conectada a la API.
-- Se puede ejecutar varias veces: solo inserta el usuario si todavía no existe.
-- =====================================================================================
USE VJMV_Movement_DB;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Usuarios WHERE Correo = N'cliente@vjmvmovement.com')
BEGIN
    INSERT INTO dbo.Usuarios (NombreCompleto, Correo, Clave, Rol, Activo)
    VALUES (N'Usuario VJMV', N'cliente@vjmvmovement.com', N'Quieroofertas2026*', N'Cliente', 1);
    PRINT '>> Usuario cliente creado.';
END
ELSE
    PRINT '>> El usuario cliente ya existía.';
GO

SELECT Id, NombreCompleto, Correo, Rol, Activo FROM dbo.Usuarios;
GO
