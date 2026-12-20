import { Router } from 'express'
import { verificarToken } from '../middleware/auth.js'
import * as herramientasController from '../controllers/herramientas.controller.js'

const router = Router()

// Cualquier usuario autorizado puede ver herramientas (el rol no importa)
router.get('/', verificarToken, herramientasController.listar)
router.get('/:id', verificarToken, herramientasController.obtenerPorId)

export default router