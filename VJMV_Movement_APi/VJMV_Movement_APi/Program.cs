using Microsoft.EntityFrameworkCore;
using VJMV_Movement_APi.Data;
using VJMV_Movement_APi.Services;

var builder = WebApplication.CreateBuilder(args);

// REGISTRO DE SERVICIOS

builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Respuestas de error con formato estándar (ProblemDetails).
builder.Services.AddProblemDetails();

// El DbContext generado, con la cadena de conexión de appsettings.Development.json.
builder.Services.AddDbContext<VjmvDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("VJMV_Movement_DB")));

builder.Services.AddScoped<IProductoService, ProductoService>();
builder.Services.AddScoped<IProductoTallaService, ProductoTallaService>();
builder.Services.AddScoped<IUsuarioService, UsuarioService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirFrontend", policy =>
        policy.WithOrigins("http://localhost:5500", "http://127.0.0.1:5500")
              .AllowAnyHeader()
              .AllowAnyMethod()
              // Agregado: acepta la interfaz desde cualquier puerto de localhost
              // (Live Server, dotnet-serve, etc.) durante el desarrollo.
              .SetIsOriginAllowed(origen =>
                  Uri.TryCreate(origen, UriKind.Absolute, out var uri) &&
                  (uri.Host == "localhost" || uri.Host == "127.0.0.1")));
});

var app = builder.Build();

// PIPELINE HTTP

// Captura cualquier excepción no controlada y responde 500 sin exponer detalles internos.
app.UseExceptionHandler();

// Agregado: CORS antes del resto del pipeline para que los errores de la API
// (validaciones, 401, 500) también lleguen a la interfaz y se muestren como mensajes.
app.UseCors("PermitirFrontend");

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
        options.SwaggerEndpoint("/openapi/v1.json", "API VJMV Movement v1"));
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.UseCors("PermitirFrontend");
app.MapControllers();
app.Run();