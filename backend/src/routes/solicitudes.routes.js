import { Router } from 'express'
import { verificarToken } from '../middleware/auth.js'
import * as solicitudesController from '../controllers/solicitudes.controller.js'

const router = Router()

// verificarToken va delante: sin sesión válida no se llega al controller
router.post('/', verificarToken, solicitudesController.crear)
router.get('/', verificarToken, solicitudesController.listar)

export default router