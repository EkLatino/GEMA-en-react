import { crear } from '../src/services/solicitudes.service.js'

const usuarioFalso = { id: 'no-importa', correo: 'x@x.com', rol: 'usuario' }

const casos = [
  { nombre: 'tipo inválido',   datos: { tipoSolicitud: 'otro', nombreArticulo: 'Clavos', cantidad: '10', fechaRequerida: '2030-01-01' } },
  { nombre: 'artículo vacío',  datos: { tipoSolicitud: 'material', nombreArticulo: '   ', cantidad: '10', fechaRequerida: '2030-01-01' } },
  { nombre: 'fecha pasada',    datos: { tipoSolicitud: 'material', nombreArticulo: 'Clavos', cantidad: '10', fechaRequerida: '2020-01-01' } },
]

for (const caso of casos) {
  try {
    await crear(usuarioFalso, caso.datos)
    console.log(caso.nombre, '-> NO falló (mal)')
  } catch (e) {
    console.log(caso.nombre, '->', e.status, e.message)
  }
}
process.exit(0)