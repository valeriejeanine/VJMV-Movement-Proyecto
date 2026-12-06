// Cambia a true cuando el backend en C# esté corriendo.
// export const USAR_API_REAL = false;   // (valor original: modo demostración, sin API)
export const USAR_API_REAL = true;       // API activada: la interfaz usa el backend en C#

// La API debe estar corriendo con el perfil "http" de Visual Studio (puerto 5063).
// export const URL_API = 'https://localhost:7001';   // (valor original: perfil "https")
export const URL_API = 'http://localhost:5063';

// export const TALLAS_CATALOGO = ['XS', 'S', 'M', 'L', 'XL', 'Unica'];   // (original: solo ropa)

export const TALLAS_ROPA = ['XS', 'S', 'M', 'L', 'XL', 'Unica'];
export const TALLAS_CALZADO = ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44'];
export const TALLAS_CATALOGO = [...TALLAS_ROPA, ...TALLAS_CALZADO];

export function esCategoriaCalzado(categoria) {
    return /^(tenis|zapat|calzado)/i.test(String(categoria ?? '').trim());
}

export function tallasDeCategoria(categoria) {
    return esCategoriaCalzado(categoria) ? TALLAS_CALZADO : TALLAS_ROPA;
}

export const PERFILES_FIJOS = {
    admin: {
        correo: 'admin@vjmvmovement.com',
        clave: 'Admin2026*'
    },
    usuario: {
        correo: 'cliente@vjmvmovement.com',
        clave: 'Quieroofertas2026*'
    }
};

export class ErrorApi extends Error {
    constructor(mensaje, estado) {
        super(mensaje);
        this.name = 'ErrorApi';
        this.estado = estado;
    }
}

const USUARIOS_FIJOS = [
    {
        id: 1,
        nombreCompleto: 'Valeria Administradora',
        correo: PERFILES_FIJOS.admin.correo,
        clave: PERFILES_FIJOS.admin.clave,
        rol: 'Administrador'
    },
    {
        id: 2,
        nombreCompleto: 'Usuario VJMV',
        correo: PERFILES_FIJOS.usuario.correo,
        clave: PERFILES_FIJOS.usuario.clave,
        rol: 'Cliente'
    }
];

/* function TallasVacio() {
return { XS: 0, S: 0, M: 0, L: 0, XL: 0, Unica: 0 };   // (original: solo tallas de ropa)
}*/

function TallasVacio() {
    const mapa = {};
    for (const talla of TALLAS_CATALOGO) {
        mapa[talla] = 0;
    }
    return mapa;
}

function normalizarProducto(producto) {
    const mapa = TallasVacio();

    if (producto.stockPorTalla && typeof producto.stockPorTalla === 'object') {
        for (const talla of TALLAS_CATALOGO) {
            mapa[talla] = Math.max(0, Number(producto.stockPorTalla[talla] ?? 0));
        }
    } else if (Array.isArray(producto.tallas) && producto.tallas.length > 0) {
        // La API devuelve el stock por talla como arreglo: [{ talla: 'M', stock: 10 }, ...]
        for (const fila of producto.tallas) {
            if (TALLAS_CATALOGO.includes(fila.talla)) {
                mapa[fila.talla] = Math.max(0, Number(fila.stock ?? 0));
            }
        }
    } else if (producto.talla && TALLAS_CATALOGO.includes(producto.talla)) {
        mapa[producto.talla] = Math.max(0, Number(producto.stock ?? 0));
    }

    const stockTotal = TALLAS_CATALOGO.reduce((acum, talla) => acum + mapa[talla], 0);
    const tallaPrincipal = TALLAS_CATALOGO.find((talla) => mapa[talla] > 0) ?? producto.talla ?? 'Unica';

    return {
        ...producto,
        stockPorTalla: mapa,
        talla: tallaPrincipal,
        stock: stockTotal
    };
}

const PRODUCTOS_INICIALES = [
    {
        id: 1,
        nombre: 'Balance V2 Seamless Leggings',
        descripcion: 'Diseñados con nuestro tejido elástico sin costuras que moldea y esculpe la figura. Cintura alta acanalada que se mantiene en su lugar durante sentadillas o sprints.',
        categoria: 'Leggings',
        genero: 'Mujer',
        color: 'Speckle Black',
        precio: 42.00,
        stockPorTalla: { XS: 6, S: 12, M: 15, L: 8, XL: 4, Unica: 0 },
        imagenUrl: 'https://www.aybl.com/cdn/shop/products/AYBL_2-11-23_BALANCEV2_SPECKLEBLACK_3470.jpg?v=1699292948&width=800',
        activo: true
    },
    {
        id: 2,
        nombre: 'Empower Seamless Sports Bra',
        descripcion: 'Top deportivo de compresión media confeccionado en punto transpirable. Escote favorecedor, almohadillas extraíbles y tirantes anatómicos.',
        categoria: 'Tops',
        genero: 'Mujer',
        color: 'Black Onix',
        precio: 32.00,
        stockPorTalla: { XS: 8, S: 14, M: 10, L: 8, XL: 0, Unica: 0 },
        imagenUrl: 'https://www.aybl.com/cdn/shop/files/08.05.2025_Womens5021.jpg?v=1753892468&width=800',
        activo: true
    },
    {
        id: 3,
        nombre: 'Balance V2 Seamless Set (Top + Leggings)',
        descripcion: 'Conjunto coordinado de dos piezas en tono rubí. Máximo confort térmico y soporte muscular para entrenamientos de fuerza o yoga dinámico.',
        categoria: 'Conjuntos',
        genero: 'Mujer',
        color: 'Rumba Red',
        precio: 68.00,
        stockPorTalla: { XS: 3, S: 7, M: 6, L: 4, XL: 0, Unica: 0 },
        imagenUrl: 'https://www.aybl.com/cdn/shop/products/AYBL_2-11-23_RUMBAREDBRAANDLEGGINGS_5781.jpg?v=1699292910&width=800',
        activo: true
    },
    {
        id: 4,
        nombre: 'Everyday Matte Gym Bag',
        descripcion: 'Mochila y maletín deportivo multifuncional con acabado mate impermeable. Incluye compartimento ventilado para calzado y múltiples bolsillos para bandas y botella.',
        categoria: 'Mochilas',
        genero: 'Unisex',
        color: 'Matte Black',
        precio: 45.00,
        stockPorTalla: { XS: 0, S: 0, M: 0, L: 0, XL: 0, Unica: 25 },
        imagenUrl: 'https://www.aybl.com/cdn/shop/files/AYBL_31_08_23.jpg?v=1728587805&width=800',
        activo: true
    },
    {
        id: 5,
        nombre: 'Everyday Crew Socks (Pack x3)',
        descripcion: 'Pack de 3 pares de medias deportivas de media caña. Banda elástica en el arco plantar para evitar deslizamientos y suela con tejido afelpado.',
        categoria: 'Medias',
        genero: 'Mujer',
        color: 'Pure White',
        precio: 15.00,
        stockPorTalla: { XS: 0, S: 0, M: 0, L: 0, XL: 0, Unica: 60 },
        imagenUrl: 'https://www.aybl.com/cdn/shop/products/trio-image-comp_f6564003-1a60-41c6-8d0a-67d8bf6ca5af.jpg?v=1691585185&width=800',
        activo: true
    },
    {
        id: 6,
        nombre: 'Balance V2 Seamless Shorts',
        descripcion: 'Shorts de compresión sin costuras con tiro alto y longitud ergonómica media pierna. Tejido opaco a prueba de sentadillas y tecnología anti-fricción.',
        categoria: 'Shorts',
        genero: 'Mujer',
        color: 'Black Onix',
        precio: 30.00,
        stockPorTalla: { XS: 5, S: 15, M: 15, L: 10, XL: 0, Unica: 0 },
        imagenUrl: 'https://www.aybl.com/cdn/shop/products/AYBL_2-11-23_BLACK-BALANCE-SHORTS_4745.jpg?v=1699293157&width=800',
        activo: true
    }
];

export class ApiProductos {
    #urlBase;
    #usarApiReal;
    #productosDemo;

    constructor(urlBase, usarApiReal = false) {
        this.#urlBase = urlBase;
        this.#usarApiReal = usarApiReal;
        this.#productosDemo = PRODUCTOS_INICIALES.map((p) => normalizarProducto(p));
    }

    // ───────── Autenticación ─────────

    async iniciarSesion(credenciales) {
        if (!this.#usarApiReal) {
            const correoLimpio = credenciales.correo.trim().toLowerCase();
            const usuario = USUARIOS_FIJOS.find(
                (u) => u.correo.toLowerCase() === correoLimpio && u.clave === credenciales.clave
            );

            if (!usuario) {
                throw new ErrorApi('Correo o contraseña incorrectos.', 401);
            }

            return {
                id: usuario.id,
                nombreCompleto: usuario.nombreCompleto,
                correo: usuario.correo,
                rol: usuario.rol
            };
        }

        return this.#solicitar('/api/auth/login', 'POST', credenciales);
    }

    // ───────── Operaciones CRUD de Productos ─────────

    async obtenerProductos() {
        if (!this.#usarApiReal) {
            return this.#productosDemo
                .filter((producto) => producto.activo)
                .sort((a, b) => b.id - a.id)
                .map((producto) => normalizarProducto(producto));
        }

        const lista = await this.#solicitar('/api/productos');
        return Array.isArray(lista) ? lista.map((p) => normalizarProducto(p)) : [];
    }

    async obtenerProducto(id) {
        if (!this.#usarApiReal) {
            const encontrado = this.#productosDemo.find((producto) => producto.id === id && producto.activo);
            if (!encontrado) {
                throw new ErrorApi('El producto solicitado no existe.', 404);
            }
            return normalizarProducto(encontrado);
        }

        const producto = await this.#solicitar(`/api/productos/${id}`);
        return normalizarProducto(producto);
    }

    async crearProducto(datos) {
        const preparado = normalizarProducto(datos);

        if (!this.#usarApiReal) {
            const siguienteId = this.#productosDemo.reduce((max, p) => Math.max(max, p.id), 0) + 1;
            const nuevo = normalizarProducto({
                ...preparado,
                id: siguienteId,
                activo: true
            });
            this.#productosDemo.push(nuevo);
            return normalizarProducto(nuevo);
        }

        const creado = await this.#solicitar('/api/productos', 'POST', preparado);
        // El POST de productos no guarda el stock por talla: se guarda aparte en /api/productotallas.
        await this.#sincronizarTallas(creado.id, preparado.stockPorTalla);
        // return normalizarProducto(creado);   // (original)
        return this.obtenerProducto(creado.id);
    }

    async actualizarProducto(id, datos) {
        const preparado = normalizarProducto({ ...datos, id });

        if (!this.#usarApiReal) {
            const indice = this.#productosDemo.findIndex((producto) => producto.id === id && producto.activo);
            if (indice === -1) {
                throw new ErrorApi('El producto especificado no existe.', 404);
            }

            this.#productosDemo[indice] = normalizarProducto({
                ...this.#productosDemo[indice],
                ...preparado
            });
            return normalizarProducto(this.#productosDemo[indice]);
        }

        const actualizado = await this.#solicitar(`/api/productos/${id}`, 'PUT', preparado);
        await this.#sincronizarTallas(id, preparado.stockPorTalla);
        return actualizado ? normalizarProducto(actualizado) : preparado;
    }

    async eliminarProducto(id) {
        if (!this.#usarApiReal) {
            const indice = this.#productosDemo.findIndex((producto) => producto.id === id && producto.activo);
            if (indice === -1) {
                throw new ErrorApi('El producto que intenta eliminar no existe.', 404);
            }

            this.#productosDemo[indice].activo = false;
            return null;
        }

        return this.#solicitar(`/api/productos/${id}`, 'DELETE');
    }

    // ───────── Stock por talla en la API (tabla ProductoTallas) ─────────

    // Guarda en la API el stock de cada talla. POST /api/productotallas crea la talla o,
    // si ya existe para ese producto, actualiza su stock.
    async #sincronizarTallas(idProducto, stockPorTalla) {
        const existentes = await this.#solicitar(`/api/productotallas?idProducto=${idProducto}`);
        const tallasExistentes = new Set(Array.isArray(existentes) ? existentes.map((t) => t.talla) : []);

        for (const talla of TALLAS_CATALOGO) {
            const stock = Math.max(0, Number(stockPorTalla?.[talla] ?? 0));

            // Se guarda si tiene stock o si ya existía (para poder dejarla en 0).
            if (stock > 0 || tallasExistentes.has(talla)) {
                await this.#solicitar('/api/productotallas', 'POST', { idProducto, talla, stock });
            }
        }
    }

    // ───────── Petición HTTP real (ASP.NET Core Web API) ─────────

    async #solicitar(ruta, metodo = 'GET', cuerpo = null) {
        const opciones = {
            method: metodo,
            headers: { Accept: 'application/json' }
        };

        if (cuerpo !== null) {
            opciones.headers['Content-Type'] = 'application/json';
            opciones.body = JSON.stringify(cuerpo);
        }

        let respuesta;
        try {
            respuesta = await fetch(this.#urlBase + ruta, opciones);
        } catch {
            throw new ErrorApi('No se pudo conectar con la API en C#. Verifique que esté en ejecución.', 0);
        }

        if (respuesta.status === 204) {
            return null;
        }

        const contenido = await this.#leerJson(respuesta);

        if (!respuesta.ok) {
            throw new ErrorApi(this.#construirMensajeError(respuesta.status, contenido), respuesta.status);
        }

        return contenido;
    }

    async #leerJson(respuesta) {
        const texto = await respuesta.text();
        if (!texto) {
            return null;
        }

        try {
            return JSON.parse(texto);
        } catch {
            return null;
        }
    }

    #construirMensajeError(estado, problema) {
        if (problema?.errors) {
            return Object.values(problema.errors).flat().join(' ');
        }

        if (estado === 401) {
            return problema?.detail ?? 'Correo o contraseña incorrectos.';
        }

        if (estado === 404) {
            return 'El producto solicitado no existe.';
        }

        if (estado >= 500) {
            return 'Ocurrió un error en el servidor. Intente de nuevo más tarde.';
        }

        return problema?.detail ?? problema?.title ?? `Error ${estado}.`;
    }
}