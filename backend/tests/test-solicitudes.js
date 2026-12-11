import { listarTodas } from '../src/repository/solicitudes.repository.js'

const filas = await listarTodas()
console.log('Solicitudes en la base:', filas.length)
process.exit(0)