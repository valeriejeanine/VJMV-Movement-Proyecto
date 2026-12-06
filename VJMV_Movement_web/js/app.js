import { ApiProductos, PERFILES_FIJOS, TALLAS_CATALOGO, TALLAS_CALZADO, TALLAS_ROPA, URL_API, USAR_API_REAL, esCategoriaCalzado, tallasDeCategoria} from './apiProductos.js';

const CLAVE_SESION = 'vjmv_usuario_sesion';
const TASA_ITBMS = 0.07;
const SEGUNDOS_MENSAJE_EXITO = 6;
let temporizadorMensaje = null;
const formatoMoneda = new Intl.NumberFormat('es-PA', { style: 'currency', currency: 'USD' });

function formatearMoneda(valor) {
    return formatoMoneda.format(valor);
}

function nombreTalla(talla) {
    return talla === 'Unica' ? 'Única' : talla;
}

function resumirTallasConStock(stockPorTalla) {
    const partes = [];
    for (const talla of TALLAS_CATALOGO) {
        const cantidad = Number(stockPorTalla?.[talla] ?? 0);
        if (cantidad > 0) {
            partes.push(`${talla}: ${cantidad}`);
        }
    }
    return partes.length > 0 ? partes.join(' | ') : 'Sin stock';
}

function tallasDelProducto(producto) {
    const base = tallasDeCategoria(producto.categoria);
    const extra = TALLAS_CATALOGO.filter(
        (t) => !base.includes(t) && Number(producto.stockPorTalla?.[t] ?? 0) > 0
    );
    return [...base, ...extra];
}

class PaginaTienda {
    #api;
    #productos = [];
    #tallasSeleccionadas = new Map();
    #carrito = [];
    #idEnEdicion = null;
    #usuarioActual = null;
    #elementos;

    constructor(api) {
        this.#api = api;
        this.#elementos = {
            mensaje: document.getElementById('mensaje'),
            barraUsuario: document.getElementById('barra-usuario'),
            navAdmin: document.getElementById('nav-admin'),
            infoNavCliente: document.getElementById('info-nav-cliente'),
            usuarioActivo: document.getElementById('usuario-activo'),
            botonCerrarSesion: document.getElementById('boton-cerrar-sesion'),

            // Login
            vistaLogin: document.getElementById('vista-login'),
            formularioLogin: document.getElementById('formulario-login'),
            botonLogin: document.getElementById('boton-login'),

            // App y Filtros
            vistaApp: document.getElementById('vista-app'),
            filtroTexto: document.getElementById('filtro-texto'),
            filtroCategoria: document.getElementById('filtro-categoria'),
            filtroGenero: document.getElementById('filtro-genero'),
            filtroTalla: document.getElementById('filtro-talla'),

            // Flujo Usuario + Carrito
            panelCliente: document.getElementById('panel-cliente'),
            contadorResultados: document.getElementById('contador-resultados'),
            gridCatalogoCliente: document.getElementById('grid-catalogo-cliente'),
            carritoCantidadBadge: document.getElementById('carrito-cantidad-badge'),
            listaCarrito: document.getElementById('lista-carrito'),
            carritoSubtotal: document.getElementById('carrito-subtotal'),
            carritoImpuesto: document.getElementById('carrito-impuesto'),
            carritoTotal: document.getElementById('carrito-total'),
            botonFinalizarCompra: document.getElementById('boton-finalizar-compra'),
            botonVaciarCarrito: document.getElementById('boton-vaciar-carrito'),

            // Flujo Admin + CRUD
            panelAdmin: document.getElementById('panel-admin'),
            navCatalogoAdmin: document.getElementById('nav-catalogo-admin'),
            navGestion: document.getElementById('nav-gestion'),
            seccionCatalogoAdmin: document.getElementById('seccion-catalogo-admin'),
            seccionGestion: document.getElementById('seccion-gestion'),
            metricaTotal: document.getElementById('metrica-total'),
            metricaStock: document.getElementById('metrica-stock'),
            metricaValor: document.getElementById('metrica-valor'),
            gridCatalogoAdmin: document.getElementById('grid-catalogo-admin'),
            botonIrNuevo: document.getElementById('boton-ir-nuevo'),

            formularioProducto: document.getElementById('formulario-producto'),
            resumenStockFormulario: document.getElementById('resumen-stock-formulario'),
            tituloFormulario: document.getElementById('titulo-formulario'),
            etiquetaModo: document.getElementById('etiqueta-modo'),
            botonGuardar: document.getElementById('boton-guardar'),
            botonCancelar: document.getElementById('boton-cancelar'),
            cuerpoTabla: document.getElementById('cuerpo-tabla')
        };
    }

    async iniciar() {
        this.#elementos.formularioLogin.addEventListener('submit', (evento) => this.#iniciarSesion(evento));
        this.#elementos.botonCerrarSesion.addEventListener('click', () => this.#cerrarSesion());

        this.#elementos.filtroTexto.addEventListener('input', () => this.#renderizarVistas());
        this.#elementos.filtroCategoria.addEventListener('change', () => this.#renderizarVistas());
        this.#elementos.filtroGenero.addEventListener('change', () => this.#renderizarVistas());
        this.#elementos.filtroTalla.addEventListener('change', () => this.#renderizarVistas());

        this.#elementos.botonFinalizarCompra.addEventListener('click', () => this.#finalizarCompra());
        this.#elementos.botonVaciarCarrito.addEventListener('click', () => this.#vaciarCarrito());

        this.#elementos.navCatalogoAdmin.addEventListener('click', (evento) => this.#cambiarSeccionAdmin('catalogo', evento));
        this.#elementos.navGestion.addEventListener('click', (evento) => this.#cambiarSeccionAdmin('gestion', evento));
        this.#elementos.botonIrNuevo.addEventListener('click', () => {
            this.#limpiarFormulario();
            this.#cambiarSeccionAdmin('gestion');
            this.#elementos.formularioProducto.elements.nombre.focus();
        });

        this.#prepararTallasCalzado();

        for (const talla of TALLAS_CATALOGO) {
            const inputTalla = this.#elementos.formularioProducto.elements[`stock_${talla}`];
            inputTalla.addEventListener('input', () => this.#actualizarResumenStockFormulario());
        }

        this.#elementos.formularioProducto.addEventListener('submit', (evento) => this.#guardarProducto(evento));
        this.#elementos.botonCancelar.addEventListener('click', () => this.#limpiarFormulario());

        const sesionGuardada = sessionStorage.getItem(CLAVE_SESION);
        if (sesionGuardada) {
            this.#usuarioActual = JSON.parse(sesionGuardada);
            await this.#activarSesion(this.#usuarioActual, false);
        }
    }

    // ───────── Control de Acceso (Redirección automática por perfil) ─────────

    async #iniciarSesion(evento) {
        evento.preventDefault();
        const campos = this.#elementos.formularioLogin.elements;
        const credenciales = {
            correo: campos.correo.value.trim(),
            clave: campos.clave.value
        };

        if (!credenciales.correo || !credenciales.clave) {
            this.#mostrarMensaje('Debe ingresar su correo y contraseña.', 'error');
            return;
        }

        this.#elementos.botonLogin.disabled = true;

        await this.#ejecutar(async () => {
            const usuario = await this.#api.iniciarSesion(credenciales);
            sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
            this.#elementos.formularioLogin.reset();
            await this.#activarSesion(usuario, true);
        });

        this.#elementos.botonLogin.disabled = false;
    }

    #esAdministrador(usuario) {
        const rolNormalizado = (usuario?.rol ?? '').toLowerCase();
        const correoNormalizado = (usuario?.correo ?? '').toLowerCase();
        return rolNormalizado === 'administrador' ||
            rolNormalizado === 'gestor' ||
            correoNormalizado === PERFILES_FIJOS.admin.correo.toLowerCase();
    }

    async #activarSesion(usuario, mostrarBienvenida) {
        this.#usuarioActual = usuario;
        const esAdmin = this.#esAdministrador(usuario);

        this.#elementos.usuarioActivo.textContent = `${usuario.nombreCompleto} (${esAdmin ? 'Admin' : 'Usuario'})`;
        this.#elementos.vistaLogin.hidden = true;
        this.#elementos.vistaApp.hidden = false;
        this.#elementos.barraUsuario.hidden = false;

        this.#elementos.panelAdmin.hidden = !esAdmin;
        this.#elementos.navAdmin.hidden = !esAdmin;
        this.#elementos.panelCliente.hidden = esAdmin;
        this.#elementos.infoNavCliente.hidden = esAdmin;

        await this.#cargarProductos();
        this.#renderizarCarrito();

        if (mostrarBienvenida) {
            this.#mostrarMensaje(
                esAdmin
                    ? `Bienvenido/a al panel administrativo, ${usuario.nombreCompleto}.`
                    : `Bienvenido/a a VJMV Movement, ${usuario.nombreCompleto}.`,
                'exito'
            );
        }
    }

    #cerrarSesion() {
        this.#usuarioActual = null;
        this.#productos = [];
        this.#tallasSeleccionadas.clear();
        this.#carrito = [];
        this.#limpiarFormulario();
        this.#limpiarFiltros();
        sessionStorage.removeItem(CLAVE_SESION);

        this.#elementos.vistaApp.hidden = true;
        this.#elementos.barraUsuario.hidden = true;
        this.#elementos.vistaLogin.hidden = false;
        this.#mostrarMensaje('Sesión cerrada correctamente.', 'exito');
    }

    // ───────── Navegación Admin ─────────

    #cambiarSeccionAdmin(seccion, evento = null) {
        if (!this.#usuarioActual || !this.#esAdministrador(this.#usuarioActual)) {
            return;
        }

        const esCatalogo = seccion === 'catalogo';
        this.#elementos.seccionCatalogoAdmin.hidden = !esCatalogo;
        this.#elementos.seccionGestion.hidden = esCatalogo;

        this.#elementos.navCatalogoAdmin.className = esCatalogo ? 'boton-nav-activo' : 'boton-nav';
        this.#elementos.navGestion.className = esCatalogo ? 'boton-nav' : 'boton-nav-activo';

        evento?.currentTarget?.blur();
        this.#ocultarMensaje();
    }

    // ───────── Carga, Filtros y Renderizado ─────────

    async #cargarProductos() {
        this.#productos = await this.#api.obtenerProductos();
        this.#actualizarMetricasAdmin();
        this.#renderizarVistas();
    }

    #actualizarMetricasAdmin() {
        const totalProductos = this.#productos.length;
        const totalStock = this.#productos.reduce((acum, p) => acum + Number(p.stock), 0);
        const valorInventario = this.#productos.reduce((acum, p) => acum + Number(p.precio) * Number(p.stock), 0);

        this.#elementos.metricaTotal.textContent = String(totalProductos);
        this.#elementos.metricaStock.textContent = String(totalStock);
        this.#elementos.metricaValor.textContent = formatearMoneda(valorInventario);
    }

    #limpiarFiltros() {
        this.#elementos.filtroTexto.value = '';
        this.#elementos.filtroCategoria.value = '';
        this.#elementos.filtroGenero.value = '';
        this.#elementos.filtroTalla.value = '';
    }

    #obtenerProductosFiltrados() {
        const texto = this.#elementos.filtroTexto.value.trim().toLowerCase();
        const categoria = this.#elementos.filtroCategoria.value;
        const genero = this.#elementos.filtroGenero.value;
        const talla = this.#elementos.filtroTalla.value;

        return this.#productos.filter((producto) => {
            const coincideCategoria = !categoria || producto.categoria === categoria;
            const coincideGenero = !genero || producto.genero === genero;
            const coincideTalla = !talla || this.#obtenerStockPorTalla(producto, talla) > 0;
            const coincideTexto = !texto ||
                producto.nombre.toLowerCase().includes(texto) ||
                producto.color.toLowerCase().includes(texto) ||
                (producto.descripcion ?? '').toLowerCase().includes(texto);

            return coincideCategoria && coincideGenero && coincideTalla && coincideTexto;
        });
    }

    #renderizarVistas() {
        const filtrados = this.#obtenerProductosFiltrados();
        const esAdmin = this.#esAdministrador(this.#usuarioActual);

        if (esAdmin) {
            this.#renderizarGridCatalogo(this.#elementos.gridCatalogoAdmin, filtrados, true);
            this.#renderizarTabla(filtrados);
        } else {
            this.#elementos.contadorResultados.textContent = `${filtrados.length} prenda(s) disponible(s)`;
            this.#renderizarGridCatalogo(this.#elementos.gridCatalogoCliente, filtrados, false);
        }
    }

    #obtenerStockPorTalla(producto, talla) {
        return Math.max(0, Number(producto.stockPorTalla?.[talla] ?? 0));
    }

    #obtenerTallaActiva(producto) {
        const filtroTalla = this.#elementos.filtroTalla.value;
        if (filtroTalla && this.#obtenerStockPorTalla(producto, filtroTalla) > 0) {
            this.#tallasSeleccionadas.set(producto.id, filtroTalla);
            return filtroTalla;
        }

        const guardada = this.#tallasSeleccionadas.get(producto.id);
        if (guardada && this.#obtenerStockPorTalla(producto, guardada) > 0) {
            return guardada;
        }

        const primeraConStock = TALLAS_CATALOGO.find((t) => this.#obtenerStockPorTalla(producto, t) > 0);
        if (primeraConStock) {
            this.#tallasSeleccionadas.set(producto.id, primeraConStock);
            return primeraConStock;
        }

        return null;
    }

    #obtenerStockRestanteTalla(producto, talla) {
        if (!talla) {
            return 0;
        }
        const stockBase = this.#obtenerStockPorTalla(producto, talla);
        const enCarrito = this.#carrito.find((item) => item.id === producto.id && item.talla === talla);
        const cantidadEnCarrito = enCarrito ? enCarrito.cantidad : 0;
        return Math.max(0, stockBase - cantidadEnCarrito);
    }

    #seleccionarTallaProducto(productoId, talla) {
        this.#tallasSeleccionadas.set(productoId, talla);
        this.#renderizarVistas();
    }

    #renderizarGridCatalogo(contenedor, productos, esAdmin) {
        contenedor.replaceChildren();

        if (productos.length === 0) {
            const aviso = document.createElement('p');
            aviso.className = 'tarjeta';
            aviso.textContent = 'No hay prendas que coincidan con los filtros seleccionados.';
            contenedor.append(aviso);
            return;
        }

        for (const producto of productos) {
            contenedor.append(this.#crearTarjetaProducto(producto, esAdmin));
        }
    }

    #crearTarjetaProducto(producto, esAdmin) {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'producto-card';

        const cajaImagen = document.createElement('div');
        cajaImagen.className = 'producto-imagen-contenedor';

        const imagen = document.createElement('img');
        imagen.src = producto.imagenUrl;
        imagen.alt = producto.nombre;
        imagen.loading = 'lazy';

        const badgeCategoria = document.createElement('span');
        badgeCategoria.className = 'badge-categoria';
        badgeCategoria.textContent = producto.categoria;

        const badgeStock = document.createElement('span');
        badgeStock.className = 'badge-stock';
        badgeStock.textContent = producto.stock > 0 ? `Stock total: ${producto.stock}` : 'Agotado';

        cajaImagen.append(imagen, badgeCategoria, badgeStock);

        const cuerpo = document.createElement('div');
        cuerpo.className = 'producto-cuerpo';

        const titulo = document.createElement('h3');
        titulo.className = 'producto-titulo';
        titulo.textContent = producto.nombre;

        const meta = document.createElement('p');
        meta.className = 'producto-meta';
        meta.textContent = `${producto.genero} • ${producto.color}`;

        const descripcion = document.createElement('p');
        descripcion.className = 'producto-descripcion';
        descripcion.textContent = producto.descripcion || 'Prenda deportiva VJMV Movement.';

        cuerpo.append(titulo, meta, descripcion);

        let tallaActiva = null;
        let stockTallaActiva = 0;

        if (esAdmin) {
            const resumenTallas = document.createElement('p');
            resumenTallas.className = 'resumen-tallas-admin';
            resumenTallas.textContent = `Tallas: ${resumirTallasConStock(producto.stockPorTalla)}`;
            cuerpo.append(resumenTallas);
        } else {
            tallaActiva = this.#obtenerTallaActiva(producto);
            stockTallaActiva = tallaActiva ? this.#obtenerStockRestanteTalla(producto, tallaActiva) : 0;

            const bloqueTallas = document.createElement('div');
            bloqueTallas.className = 'selector-talla-bloque';

            const cabeceraTalla = document.createElement('div');
            cabeceraTalla.className = 'selector-talla-cabecera';

            const etiquetaTalla = document.createElement('span');
            etiquetaTalla.className = 'selector-talla-titulo';
            etiquetaTalla.textContent = tallaActiva ? `Talla: ${tallaActiva}` : 'Elige talla:';

            const textoStockTalla = document.createElement('span');
            textoStockTalla.className = stockTallaActiva > 0
                ? 'stock-talla-texto'
                : 'stock-talla-texto stock-talla-agotado';
            textoStockTalla.textContent = stockTallaActiva > 0
                ? `En stock: ${stockTallaActiva}`
                : 'Sin stock disponible';

            cabeceraTalla.append(etiquetaTalla, textoStockTalla);

            const opcionesTalla = document.createElement('div');
            opcionesTalla.className = 'tallas-opciones';

            for (const talla of tallasDelProducto(producto)) {
                const stockEnEstaTalla = this.#obtenerStockPorTalla(producto, talla);
                const disponible = stockEnEstaTalla > 0;
                const botonTalla = document.createElement('button');
                botonTalla.type = 'button';
                botonTalla.textContent = talla === 'Unica' ? 'Talla Única' : nombreTalla(talla);
                botonTalla.disabled = !disponible;
                botonTalla.title = disponible
                    ? `Talla ${talla} (${stockEnEstaTalla} en stock)`
                    : `Talla ${talla} sin stock`;
                botonTalla.className = talla === tallaActiva
                    ? 'boton-talla boton-talla-activa'
                    : 'boton-talla';

                if (disponible) {
                    botonTalla.addEventListener('click', () => this.#seleccionarTallaProducto(producto.id, talla));
                }

                opcionesTalla.append(botonTalla);
            }

            bloqueTallas.append(cabeceraTalla, opcionesTalla);
            cuerpo.append(bloqueTallas);
        }

        const pie = document.createElement('div');
        pie.className = 'producto-pie';

        const precio = document.createElement('span');
        precio.className = 'producto-precio';
        precio.textContent = formatearMoneda(producto.precio);

        const acciones = document.createElement('div');
        acciones.className = 'producto-acciones';

        if (esAdmin) {
            acciones.append(
                this.#crearBoton('Editar', 'boton-secundario', () => this.#editarProducto(producto.id)),
                this.#crearBoton('Eliminar', 'boton-peligro', () => this.#eliminarProducto(producto))
            );
        } else {
            const puedeAgregar = Boolean(tallaActiva) && stockTallaActiva > 0;
            const botonAgregar = this.#crearBoton(
                puedeAgregar ? '+ Añadir' : 'Agotado',
                'boton-primario',
                () => this.#agregarAlCarrito(producto, tallaActiva)
            );
            botonAgregar.disabled = !puedeAgregar;
            acciones.append(botonAgregar);
        }

        pie.append(precio, acciones);
        cuerpo.append(pie);
        tarjeta.append(cajaImagen, cuerpo);

        return tarjeta;
    }

    // ───────── Carrito de Compras (Usuario) ─────────

    #agregarAlCarrito(producto, talla) {
        if (!talla) {
            this.#mostrarMensaje('Selecciona una talla disponible antes de añadir al carrito.', 'error');
            return;
        }

        const stockTalla = this.#obtenerStockPorTalla(producto, talla);
        if (stockTalla <= 0) {
            this.#mostrarMensaje(`La talla ${talla} no tiene stock disponible.`, 'error');
            return;
        }

        const existente = this.#carrito.find((item) => item.id === producto.id && item.talla === talla);
        const cantidadActual = existente ? existente.cantidad : 0;

        if (cantidadActual + 1 > stockTalla) {
            this.#mostrarMensaje(`Solo hay ${stockTalla} unidades en stock para la talla ${talla}.`, 'error');
            return;
        }

        if (existente) {
            existente.cantidad += 1;
        } else {
            this.#carrito.push({
                id: producto.id,
                nombre: producto.nombre,
                talla,
                color: producto.color,
                precio: Number(producto.precio),
                imagenUrl: producto.imagenUrl,
                stockMaximo: stockTalla,
                cantidad: 1
            });
        }

        this.#renderizarVistas();
        this.#renderizarCarrito();
        this.#mostrarMensaje(`"${producto.nombre}" (Talla ${talla}) agregado al carrito.`, 'exito');
    }

    #cambiarCantidadCarrito(idProducto, talla, delta) {
        const indice = this.#carrito.findIndex((item) => item.id === idProducto && item.talla === talla);
        if (indice === -1) {
            return;
        }

        const item = this.#carrito[indice];
        const nuevaCantidad = item.cantidad + delta;

        if (nuevaCantidad <= 0) {
            this.#carrito.splice(indice, 1);
        } else if (nuevaCantidad > item.stockMaximo) {
            this.#mostrarMensaje(`Stock máximo alcanzado (${item.stockMaximo} unidades en talla ${talla}).`, 'error');
            return;
        } else {
            item.cantidad = nuevaCantidad;
        }

        this.#renderizarVistas();
        this.#renderizarCarrito();
    }

    #eliminarDelCarrito(idProducto, talla) {
        this.#carrito = this.#carrito.filter((item) => !(item.id === idProducto && item.talla === talla));
        this.#renderizarVistas();
        this.#renderizarCarrito();
    }

    #vaciarCarrito() {
        this.#carrito = [];
        this.#renderizarVistas();
        this.#renderizarCarrito();
        this.#mostrarMensaje('Carrito vaciado.', 'exito');
    }

    async #finalizarCompra() {
        if (this.#carrito.length === 0) {
            return;
        }

        await this.#ejecutar(async () => {
            const productosAfectados = new Map();

            for (const item of this.#carrito) {
                if (!productosAfectados.has(item.id)) {
                    const original = this.#productos.find((p) => p.id === item.id);
                    if (original) {
                        productosAfectados.set(item.id, {
                            ...original,
                            stockPorTalla: { ...original.stockPorTalla }
                        });
                    }
                }

                const copiaProducto = productosAfectados.get(item.id);
                if (copiaProducto) {
                    const actualTalla = Number(copiaProducto.stockPorTalla[item.talla] ?? 0);
                    copiaProducto.stockPorTalla[item.talla] = Math.max(0, actualTalla - item.cantidad);
                }
            }

            for (const productoActualizado of productosAfectados.values()) {
                await this.#api.actualizarProducto(productoActualizado.id, productoActualizado);
            }

            const totalPagado = this.#calcularTotalesCarrito().total;
            this.#carrito = [];
            await this.#cargarProductos();
            this.#renderizarCarrito();
            this.#mostrarMensaje(`¡Compra confirmada por ${formatearMoneda(totalPagado)}! Stock actualizado.`, 'exito');
        });
    }

    #calcularTotalesCarrito() {
        const subtotal = this.#carrito.reduce((acum, item) => acum + item.precio * item.cantidad, 0);
        const impuesto = subtotal * TASA_ITBMS;
        const total = subtotal + impuesto;
        const totalUnidades = this.#carrito.reduce((acum, item) => acum + item.cantidad, 0);

        return { subtotal, impuesto, total, totalUnidades };
    }

    #renderizarCarrito() {
        const lista = this.#elementos.listaCarrito;
        lista.replaceChildren();

        const { subtotal, impuesto, total, totalUnidades } = this.#calcularTotalesCarrito();

        this.#elementos.carritoCantidadBadge.textContent = String(totalUnidades);
        this.#elementos.carritoSubtotal.textContent = formatearMoneda(subtotal);
        this.#elementos.carritoImpuesto.textContent = formatearMoneda(impuesto);
        this.#elementos.carritoTotal.textContent = formatearMoneda(total);

        const carritoVacio = this.#carrito.length === 0;
        this.#elementos.botonFinalizarCompra.disabled = carritoVacio;
        this.#elementos.botonVaciarCarrito.disabled = carritoVacio;

        if (carritoVacio) {
            const vacio = document.createElement('p');
            vacio.className = 'carrito-vacio';
            vacio.textContent = 'Tu carrito está vacío. Elige una talla y añade prendas desde el catálogo.';
            lista.append(vacio);
            return;
        }

        for (const item of this.#carrito) {
            const fila = document.createElement('div');
            fila.className = 'carrito-item';

            const img = document.createElement('img');
            img.src = item.imagenUrl;
            img.alt = item.nombre;

            const info = document.createElement('div');
            info.className = 'carrito-item-info';

            const titulo = document.createElement('h4');
            titulo.textContent = item.nombre;

            const detalle = document.createElement('p');
            detalle.className = 'carrito-item-detalle';
            detalle.textContent = `Talla ${item.talla} • ${formatearMoneda(item.precio)} c/u`;

            const controles = document.createElement('div');
            controles.className = 'carrito-controles';

            const btnMenos = this.#crearBoton('-', 'boton-cantidad', () => this.#cambiarCantidadCarrito(item.id, item.talla, -1));
            const cantSpan = document.createElement('span');
            cantSpan.className = 'cantidad-texto';
            cantSpan.textContent = String(item.cantidad);
            const btnMas = this.#crearBoton('+', 'boton-cantidad', () => this.#cambiarCantidadCarrito(item.id, item.talla, 1));

            controles.append(btnMenos, cantSpan, btnMas);
            info.append(titulo, detalle, controles);

            const btnQuitar = this.#crearBoton('Quitar', 'boton-quitar-item', () => this.#eliminarDelCarrito(item.id, item.talla));

            fila.append(img, info, btnQuitar);
            lista.append(fila);
        }
    }

    // ───────── Tabla y CRUD (Administrador) ─────────

    #renderizarTabla(productos) {
        const cuerpo = this.#elementos.cuerpoTabla;
        cuerpo.replaceChildren();

        if (productos.length === 0) {
            const fila = document.createElement('tr');
            const celda = this.#crearCelda('No hay productos registrados.');
            celda.colSpan = 8;
            fila.append(celda);
            cuerpo.append(fila);
            return;
        }

        for (const producto of productos) {
            cuerpo.append(this.#crearFilaTabla(producto));
        }
    }

    #crearFilaTabla(producto) {
        const fila = document.createElement('tr');

        const celdaPrenda = document.createElement('td');
        const contenedorPrenda = document.createElement('div');
        contenedorPrenda.className = 'celda-prenda';

        const miniatura = document.createElement('img');
        miniatura.src = producto.imagenUrl;
        miniatura.alt = producto.nombre;
        miniatura.className = 'miniatura-tabla';

        const nombreSpan = document.createElement('span');
        nombreSpan.textContent = producto.nombre;

        contenedorPrenda.append(miniatura, nombreSpan);
        celdaPrenda.append(contenedorPrenda);

        fila.append(
            celdaPrenda,
            this.#crearCelda(producto.categoria),
            this.#crearCelda(producto.genero),
            this.#crearCelda(resumirTallasConStock(producto.stockPorTalla)),
            this.#crearCelda(producto.color),
            this.#crearCelda(formatearMoneda(producto.precio), 'numero'),
            this.#crearCelda(String(producto.stock), 'numero')
        );

        const acciones = document.createElement('td');
        acciones.append(
            this.#crearBoton('Editar', 'boton-secundario', () => this.#editarProducto(producto.id)),
            this.#crearBoton('Eliminar', 'boton-peligro', () => this.#eliminarProducto(producto))
        );
        fila.append(acciones);

        return fila;
    }

    #crearCelda(texto, clase = '') {
        const celda = document.createElement('td');
        celda.textContent = texto;
        if (clase) {
            celda.className = clase;
        }
        return celda;
    }

    #crearBoton(texto, clase, alHacerClic) {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.textContent = texto;
        boton.className = clase;
        boton.addEventListener('click', alHacerClic);
        return boton;
    }

        #prepararTallasCalzado() {
        const formulario = this.#elementos.formularioProducto;
        const gridRopa = formulario.querySelector('.grid-tallas-inputs');
        gridRopa.id = 'grid-tallas-ropa';

        const gridCalzado = document.createElement('div');
        gridCalzado.className = 'grid-tallas-inputs';
        gridCalzado.id = 'grid-tallas-calzado';
        gridCalzado.style.display = 'none';

        for (const talla of TALLAS_CALZADO) {
            const etiqueta = document.createElement('label');
            etiqueta.append(`Talla ${talla}`);

            const input = document.createElement('input');
            input.type = 'number';
            input.name = `stock_${talla}`;
            input.min = '0';
            input.step = '1';
            input.value = '0';

            etiqueta.append(input);
            gridCalzado.append(etiqueta);
        }
        gridRopa.after(gridCalzado);

        const grupoCalzado = document.createElement('optgroup');
        grupoCalzado.label = 'Calzado';
        for (const talla of TALLAS_CALZADO) {
            const opcion = document.createElement('option');
            opcion.value = talla;
            opcion.textContent = talla;
            grupoCalzado.append(opcion);
        }
        this.#elementos.filtroTalla.append(grupoCalzado);

        formulario.elements.categoria.addEventListener('change', () => this.#actualizarTallasFormulario(true));
    }

    #actualizarTallasFormulario(reiniciarOcultas) {
        const campos = this.#elementos.formularioProducto.elements;
        const opcionElegida = campos.categoria.selectedOptions?.[0];
        const esCalzado = esCategoriaCalzado(campos.categoria.value) || esCategoriaCalzado(opcionElegida?.textContent);

        if (reiniciarOcultas) {
            for (const talla of (esCalzado ? TALLAS_ROPA : TALLAS_CALZADO)) {
                campos[`stock_${talla}`].value = 0;
            }
        }

        const hayStock = (tallas) => tallas.some((talla) => Number(campos[`stock_${talla}`].value) > 0);
        const mostrarRopa = !esCalzado || hayStock(TALLAS_ROPA);
        const mostrarCalzado = esCalzado || hayStock(TALLAS_CALZADO);

        document.getElementById('grid-tallas-ropa').style.display = mostrarRopa ? '' : 'none';
        document.getElementById('grid-tallas-calzado').style.display = mostrarCalzado ? '' : 'none';
        this.#actualizarResumenStockFormulario();
    }

    #actualizarResumenStockFormulario() {
        const campos = this.#elementos.formularioProducto.elements;
        let total = 0;

        for (const talla of TALLAS_CATALOGO) {
            const valor = Number(campos[`stock_${talla}`].value);
            if (Number.isFinite(valor) && valor > 0) {
                total += Math.floor(valor);
            }
        }

        this.#elementos.resumenStockFormulario.textContent = `Total: ${total} unidades`;
    }

    async #guardarProducto(evento) {
        evento.preventDefault();

        const datos = this.#leerFormulario();
        const errorValidacion = this.#validarDatosProducto(datos);
        if (errorValidacion) {
            this.#mostrarMensaje(errorValidacion, 'error');
            return;
        }

        this.#elementos.botonGuardar.disabled = true;

        await this.#ejecutar(async () => {
            if (this.#idEnEdicion === null) {
                await this.#api.crearProducto(datos);
                this.#mostrarMensaje('Producto registrado correctamente.', 'exito');
            } else {
                await this.#api.actualizarProducto(this.#idEnEdicion, datos);
                this.#mostrarMensaje('Producto actualizado correctamente.', 'exito');
            }

            this.#limpiarFormulario();
            await this.#cargarProductos();
        });

        this.#elementos.botonGuardar.disabled = false;
    }

    async #editarProducto(id) {
        await this.#ejecutar(async () => {
            const producto = await this.#api.obtenerProducto(id);
            const campos = this.#elementos.formularioProducto.elements;

            campos.nombre.value = producto.nombre;
            campos.categoria.value = producto.categoria;
            campos.genero.value = producto.genero;
            campos.color.value = producto.color;
            campos.precio.value = producto.precio;
            campos.imagenUrl.value = producto.imagenUrl;
            campos.descripcion.value = producto.descripcion || '';

            for (const talla of TALLAS_CATALOGO) {
                campos[`stock_${talla}`].value = producto.stockPorTalla?.[talla] ?? 0;
            }
            this.#actualizarTallasFormulario(false);

            this.#idEnEdicion = id;
            this.#elementos.tituloFormulario.textContent = `Editar producto: ${producto.nombre}`;
            this.#elementos.etiquetaModo.textContent = `Editando ID #${id}`;
            this.#elementos.botonCancelar.hidden = false;

            this.#cambiarSeccionAdmin('gestion');
            campos.nombre.focus();
        });
    }

    async #eliminarProducto(producto) {
        if (!confirm(`¿Desea eliminar "${producto.nombre}" del catálogo?`)) {
            return;
        }

        await this.#ejecutar(async () => {
            await this.#api.eliminarProducto(producto.id);

            if (this.#idEnEdicion === producto.id) {
                this.#limpiarFormulario();
            }

            this.#mostrarMensaje('Producto eliminado correctamente.', 'exito');
            await this.#cargarProductos();
        });
    }

    // ───────── Validación y Apoyo ─────────

    #leerFormulario() {
        const campos = this.#elementos.formularioProducto.elements;
        const stockPorTalla = {};

        for (const talla of TALLAS_CATALOGO) {
            stockPorTalla[talla] = Number(campos[`stock_${talla}`].value);
        }

        return {
            nombre: campos.nombre.value.trim(),
            descripcion: campos.descripcion.value.trim(),
            categoria: campos.categoria.value,
            genero: campos.genero.value,
            color: campos.color.value.trim(),
            precio: Number(campos.precio.value),
            imagenUrl: campos.imagenUrl.value.trim(),
            stockPorTalla
        };
    }

    #validarDatosProducto(datos) {
        if (!datos.nombre) {
            return 'El nombre del producto es obligatorio.';
        }
        if (!datos.categoria || !datos.genero || !datos.color) {
            return 'Debe completar categoría, sexo y color.';
        }
        if (!Number.isFinite(datos.precio) || datos.precio <= 0) {
            return 'El precio debe ser mayor a $0.00.';
        }

        let sumaTotal = 0;
        for (const talla of TALLAS_CATALOGO) {
            const cantidad = datos.stockPorTalla[talla];
            if (!Number.isInteger(cantidad) || cantidad < 0) {
                return `El stock de la talla ${talla} debe ser un entero mayor o igual a 0.`;
            }
            sumaTotal += cantidad;
        }

        if (sumaTotal <= 0) {
            return 'Debe ingresar al menos 1 unidad de stock en alguna talla.';
        }

        if (!datos.imagenUrl.startsWith('http://') && !datos.imagenUrl.startsWith('https://')) {
            return 'La URL de la imagen debe comenzar con http:// o https://.';
        }
        return null;
    }

    #limpiarFormulario() {
        this.#elementos.formularioProducto.reset();
        this.#idEnEdicion = null;
        this.#elementos.tituloFormulario.textContent = 'Nuevo producto';
        this.#elementos.etiquetaModo.textContent = 'Modo creación';
        this.#elementos.botonCancelar.hidden = true;
        this.#actualizarTallasFormulario(false);
        this.#actualizarResumenStockFormulario();
    }

    async #ejecutar(accion) {
        this.#ocultarMensaje();
        try {
            await accion();
        } catch (error) {
            this.#mostrarMensaje(error.message, 'error');
        }
    }

    #mostrarMensaje(texto, tipo) {
        const mensaje = this.#elementos.mensaje;
        mensaje.textContent = texto;
        mensaje.className = `mensaje mensaje-${tipo}`;
        mensaje.hidden = false;
        mensaje.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        clearTimeout(temporizadorMensaje);
        if (tipo === 'exito') {
          temporizadorMensaje = setTimeout(() => this.#ocultarMensaje(), SEGUNDOS_MENSAJE_EXITO * 1000);
        }
    }

    #ocultarMensaje() {
        this.#elementos.mensaje.hidden = true;
    }
}

// ───────── Punto de entrada ─────────

const pagina = new PaginaTienda(new ApiProductos(URL_API, USAR_API_REAL));
pagina.iniciar();