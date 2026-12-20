import { listar, obtenerPorId } from '../src/services/herramientas.service.js'

const lista = await listar()
console.log('listar ->', lista.length, 'herramientas')

for (const id of ['abc', '99999', String(lista[0].id)]) {
  try {
    const h = await obtenerPorId(id)
    console.log(`obtenerPorId(${id}) -> OK:`, h.nombre)
  } catch (e) {
    console.log(`obtenerPorId(${id}) ->`, e.status, e.message)
  }
}
process.exit(0)