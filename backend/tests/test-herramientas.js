import { obtenerTodas } from '../src/repository/herramientas.repository.js'

const lista = await obtenerTodas()
console.log('Herramientas activas:', lista.length, '| tipo del id:', typeof lista[0]?.id)
process.exit(0)