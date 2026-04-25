const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

const app = express();
const PORT = process.env.PORT || 3010;

// ─── CORS ────────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── SWAGGER CONFIG ──────────────────────────────────────────────────────────
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Cálculo IVA y Descuentos",
      version: "1.0.0",
      description:
        "Microservicio para calcular el valor final de un producto aplicando IVA y descuentos",
      contact: {
        name: "Soporte API",
      },
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: "Servidor local",
      },
    ],
  },
  apis: ["./index.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ─── VALIDACIONES ────────────────────────────────────────────────────────────
function validarCodigo(codigo) {
  // Alfanumérico: letras y números, mínimo 1 carácter
  return /^[a-zA-Z0-9]+$/.test(codigo);
}

function validarNombre(nombre) {
  // Solo letras y espacios
  return /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(nombre);
}

function validarNumerico(valor) {
  const num = Number(valor);
  return !isNaN(num) && num >= 0;
}

// ─── RUTA PRINCIPAL ──────────────────────────────────────────────────────────
/**
 * @swagger
 * /calcularValorFinal/:
 *   post:
 *     summary: Calcula el valor final de un producto con IVA y descuento
 *     description: Recibe los datos del producto y retorna el valor final aplicando IVA y descuento
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - codigo
 *               - nombre
 *               - costoBase
 *               - iva
 *               - descuento
 *             properties:
 *               codigo:
 *                 type: string
 *                 description: Código alfanumérico del producto
 *                 example: PROD001
 *               nombre:
 *                 type: string
 *                 description: Nombre del producto (solo letras)
 *                 example: Televisor Samsung
 *               costoBase:
 *                 type: number
 *                 description: Costo base del producto
 *                 example: 100000
 *               iva:
 *                 type: number
 *                 description: Porcentaje de IVA a aplicar
 *                 example: 19
 *               descuento:
 *                 type: number
 *                 description: Porcentaje de descuento a aplicar
 *                 example: 15
 *     responses:
 *       200:
 *         description: Cálculo exitoso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 codigoHTTP:
 *                   type: integer
 *                   example: 200
 *                 Titulo:
 *                   type: string
 *                   example: Valor Final a Pagar
 *                 valorBase:
 *                   type: number
 *                   example: 100000
 *                 iva:
 *                   type: number
 *                   example: 19
 *                 descuento:
 *                   type: number
 *                   example: 15
 *                 Valor:
 *                   type: number
 *                   example: 101150
 *       404:
 *         description: Datos no válidos o no encontrados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 codigoHTTP:
 *                   type: integer
 *                   example: 404
 *                 Titulo:
 *                   type: string
 *                   example: Valor No encontrado
 *                 Valor:
 *                   type: integer
 *                   example: 0
 */
app.post("/calcularValorFinal/", (req, res) => {
  const { codigo, nombre, costoBase, iva, descuento } = req.body;

  // Verificar que existan todos los campos
  if (
    codigo === undefined ||
    nombre === undefined ||
    costoBase === undefined ||
    iva === undefined ||
    descuento === undefined
  ) {
    return res.status(404).json({
      codigoHTTP: 404,
      Titulo: "Valor No encontrado",
      Valor: 0,
    });
  }

  // Validar tipos
  if (
    !validarCodigo(codigo) ||
    !validarNombre(nombre) ||
    !validarNumerico(costoBase) ||
    !validarNumerico(iva) ||
    !validarNumerico(descuento)
  ) {
    return res.status(404).json({
      codigoHTTP: 404,
      Titulo: "Valor No encontrado",
      Valor: 0,
    });
  }

  const base = Number(costoBase);
  const porcentajeIva = Number(iva);
  const porcentajeDescuento = Number(descuento);

  // Cálculo correcto: primero descuento, luego IVA sobre precio neto
  const montoDescuento = (base * porcentajeDescuento) / 100;
  const precioNeto = base - montoDescuento;
  const montoIva = (precioNeto * porcentajeIva) / 100;
  const valorFinal = precioNeto + montoIva;

  return res.status(200).json({
    codigoHTTP: 200,
    Titulo: "Valor Final a Pagar",
    valorBase: base,
    iva: porcentajeIva,
    descuento: porcentajeDescuento,
    Valor: Math.round(valorFinal * 100) / 100,
  });
});

// ─── RUTA RAÍZ ───────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    mensaje: "API Cálculo IVA y Descuentos activa",
    documentacion: `/api-docs`,
    endpoints: {
      calcularValorFinal: "POST /calcularValorFinal/",
    },
  });
});

// ─── INICIAR SERVIDOR ────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📄 Documentación Swagger: http://localhost:${PORT}/api-docs`);
});
