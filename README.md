# Backend - Cálculo IVA y Descuentos

Microservicio en Node.js + Express para calcular el valor final de un producto.

## Instalación

```bash
npm install
```

## Ejecución local

```bash
npm start
# o en modo desarrollo:
npm run dev
```

El servidor corre en `http://localhost:3010`

## Endpoint

### POST /calcularValorFinal/

**Body (JSON):**
```json
{
  "codigo": "PROD001",
  "nombre": "Televisor Samsung",
  "costoBase": 100000,
  "iva": 19,
  "descuento": 15
}
```

**Respuesta exitosa (200):**
```json
{
  "codigoHTTP": 200,
  "Titulo": "Valor Final a Pagar",
  "valorBase": 100000,
  "iva": 19,
  "descuento": 15,
  "Valor": 101150
}
```

**Respuesta con error (404):**
```json
{
  "codigoHTTP": 404,
  "Titulo": "Valor No encontrado",
  "Valor": 0
}
```

## Documentación Swagger

Disponible en: `http://localhost:3010/api-docs`

## Despliegue en Render/Railway

1. Crear cuenta en [Render](https://render.com) o [Railway](https://railway.app)
2. Conectar el repositorio de GitHub del backend
3. Configurar: `Build Command: npm install` | `Start Command: npm start`
4. La variable de entorno `PORT` se configura automáticamente
