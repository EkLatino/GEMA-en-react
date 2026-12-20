// ===== IMPORTS =====
import express from 'express'   // el framework que crea el servidor
import cors from 'cors'         // permite que el frontend (otro puerto) llame a esta API
import dotenv from 'dotenv'     // lee el archivo .env
import { verificarToken, soloRol } from './middleware/auth.js'
import solicitudesRoutes from './routes/solicitudes.routes.js'
import herramientasRoutes from './routes/herramientas.routes.js'

// Carga las variables del .env (PORT, URL_DATABASE) en process.env
dotenv.config()

// Crea la aplicación Express
const app = express()

// ===== MIDDLEWARES GLOBALES (se ejecutan en TODAS las peticiones) =====

// CORS: sin esto, el navegador bloquea las llamadas de React (puerto 5173) a Express (puerto 3000)
app.use(cors({ origin: 'http://localhost:5173' }))

// Convierte el cuerpo JSON de las peticiones en un objeto accesible con req.body
app.use(express.json())

// ===== RUTA DE PRUEBA =====
// Sirve para comprobar que el servidor está vivo
app.get('/api/salud', (req, res) => {
  res.json({ ok: true, mensaje: 'El servidor funciona Ek' })
})

// Cualquier usuario autorizado: devuelve quién eres
app.get('/api/yo', verificarToken, (req, res) => {
    res.json(req.usuario)
  })
  
  // Solo administrador
  app.get('/api/solo-admin', verificarToken, soloRol('administrador'), (req, res) => {
    res.json({ mensaje: 'Hola administrador' })
  })

app.use('/api/solicitudes', solicitudesRoutes)
app.use('/api/herramientas', herramientasRoutes)

// ===== ARRANCAR EL SERVIDOR =====
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`)
})