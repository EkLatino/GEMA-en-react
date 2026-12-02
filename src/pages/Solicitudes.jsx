import { useState, useEffect } from "react"

// El cliente de Supabase: lo usamos aquí solo para saber quién inició sesión.
import { supabase } from "../lib/supabaseClient"

// La función que guarda la solicitud en la base de datos (archivo repository).
import { crearSolicitud } from '../repository/solicitudesRepository'  

//Conexión a su correspondiente hoja de estilos
import './Solicitudes.css'


function Solicitudes() {
  // -------------------------------------------------------------------
  // 1. ESTADOS (la "memoria" del formulario)
  // Cada campo tiene su variable y su función para cambiarla.
  // -------------------------------------------------------------------
  const [solicitanteMateriales, setSolicitanteMateriales] = useState("");
  const [tipoSolicitud, setTipoSolicitud] = useState("");
  const [nombreArticulo, setNombreArticulo] = useState("");
  const [unidadMedida, setUnidadMedida] = useState("");
  const [fechaSolicitud, setFechaSolicitud] = useState("");

  // Mensajes para el usuario
  const [error, setError] = useState(""); // texto rojo si algo sale mal
  const [exito, setExito] = useState(""); // texto verde si todo sale bien

  // "guardando" es true mientras se envían los datos.
  // Sirve para bloquear el botón y que no lo presionen dos veces.
  const [guardando, setGuardando] = useState(false);

  // -------------------------------------------------------------------
  // 2. FECHA DE HOY
  // Se usa para no permitir fechas pasadas en el calendario.
  // "en-CA" devuelve el formato AAAA-MM-DD con la hora local
  // (así evitamos el error de zona horaria que tenía toISOString).
  // -------------------------------------------------------------------
  const hoy = new Date().toLocaleDateString("en-CA");

  // -------------------------------------------------------------------
  // Coloca el nombre de quien tiene la sesión abierta
  // -------------------------------------------------------------------
  useEffect(() => {
    async function cargarNombre() {
      // ¿Quién tiene la sesión iniciada?
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
  
      // Busca su nombre en la tabla perfiles
      const { data } = await supabase
        .from('perfiles')
        .select('nombre_completo')
        .eq('id', user.id)
        .single()
  
      // Usa el nombre; si no hay, usa el correo
      setSolicitanteMateriales(data?.nombre_completo || user.email)
    }
  
    cargarNombre()
  }, [])
 
  // -------------------------------------------------------------------
  // 4. LIMPIAR EL FORMULARIO
  // Se usa después de guardar. No borramos el nombre del solicitante
  // porque viene de la sesión y debe quedarse.
  // -------------------------------------------------------------------
  const limpiarFormulario = () => {
    setTipoSolicitud("");
    setNombreArticulo("");
    setUnidadMedida("");
    setFechaSolicitud("");
  };

  // -------------------------------------------------------------------
  // 5. GUARDAR LA SOLICITUD (se ejecuta al presionar el botón)
  // -------------------------------------------------------------------
  const handleGuardar = async () => {
    // Borramos los mensajes anteriores
    setError("");
    setExito("");

    // a) Validar que no falte ningún campo.
    // ".trim()" quita los espacios del inicio y del final,
    // así "   " (solo espacios) cuenta como vacío.
    if (
      !solicitanteMateriales.trim() ||
      !tipoSolicitud ||
      !nombreArticulo.trim() ||
      !unidadMedida.trim() ||
      !fechaSolicitud
    ) {
      setError("Completa todos los campos del formulario.");
      return; // salimos: no se guarda nada
    }

    // b) Validar que la fecha no sea anterior a hoy.
    // (El calendario ya lo evita, pero así también protegemos
    // si alguien escribe la fecha a mano.)
    if (fechaSolicitud < hoy) {
      setError("La fecha no puede ser anterior a hoy.");
      return;
    }

    // c) Enviar a Supabase.
    // "try" intenta guardar; si algo falla, salta a "catch".
    try {
      setGuardando(true); // bloquea el botón

      await crearSolicitud({
        solicitante: solicitanteMateriales.trim(),
        tipoSolicitud: tipoSolicitud,
        nombreArticulo: nombreArticulo.trim(),
        cantidad: unidadMedida.trim(),
        fechaRequerida: fechaSolicitud,
      });

      setExito("Solicitud registrada correctamente.");
      limpiarFormulario();
    } catch (err) {
      // El detalle técnico queda en la consola (F12) para que tú lo veas.
      console.error(err);
      // El usuario ve un mensaje simple.
      setError("No se pudo guardar la solicitud. Intenta de nuevo.");
    } finally {
      // "finally" siempre se ejecuta, haya error o no:
      // desbloqueamos el botón.
      setGuardando(false);
    }
  };

  // -------------------------------------------------------------------
  // 6. LO QUE SE VE EN PANTALLA
  // -------------------------------------------------------------------
  return (
    <>
      <h1 className="pagina-titulo">Solicitudes equipos o materiales</h1>
      <p className="pagina-descripcion">
        Registra la información completa en los campos del formulario.
      </p>

      <div className="tarjeta form-grid">
        {/* ---------- Nombre del solicitante ---------- */}
        {/* readOnly: se ve pero no se puede editar, porque viene de la sesión. */}
        <div className="campo">
          <label htmlFor="solicitanteMateriales">Nombre del solicitante</label>
          <input
            id="solicitanteMateriales"
            type="text"
            placeholder="nombres y apellidos"
            value={solicitanteMateriales}
            readOnly
          />
        </div>

        {/* ---------- Tipo de solicitud ---------- */}
        <div className="campo">
          <label htmlFor="tipoSolicitud">Tipo de solicitud</label>
          <select
            id="tipoSolicitud"
            value={tipoSolicitud}
            onChange={(e) => {
              setTipoSolicitud(e.target.value);
              setError("");
            }}
          >
            <option value="">Selecciona un tipo</option>
            <option value="equipo">Equipo o herramienta</option>
            <option value="material">Material</option>
          </select>
        </div>

        {/* ---------- Nombre del artículo ---------- */}
        <div className="campo">
          <label htmlFor="nombreArticulo">Nombre del artículo</label>
          <input
            id="nombreArticulo"
            type="text"
            placeholder="Ej: Pintura, clavos y/o equipo o herramienta"
            value={nombreArticulo}
            onChange={(e) => {
              setNombreArticulo(e.target.value);
              setError(""); // al escribir, desaparece el error
            }}
          />
        </div>

        {/* ---------- Cantidad ---------- */}
        <div className="campo">
          <label htmlFor="unidadMedida">Cantidad</label>
          <input
            id="unidadMedida"
            type="text"
            placeholder="Ingrese cantidad o unidad de medida"
            value={unidadMedida}
            onChange={(e) => {
              setUnidadMedida(e.target.value);
              setError("");
            }}
          />
        </div>

        {/* ---------- Fecha en que se necesita ---------- */}
        {/* min={hoy}: el calendario no deja elegir días pasados.
            onClick con showPicker(): abre el calendario al hacer clic en cualquier parte del campo. */}
        <div className="campo">
          <label htmlFor="fechaSolicitud">Fecha en que se necesita</label>
          <input
            id="fechaSolicitud"
            type="date"
            min={hoy}
            value={fechaSolicitud}
            onChange={(e) => {
              setFechaSolicitud(e.target.value);
              setError("");
            }}
            onClick={(e) => e.target.showPicker()}
          />
        </div>

        {/* ---------- Mensajes ---------- */}
        {/* "&&" significa: si hay texto en error, muéstralo; si no, no muestres nada. */}
        {error && <p className="mensaje-error">{error}</p>}
        {exito && <p className="mensaje-exito">{exito}</p>}

        {/* ---------- Botón de envío ---------- */}
        {/* disabled={guardando}: mientras se guarda, no se puede presionar.
            El texto cambia según el estado. */}
        <button
          type="button"
          className="btn-enviar"
          onClick={handleGuardar}
          disabled={guardando}
        >
          {guardando ? "Guardando..." : "Enviar solicitud"}
        </button>
      </div>
    </>
  );
}

// Exportamos el componente para poder usarlo en las rutas de la app.
export default Solicitudes;