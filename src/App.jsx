import { useEffect, useRef, useState } from 'react'
import { supabase } from './lib/supabase'
import * as XLSX from 'xlsx'
import logo from './assets/logo.png'

const WHATSAPP_NUMBER = '549247415473256'

// El período del consolidado se interpreta en horario de Argentina.
const rangoConsolidado = (fechaDesde, fechaHasta) => {
  const diaSiguiente = new Date(`${fechaHasta}T00:00:00Z`)
  diaSiguiente.setUTCDate(diaSiguiente.getUTCDate() + 1)
  return {
    desde: `${fechaDesde}T12:01:00-03:00`,
    hastaExclusivo: `${diaSiguiente.toISOString().slice(0, 10)}T00:00:00-03:00`,
  }
}

const styles = {
  page: {
    padding: 16,
    fontFamily: 'Arial, sans-serif',
    maxWidth: 520,
    margin: '0 auto',
    boxSizing: 'border-box',
  },
  card: {
    border: '1px solid #d9d9d9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    backgroundColor: '#ffffff',
  },
  input: {
    padding: 12,
    width: '100%',
    fontSize: 16,
    boxSizing: 'border-box',
    marginBottom: 10,
    borderRadius: 8,
    border: '1px solid #cfcfcf',
  },
  textarea: {
    padding: 12,
    width: '100%',
    height: 90,
    fontSize: 16,
    boxSizing: 'border-box',
    marginBottom: 10,
    borderRadius: 8,
    border: '1px solid #cfcfcf',
    resize: 'vertical',
  },
  button: {
    padding: '12px 16px',
    width: '100%',
    fontSize: 16,
    marginBottom: 10,
    borderRadius: 8,
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#111827',
    color: '#ffffff',
  },
  buttonSecondary: {
    padding: '12px 16px',
    width: '100%',
    fontSize: 16,
    marginBottom: 10,
    borderRadius: 8,
    border: '1px solid #cfcfcf',
    cursor: 'pointer',
    backgroundColor: '#ffffff',
    color: '#111827',
  },
  buttonDanger: {
    padding: '8px 10px',
    fontSize: 14,
    borderRadius: 6,
    border: '1px solid #ef4444',
    cursor: 'pointer',
    backgroundColor: '#ffffff',
    color: '#ef4444',
    marginRight: 6,
  },
  buttonSmall: {
    padding: '8px 10px',
    fontSize: 14,
    borderRadius: 6,
    border: '1px solid #cfcfcf',
    cursor: 'pointer',
    backgroundColor: '#ffffff',
    color: '#111827',
    marginRight: 6,
    minWidth: 56,
  },
  quickButtonsWrap: {
    display: 'flex',
    gap: 8,
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  infoBox: {
    border: '1px solid #d9d9d9',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    backgroundColor: '#f8fafc',
  },
  tableWrap: {
    overflowX: 'auto',
    marginBottom: 12,
  },
  table: {
    borderCollapse: 'collapse',
    minWidth: 520,
    width: '100%',
  },
  thtd: {
    border: '1px solid #d9d9d9',
    padding: 8,
    textAlign: 'left',
    fontSize: 14,
    verticalAlign: 'top',
  },
  title: {
    fontSize: 28,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 20,
    marginTop: 0,
    marginBottom: 12,
  },
  message: {
    marginTop: 12,
    fontWeight: 'bold',
  },
}

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)

  const [productos, setProductos] = useState([])
  const [productoSeleccionado, setProductoSeleccionado] = useState('')
  const [cantidad, setCantidad] = useState('')
  const [observaciones, setObservaciones] = useState('')
  const [items, setItems] = useState([])
  const [historial, setHistorial] = useState([])

  const [editandoIndex, setEditandoIndex] = useState(null)
  const [pedidoConfirmado, setPedidoConfirmado] = useState(false)
  const [ultimoPedidoGuardado, setUltimoPedidoGuardado] = useState(null)
  const [sucursalPedidoAdmin, setSucursalPedidoAdmin] = useState('')
  const [guardandoPedido, setGuardandoPedido] = useState(false)
  const guardandoPedidoRef = useRef(false)
  const [autoresPedidos, setAutoresPedidos] = useState({})

  const [fechaDesde, setFechaDesde] = useState('')
  const [mostrarResumenProduccion, setMostrarResumenProduccion] = useState(false)
  const [resumenProduccion, setResumenProduccion] = useState([])
  const [fechaHasta, setFechaHasta] = useState('')
const [sucursalesConPedidos, setSucursalesConPedidos] = useState(null)
const [revisionPedidos, setRevisionPedidos] = useState(0)
  const [sucursales, setSucursales] = useState([])
  const [sucursalFiltro, setSucursalFiltro] = useState('')
    // ESTIMADO DE MEDIAS
const [estimadoMedias, setEstimadoMedias] = useState(null)
const [cantidadMedias, setCantidadMedias] = useState('')
const [sugeridoMedias, setSugeridoMedias] = useState(null)
const [ultimaSemanaHistorial, setUltimaSemanaHistorial] = useState(null)
const cantidadMediasEditadaRef = useRef(false)
const cicloMediasAnteriorRef = useRef('')
const [fechaEntregaMedias, setFechaEntregaMedias] = useState(null)
const [puedeCargarMedias, setPuedeCargarMedias] = useState(false)
const [mostrarAlertaMedias, setMostrarAlertaMedias] = useState(false)
const [limiteEdicionMedias, setLimiteEdicionMedias] = useState(null)
const [estimadosAdmin, setEstimadosAdmin] = useState([])
const [fechaConsultaMedias, setFechaConsultaMedias] = useState('')
const [edicionesMediasAdmin, setEdicionesMediasAdmin] = useState({})
const [guardandoMediasAdmin, setGuardandoMediasAdmin] = useState(false)
const guardandoMediasAdminRef = useRef(false)
const [mensajeMediasAdmin, setMensajeMediasAdmin] = useState('')

  const cantidadRef = useRef(null)
  const productoRef = useRef(null)

  const pasosEspeciales = {
    5: 5,
    21: 5,
    3: 20,
    62: 20,
    592: 20,
  }

  const getPasoProducto = () => {
    const producto = productos.find(
      (p) => String(p.id) === productoSeleccionado
    )

    if (!producto) return 1

    return pasosEspeciales[producto.codigo] || 1
  }

  const getBotonesRapidos = () => {
  const producto = productos.find(
    (p) => String(p.id) === productoSeleccionado
  )

  if (!producto) return []

  // Jamón y Paleta
  if (producto.codigo === 5 || producto.codigo === 21) {
    return [5, 10, 15, 20, 25, 30, 35, 40, 45]
  }

  // Milanesas, Hamburguesa y Milastiernas
  if (producto.codigo === 3 || producto.codigo === 62 || producto.codigo === 592) {
    return [20, 40, 60, 80, 100, 120]
  }

  return []
}
// Convierte una fecha local al formato AAAA-MM-DD
const fechaLocalISO = (fecha) => {
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}
// Calcula el ciclo de ESTIMADO DE MEDIAS
const getCicloEstimadoMedias = () => {
const ahora = new Date(
  new Date().toLocaleString('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires'
  })
)
const dia = ahora.getDay()
  let diasHastaEntrega = null

  // Lunes -> recibe sábado
  if (dia === 1) diasHastaEntrega = 5

  // Jueves -> recibe martes siguiente
  if (dia === 4) diasHastaEntrega = 5

  // Viernes -> recibe jueves siguiente
  if (dia === 5) diasHastaEntrega = 6

  // Hoy no corresponde cargar estimado
  if (diasHastaEntrega === null) {
    return {
      habilitado: false,
      alerta: false,
      cerrado: false,
      fechaCarga: null,
      fechaEntrega: null,
    }
  }

  const fechaCarga = new Date(ahora)
  fechaCarga.setHours(0, 0, 0, 0)

  const fechaEntrega = new Date(fechaCarga)
  fechaEntrega.setDate(fechaEntrega.getDate() + diasHastaEntrega)

  const horaAlerta = new Date(fechaCarga)
  horaAlerta.setHours(9, 0, 0, 0)

  const horaCierre = new Date(fechaCarga)
  horaCierre.setHours(11, 0, 0, 0)

  return {
    habilitado: ahora < horaCierre,
    alerta: ahora >= horaAlerta && ahora < horaCierre,
    cerrado: ahora >= horaCierre,
    fechaCarga,
    fechaEntrega,
  }
}
const cargarEstimadoMedias = async (perfilActual) => {
  if (!perfilActual?.sucursal_id || perfilActual?.role === 'admin') return

  const ciclo = getCicloEstimadoMedias()
  if (!ciclo.fechaEntrega) return

const fechaEntrega = fechaLocalISO(ciclo.fechaEntrega)

const claveCiclo = `${perfilActual.sucursal_id}-${fechaEntrega}`

// Si cambió la sucursal o el ciclo de entrega,
// limpiamos la cantidad anterior.
if (cicloMediasAnteriorRef.current !== claveCiclo) {
  cantidadMediasEditadaRef.current = false
  setCantidadMedias('')
  setEstimadoMedias(null)
  cicloMediasAnteriorRef.current = claveCiclo
}

setFechaEntregaMedias(fechaEntrega)

// SUGERIDO DE MEDIAS
const diaRecepcion = {
  2: 'Martes',
  4: 'Jueves',
  6: 'Sabado'
}[ciclo.fechaEntrega.getDay()]

setSugeridoMedias(null)

if (diaRecepcion) {
  const { data: sugerido, error: errorSugerido } = await supabase
    .rpc('obtener_sugerido_medias', {
      p_sucursal_id: perfilActual.sucursal_id,
      p_dia_recepcion: diaRecepcion
    })

  console.log('RESULTADO SUGERIDO:', {
  diaRecepcion,
  sugerido,
  errorSugerido
})

if (errorSugerido) {
  console.error('Error obteniendo sugerido de medias:', errorSugerido)
} else {
  setSugeridoMedias(sugerido)
}
}
// CARGAR ESTIMADO DE MEDIAS
const { data, error } = await supabase
  .from('estimado_medias')
  .select('*')
  .eq('sucursal_id', perfilActual.sucursal_id)
  .eq('fecha_entrega', fechaEntrega)
  .maybeSingle()

  if (error) {
    console.error('Error cargando estimado de medias:', error)
    return
  }

  // Todavía no cargó
  if (!data) {
    cantidadMediasEditadaRef.current = false
    setEstimadoMedias(null)
    setCantidadMedias('')
    setLimiteEdicionMedias(null)
    setPuedeCargarMedias(ciclo.habilitado)
    setMostrarAlertaMedias(ciclo.alerta)
    return
  }

  // Ya existe una carga
setEstimadoMedias(data)

if (!cantidadMediasEditadaRef.current) {
  setCantidadMedias(String(data.cantidad ?? ''))
}

setMostrarAlertaMedias(false)

// La edición termina a las 11:00 del día de carga
const limiteEdicion = new Date(ciclo.fechaCarga)
limiteEdicion.setHours(11, 0, 0, 0)

setLimiteEdicionMedias(limiteEdicion)
setPuedeCargarMedias(new Date() < limiteEdicion)
}
const guardarEstimadoMedias = async () => {
  if (!perfil?.sucursal_id || perfil?.role === 'admin') return

  if (
    cantidadMedias === '' ||
    !Number.isInteger(Number(cantidadMedias)) ||
    Number(cantidadMedias) < 0
  ) {
    setMensaje('❌ Ingresá una cantidad válida de medias')
    return
  }

  if (!fechaEntregaMedias) {
    setMensaje('❌ No hay una entrega habilitada')
    return
  }

  if (!puedeCargarMedias) {
    setMensaje('❌ El horario para cargar o modificar el estimado finalizó')
    return
  }

  const ahora = new Date().toISOString()

  // MODIFICAR UN ESTIMADO YA CARGADO
  if (estimadoMedias) {
    const { error } = await supabase
      .from('estimado_medias')
      .update({
        cantidad: Number(cantidadMedias),
        actualizado_at: ahora,
      })
      .eq('id', estimadoMedias.id)

    if (error) {
      setMensaje(`❌ Error modificando estimado: ${error.message}`)
      return
    }

    setMensaje('✅ Estimado de medias actualizado')
    cantidadMediasEditadaRef.current = false
    await cargarEstimadoMedias(perfil)
    return
  }

  // PRIMERA CARGA
  const ciclo = getCicloEstimadoMedias()

  const fechaCarga = fechaLocalISO(ciclo.fechaCarga)

  const { error } = await supabase
    .from('estimado_medias')
    .insert({
      sucursal_id: perfil.sucursal_id,
      fecha_carga: fechaCarga,
      fecha_entrega: fechaEntregaMedias,
      cantidad: Number(cantidadMedias),
      cargado_at: ahora,
      actualizado_at: ahora,
    })

  if (error) {
    setMensaje(`❌ Error guardando estimado: ${error.message}`)
    return
  }

  setMensaje('✅ Estimado de medias guardado')
  cantidadMediasEditadaRef.current = false
  await cargarEstimadoMedias(perfil)
}

const cargarEstimadosAdmin = async () => {
  if (perfil?.role !== 'admin') return

  const { data, error } = await supabase
    .from('estimado_medias')
    .select('*')
    .order('fecha_entrega', { ascending: false })

  if (error) {
    console.error('Error cargando estimados:', error)
    setMensaje(`❌ Error cargando estimados: ${error.message}`)
    return
  }

  setEstimadosAdmin(data || [])
}


const guardarEdicionesMediasAdmin = async () => {
  if (perfil?.role !== 'admin' || guardandoMediasAdminRef.current) return

  const fecha = fechaSeleccionadaMedias
  const cambios = Object.entries(edicionesMediasAdmin[fecha] || {})
  if (!fecha || !cambios.length) return

  if (cambios.some(([, cambio]) =>
    !/^\d+$/.test(cambio.valor) ||
    !Number.isSafeInteger(Number(cambio.valor)) ||
    Number(cambio.valor) > 2147483647
  )) {
    setMensajeMediasAdmin('Ingresá cantidades enteras válidas (0 también cuenta).')
    return
  }

  guardandoMediasAdminRef.current = true
  setGuardandoMediasAdmin(true)
  setMensajeMediasAdmin('Guardando cambios...')
  try {
    const { error } = await supabase.rpc('guardar_medias_admin_app', {
      p_fecha_entrega: fecha,
      p_cambios: cambios.map(([sucursalId, cambio]) => ({
        sucursal_id: Number(sucursalId),
        cantidad: Number(cambio.valor),
        id_original: cambio.idOriginal,
        actualizado_original: cambio.actualizadoOriginal,
      })),
    })
    if (error) throw error

    setEdicionesMediasAdmin((anterior) => {
      const nuevos = { ...anterior }
      delete nuevos[fecha]
      return nuevos
    })
    await cargarEstimadosAdmin()
    setMensajeMediasAdmin('✅ Cambios guardados correctamente')
  } catch (error) {
    setMensajeMediasAdmin('❌ No se guardaron los cambios: ' + error.message)
  } finally {
    guardandoMediasAdminRef.current = false
    setGuardandoMediasAdmin(false)
  }
}

const cambiarCantidadMediasAdmin = (sucursal, estimado, valor) => {
  const fecha = fechaSeleccionadaMedias
  if (!fecha || guardandoMediasAdminRef.current) return
  // Fija la fecha al empezar a editar, incluso si entra una entrega más reciente.
  if (!fechaConsultaMedias) setFechaConsultaMedias(fecha)
  setMensajeMediasAdmin('')
  setEdicionesMediasAdmin((anterior) => {
    const cambios = { ...(anterior[fecha] || {}) }
    const previo = cambios[sucursal.id]
    const valorOriginal = previo ? previo.valorOriginal : String(estimado?.cantidad ?? '')
    if (valor === valorOriginal) {
      delete cambios[sucursal.id]
    } else {
      cambios[sucursal.id] = {
        valor,
        valorOriginal,
        idOriginal: previo ? previo.idOriginal : (estimado?.id ?? null),
        actualizadoOriginal: previo ? previo.actualizadoOriginal : (estimado?.actualizado_at ?? null),
      }
    }
    return { ...anterior, [fecha]: cambios }
  })
}

  const cargarPerfil = async () => {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    console.log('USER AUTH:', user)
    console.log('USER ERROR:', userError)

    if (!user) {
      setMensaje('❌ No hay usuario autenticado')
      return null
    }

    setUsuario(user)

    const { data, error } = await supabase
      .from('profiles')
      .select('usuario, role, sucursal_id')
      .eq('id', user.id)
      .single()

    console.log('PROFILE DATA:', data)
    console.log('PROFILE ERROR:', error)

    if (error) {
      setMensaje(`❌ Error perfil: ${error.message}`)
      return null
    }

    if (!data) {
      setMensaje('❌ Login ok, pero no se encontró el perfil')
      return null
    }

    const perfilBase = {
      ...data,
      sucursales: { nombre: '' },
    }

   setPerfil(perfilBase)
await cargarEstimadoMedias(perfilBase)
return perfilBase
  }

  const cargarNombreSucursal = async (sucursalId) => {
    const { data, error } = await supabase
      .from('sucursales')
      .select('nombre')
      .eq('id', sucursalId)
      .single()

    console.log('SUCURSAL DATA:', data)
    console.log('SUCURSAL ERROR:', error)

    if (error) {
      return null
    }

    return data?.nombre || null
  }
const cargarUltimaSemanaHistorial = async () => {
  const { data, error } = await supabase
    .from('historial_medias')
    .select('fecha_semana')
    .order('fecha_semana', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    console.error('Error consultando historial de medias:', error)
    return
  }

  console.log('ULTIMA SEMANA HISTORIAL:', data)
setUltimaSemanaHistorial(data?.fecha_semana || null)
}
useEffect(() => {
  let vigente = true

  setSucursalesConPedidos(null)

  if (perfil?.role !== 'admin' || !fechaDesde || !fechaHasta || fechaDesde > fechaHasta) {
    return
  }

  const consultarPedidos = async () => {
    const { desde, hastaExclusivo } = rangoConsolidado(fechaDesde, fechaHasta)
    const { data, error } = await supabase
      .from('pedidos')
      .select('sucursal_id')
      .gte('created_at', desde)
      .lt('created_at', hastaExclusivo)

    if (!vigente) return

    if (error) {
      console.error('Error consultando pedidos:', error)
      return
    }

    setSucursalesConPedidos([
      ...new Set((data || []).map(p => Number(p.sucursal_id)))
    ])
  }

  consultarPedidos()

  return () => {
    vigente = false
  }
}, [perfil?.role, fechaDesde, fechaHasta, revisionPedidos])
  const cargarProductos = async () => {
    const { data, error } = await supabase
      .from('productos')
      .select('id, codigo, nombre')
      .order('codigo', { ascending: true })

    if (error) {
      console.error(error)
      setMensaje('❌ Error cargando productos')
      return
    }

    console.log('PRODUCTOS 62 Y 592:', data?.filter(p => [62, 592].includes(Number(p.codigo))))
setProductos(data || [])
  }

  const cargarSucursales = async () => {
    const { data, error } = await supabase
      .from('sucursales')
      .select('id, nombre')
      .order('nombre', { ascending: true })

    if (error) {
      console.error(error)
      return
    }

    setSucursales(data || [])
  }

  const cargarHistorial = async () => {
    const { data, error } = await supabase
      .from('pedidos')
      .select(`
        id,
        created_at,
        observaciones,
        sucursal_id,
        usuario_id,
        pedido_detalle (
          id,
          codigo,
          articulo,
          cantidad
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error(error)
      setMensaje('❌ Error cargando historial')
      return
    }

    setHistorial(data || [])
    // usuario_id identifica al usuario real que confirmó el pedido.
    const idsAutores = [...new Set((data || []).map(p => p.usuario_id).filter(Boolean))]
    if (idsAutores.length) {
      const { data: autores, error: errorAutores } = await supabase
        .from('profiles')
        .select('id, usuario, role')
        .in('id', idsAutores)
      if (!errorAutores) {
        setAutoresPedidos(Object.fromEntries((autores || []).map(p => [p.id, p])))
      }
    }
  }

  const generarResumenProduccion = async () => {
  if (!fechaDesde || !fechaHasta) {
    setMensaje('❌ Elegí fecha desde y fecha hasta')
    return
  }

  if (fechaDesde > fechaHasta) {
    setMensaje('❌ La fecha desde no puede ser posterior a la fecha hasta')
    return
  }

  const articulos = [
    [14, 'CABEZA CDO. X UNI'],
    [81, 'CHORIZO BOMBON X KG'],
    [12, 'CHORIZO CERDO FR X KG'],
    [239, 'CHORIZO FR. AHUM. X KG'],
    [5, 'JAMON ENT. FR.X KG'],
    [21, 'PALETA ENT. CDO. X KG'],
    [241, 'PECHITO DOBLE X KG'],
    [6, 'PULPA JAMON CDO. X KG'],
    [66, 'SALCHICHA PARRILL. X KG'],
    [16, 'TOCINO X KG'],
    [3, 'MILANESAS CERDO X KG'],
  ]

  const { desde, hastaExclusivo } = rangoConsolidado(fechaDesde, fechaHasta)

  const { data, error } = await supabase
    .from('pedidos')
    .select(`
      id,
      pedido_detalle (
        codigo,
        cantidad
      )
    `)
    .gte('created_at', desde)
    .lt('created_at', hastaExclusivo)

  if (error) {
    console.error(error)
    setMensaje('❌ Error al obtener pedidos')
    return
  }

  const totales = {}

  articulos.forEach(([codigo]) => {
    totales[codigo] = 0
  })

  ;(data || []).forEach((pedido) => {
    ;(pedido.pedido_detalle || []).forEach((item) => {
      const codigo = Number(item.codigo)

      if (Object.prototype.hasOwnProperty.call(totales, codigo)) {
        totales[codigo] += Number(item.cantidad) || 0
      }
    })
  })

  const resumen = articulos.map(([codigo, articulo]) => ({
    codigo,
    articulo,
    cantidad: totales[codigo],
  }))

  setResumenProduccion(resumen)
  setMostrarResumenProduccion(true)
}
   const exportarConsolidado = async () => {
  if (!perfil || perfil.role !== 'admin') {
    setMensaje('❌ Solo un administrador puede exportar el consolidado')
    return
  }

  if (!fechaDesde || !fechaHasta) {
    setMensaje('❌ Elegí fecha desde y fecha hasta')
    return
  }

  if (fechaDesde > fechaHasta) {
    setMensaje('❌ La fecha desde no puede ser posterior a la fecha hasta')
    return
  }

  const { desde, hastaExclusivo } = rangoConsolidado(fechaDesde, fechaHasta)

  let query = supabase
    .from('pedidos')
    .select(`
      id,
      created_at,
      observaciones,
      sucursal_id,
      pedido_detalle (
        id,
        codigo,
        articulo,
        cantidad
      )
    `)
    .gte('created_at', desde)
    .lt('created_at', hastaExclusivo)
    .order('created_at', { ascending: false })

  if (sucursalFiltro) {
    query = query.eq('sucursal_id', Number(sucursalFiltro))
  }

  const { data, error } = await query

  if (error) {
    console.error(error)
    setMensaje('❌ Error al obtener pedidos consolidados')
    return
  }

  const { data: sucursalesData, error: sucError } = await supabase
    .from('sucursales')
    .select('id, nombre')
    .order('nombre', { ascending: true })

  if (sucError) {
    console.error(sucError)
    setMensaje('❌ Error al obtener sucursales')
    return
  }

  const mapaSucursales = {}
  sucursalesData.forEach((s) => {
    mapaSucursales[s.id] = s.nombre
  })

  const filasDetalle = (data || []).flatMap((pedido) =>
    (pedido.pedido_detalle || []).map((item) => ({
      sucursal_id: pedido.sucursal_id,
sucursal: mapaSucursales[pedido.sucursal_id] || '',
      codigo: item.codigo,
      articulo: item.articulo,
      cantidad: Number(item.cantidad) || 0,
    }))
  )

  if (filasDetalle.length === 0) {
    setMensaje('❌ No hay pedidos en ese rango de fechas')
    return
  }

  const sucursalesEnMatriz = sucursalFiltro
  ? sucursalesData.filter((s) => String(s.id) === String(sucursalFiltro))
  : sucursalesData

  const productosEnMatriz = [
    ...new Map(
      filasDetalle.map((f) => [
        `${f.codigo}__${f.articulo}`,
        { codigo: f.codigo, articulo: f.articulo },
      ])
    ).values(),
  ].sort((a, b) => Number(a.codigo) - Number(b.codigo))

  const matriz = productosEnMatriz.map((producto) => {
    const fila = {
      Codigo: producto.codigo,
      Producto: producto.articulo,
    }

    let total = 0

    sucursalesEnMatriz.forEach((sucursal) => {
  const suma = filasDetalle
    .filter(
      (f) =>
        f.codigo === producto.codigo &&
        f.articulo === producto.articulo &&
        String(f.sucursal_id) === String(sucursal.id)
    )
    .reduce((acc, curr) => acc + curr.cantidad, 0)

  fila[sucursal.nombre] = suma || 0
  total += suma
})

    fila.Total = total
    return fila
  })

  const encabezados = ['Codigo', 'Producto', ...sucursalesEnMatriz.map((s) => s.nombre), 'Total']

  const worksheet = XLSX.utils.json_to_sheet(matriz, {
    header: encabezados,
  })

 const workbook = XLSX.utils.book_new()

// Hoja 1 (ya la tenés)
XLSX.utils.book_append_sheet(workbook, worksheet, 'Consolidado')

// 🔥 NUEVA HOJA DETALLE
const filasDetalleExcel = (data || []).flatMap((pedido) =>
  (pedido.pedido_detalle || []).map((item) => ({
    Fecha: new Date(pedido.created_at).toLocaleDateString(),
    Sucursal: mapaSucursales[pedido.sucursal_id] || '',
    Codigo: item.codigo,
    Producto: item.articulo,
    Cantidad: Number(item.cantidad) || 0,
  }))
)

const worksheetDetalle = XLSX.utils.json_to_sheet(filasDetalleExcel)

XLSX.utils.book_append_sheet(workbook, worksheetDetalle, 'Detalle')

  XLSX.writeFile(
    workbook,
    `Consolidado_${fechaDesde}_a_${fechaHasta}.xlsx`
  )

  setMensaje('✅ Consolidado exportado correctamente')
}

  const login = async () => {
    setMensaje('Ingresando...')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error(error)
      setMensaje('❌ Usuario o clave incorrectos')
      return
    }

    const perfilCargado = await cargarPerfil()
    await cargarProductos()
    await cargarSucursales()
    if (perfilCargado?.role === 'admin') {
  await cargarUltimaSemanaHistorial()
}

    if (perfilCargado) {
      const nombreSucursal = await cargarNombreSucursal(perfilCargado.sucursal_id)

      if (nombreSucursal) {
        const perfilCompleto = {
          ...perfilCargado,
          sucursales: { nombre: nombreSucursal },
        }
        setPerfil(perfilCompleto)
      }

      await cargarHistorial()
      setMensaje('✅ Login correcto')
    }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setUsuario(null)
    setPerfil(null)
    setProductos([])
    setItems([])
    setHistorial([])
    setPedidoConfirmado(false)
    setUltimoPedidoGuardado(null)
    setSucursalPedidoAdmin('')
    setAutoresPedidos({})
    setEdicionesMediasAdmin({})
    setFechaConsultaMedias('')
    setEstimadosAdmin([])
    setMensajeMediasAdmin('')
    setProductoSeleccionado('')
    setCantidad('')
    setObservaciones('')
    setEditandoIndex(null)
    setMensaje('Sesión cerrada')
  }

  const limpiarPedidoActual = () => {
    setProductoSeleccionado('')
    setCantidad('')
    setObservaciones('')
    setItems([])
    setEditandoIndex(null)
    setPedidoConfirmado(false)
    setUltimoPedidoGuardado(null)
    setSucursalPedidoAdmin('')
    setMensaje('')
  }

  const esAdmin = perfil?.role === 'admin'
  const sucursalDestinoId = esAdmin ? sucursalPedidoAdmin : perfil?.sucursal_id
  const sucursalDestino = sucursales.find(s => String(s.id) === String(sucursalDestinoId))
  const nombreSucursalDestino = sucursalDestino?.nombre || (!esAdmin ? perfil?.sucursales?.nombre : '')
  const productosPermitidos = productos.filter(p => {
    if (![62, 592].includes(Number(p.codigo))) return true
    return ['salto', 'pergamino'].includes(nombreSucursalDestino?.trim().toLowerCase())
  })
  const cambiarSucursalPedidoAdmin = (valor) => {
    if (guardandoPedidoRef.current || pedidoConfirmado) return
    if (items.length || productoSeleccionado || cantidad !== '' || observaciones.trim()) {
      if (!window.confirm('Cambiar de sucursal descartará el pedido que estás cargando. ¿Continuar?')) return
    }
    limpiarPedidoActual()
    setSucursalPedidoAdmin(valor)
  }

  const onSeleccionProducto = (valor) => {
    setProductoSeleccionado(valor)

    setTimeout(() => {
      if (cantidadRef.current) {
        cantidadRef.current.focus()
        cantidadRef.current.select()
      }
    }, 100)
  }

  const agregarOActualizarItem = () => {
    if (pedidoConfirmado) {
      setMensaje('❌ El pedido ya fue confirmado. Iniciá uno nuevo.')
      return
    }

    if (guardandoPedidoRef.current) return
    if (!sucursalDestinoId || (esAdmin && !sucursalDestino)) {
      setMensaje('❌ Elegí la sucursal para este pedido')
      return
    }
    if (!productoSeleccionado || cantidad.trim() === '' || !Number.isFinite(Number(cantidad)) || Number(cantidad) < 0) {
  setMensaje('❌ Elegí producto y cantidad válida')
  return
}

    const producto = productosPermitidos.find((p) => String(p.id) === productoSeleccionado)

    if (!producto) {
      setMensaje('❌ Producto no encontrado')
      return
    }

    const paso = getPasoProducto()

    if (paso > 1 && Number(cantidad) % paso !== 0) {
      setMensaje(`❌ Este producto se carga de ${paso} en ${paso}`)
      return
    }

    if (editandoIndex !== null) {
      const nuevos = [...items]
      nuevos[editandoIndex] = {
        ...nuevos[editandoIndex],
        producto_id: producto.id,
        codigo: producto.codigo,
        articulo: producto.nombre,
        cantidad: Number(cantidad),
      }
      setItems(nuevos)
      setEditandoIndex(null)
      setMensaje('✅ Item actualizado')
    } else {
      const existe = items.find((i) => i.producto_id === producto.id)

      if (existe) {
        const nuevos = items.map((i) =>
          i.producto_id === producto.id
            ? { ...i, cantidad: Number(i.cantidad) + Number(cantidad) }
            : i
        )
        setItems(nuevos)
      } else {
        setItems([
          ...items,
          {
            producto_id: producto.id,
            codigo: producto.codigo,
            articulo: producto.nombre,
            cantidad: Number(cantidad),
          },
        ])
      }
      setMensaje('✅ Item agregado')
    }

    setProductoSeleccionado('')
    setCantidad('')

    setTimeout(() => {
      productoRef.current?.focus()
    }, 50)
  }

  const editarItem = (index) => {
    const item = items[index]
    setProductoSeleccionado(String(item.producto_id))
    setCantidad(String(item.cantidad))
    setEditandoIndex(index)
    setMensaje('Editando item...')

    setTimeout(() => {
      if (cantidadRef.current) {
        cantidadRef.current.focus()
        cantidadRef.current.select()
      }
    }, 100)
  }

  const eliminarItem = (index) => {
    if (pedidoConfirmado) {
      setMensaje('❌ El pedido ya fue confirmado. Iniciá uno nuevo.')
      return
    }

    const nuevos = items.filter((_, i) => i !== index)
    setItems(nuevos)

    if (editandoIndex === index) {
      setEditandoIndex(null)
      setProductoSeleccionado('')
      setCantidad('')
    }

    setMensaje('✅ Item eliminado')
  }

  const confirmarPedido = async () => {
    if (guardandoPedidoRef.current || pedidoConfirmado) return
    if (!perfil) {
      setMensaje('❌ No hay perfil cargado')
      return
    }
    if (!sucursalDestinoId || !nombreSucursalDestino || (esAdmin && !sucursalDestino)) {
      setMensaje('❌ Elegí la sucursal para este pedido')
      return
    }
    if (items.length === 0) {
      setMensaje('❌ No hay items para guardar')
      return
    }
    if (items.some(item => !productosPermitidos.some(p => String(p.id) === String(item.producto_id)))) {
      setMensaje('❌ Hay artículos no permitidos para esta sucursal')
      return
    }
    if (esAdmin && !window.confirm('¿Confirmar un pedido para ' + nombreSucursalDestino + '? Se sumará a los pedidos de esa sucursal.')) return

    guardandoPedidoRef.current = true
    setGuardandoPedido(true)
    setMensaje('Guardando pedido...')
    try {
      const { data: pedido, error } = await supabase.rpc('guardar_pedido_app', {
        p_sucursal_id: Number(sucursalDestinoId),
        p_observaciones: observaciones,
        p_items: items.map(item => ({
          producto_id: item.producto_id,
          cantidad: item.cantidad,
        })),
      })
      if (error) throw error
      if (!pedido?.id) throw new Error('El servidor no confirmó el pedido')

      setPedidoConfirmado(true)
      setRevisionPedidos(v => v + 1)
      setUltimoPedidoGuardado({
        id: pedido.id,
        created_at: pedido.created_at,
        sucursal: nombreSucursalDestino,
        usuario: perfil.usuario,
        observaciones,
        items: [...items],
      })
      setMensaje('✅ Pedido confirmado para ' + nombreSucursalDestino + '. ID: ' + pedido.id)
      await cargarHistorial()
    } catch (error) {
      setMensaje('❌ Error guardando pedido: ' + error.message)
    } finally {
      guardandoPedidoRef.current = false
      setGuardandoPedido(false)
    }
  }

  const exportarUltimoPedidoExcel = () => {
    if (!ultimoPedidoGuardado || !perfil) {
      setMensaje('❌ No hay pedido confirmado para exportar')
      return
    }

    const filas = ultimoPedidoGuardado.items.map((item) => ({
      pedido_id: ultimoPedidoGuardado.id,
      fecha: new Date(ultimoPedidoGuardado.created_at).toLocaleString(),
      sucursal: ultimoPedidoGuardado.sucursal,
      usuario: ultimoPedidoGuardado.usuario,
      codigo: item.codigo,
      articulo: item.articulo,
      cantidad: item.cantidad,
      observaciones: ultimoPedidoGuardado.observaciones || '',
    }))

    const worksheet = XLSX.utils.json_to_sheet(filas)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Pedidos')

    XLSX.writeFile(workbook, `Pedido_${ultimoPedidoGuardado.id}.xlsx`)
    setMensaje('✅ Excel del pedido exportado correctamente')
  }

  const enviarUltimoPedidoWhatsApp = () => {
    if (!ultimoPedidoGuardado || !perfil) {
      setMensaje('❌ No hay pedido confirmado para enviar')
      return
    }

    const texto = [
      `PEDIDO CONFIRMADO - ${ultimoPedidoGuardado.sucursal}`,
      `Pedido ID: ${ultimoPedidoGuardado.id}`,
      `Usuario: ${ultimoPedidoGuardado.usuario}`,
      '',
      'DETALLE:',
      ...ultimoPedidoGuardado.items.map(
        (item) => `${item.codigo} - ${item.articulo} - Cantidad: ${item.cantidad}`
      ),
      '',
      `Observaciones: ${ultimoPedidoGuardado.observaciones || '-'}`,
    ].join('\n')

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(texto)}`
    window.open(url, '_blank')
    setMensaje('✅ WhatsApp abierto con el pedido confirmado')
  }

  useEffect(() => {
    const iniciar = async () => {
      const perfilCargado = await cargarPerfil()

      if (perfilCargado) {
        const nombreSucursal = await cargarNombreSucursal(perfilCargado.sucursal_id)

        if (nombreSucursal) {
          const perfilCompleto = {
            ...perfilCargado,
            sucursales: { nombre: nombreSucursal },
          }
          setPerfil(perfilCompleto)
        }

        await cargarProductos()
        await cargarSucursales()
        await cargarHistorial()
      }
    }

    iniciar()
  }, [])
useEffect(() => {
  if (!perfil?.sucursal_id || perfil?.role === 'admin') return

  // Cargar inmediatamente al ingresar
  cargarEstimadoMedias(perfil)

  // Actualizar automáticamente cada minuto
  const intervalo = setInterval(() => {
    cargarEstimadoMedias(perfil)
  }, 60000)

  return () => clearInterval(intervalo)
}, [perfil?.sucursal_id, perfil?.role])


useEffect(() => {
  if (perfil?.role !== 'admin') return

  cargarEstimadosAdmin()

  const intervalo = setInterval(() => {
    cargarEstimadosAdmin()
  }, 60000)

  return () => clearInterval(intervalo)
}, [perfil?.role])

const fechaSeleccionadaMedias =
  fechaConsultaMedias || estimadosAdmin[0]?.fecha_entrega || ''
const cambiosMediasFecha = edicionesMediasAdmin[fechaSeleccionadaMedias] || {}
const cantidadCambiosMedias = Object.keys(cambiosMediasFecha).length
const estimadosFecha = estimadosAdmin.filter(e => e.fecha_entrega === fechaSeleccionadaMedias)
const totalMediasFecha = estimadosFecha.reduce((total, e) => total + Number(e.cantidad || 0), 0)
  const botonesRapidos = getBotonesRapidos()

  if (!usuario || !perfil) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <img
              src={logo}
              alt="Porquissimo"
              style={{ width: '100%', maxWidth: '280px', display: 'block', margin: '0 auto' }}
            />
          </div>

          <h1 style={styles.title}>Login de pedidos</h1>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Clave"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />

          <button onClick={login} style={styles.button}>
            Ingresar
          </button>

          <p style={styles.message}>{mensaje}</p>
        </div>
      </div>
    )
  }

  return (
  <div style={{ ...styles.page, maxWidth: esAdmin ? 760 : styles.page.maxWidth }}>
    <div style={{ ...styles.infoBox, position: 'relative', padding: '12px 15px' }}>

  <button
    onClick={logout}
    disabled={guardandoPedido || guardandoMediasAdmin}
    style={{
      ...styles.buttonSecondary,
      position: 'absolute',
      top: 10,
      right: 10,
      width: 'auto',
      padding: '6px 12px',
      fontSize: 12,
      margin: 0,
      whiteSpace: 'nowrap',
    }}
  >
    Cerrar sesión
  </button>

  <div style={{ textAlign: 'center' }}>
    <img
      src={logo}
      alt="Porquissimo"
      style={{
        width: '100%',
        maxWidth: '220px',
        display: 'block',
        margin: '0 auto',
      }}
    />

    <h1 style={{
      ...styles.title,
      fontSize: 24,
      margin: '8px 0 4px',
    }}>
      Toma de pedidos
    </h1>

    <div style={{
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '2px 15px',
      fontSize: 12,
      lineHeight: 1.3,
    }}>
      <span><strong>Usuario:</strong> {perfil.usuario}</span>
      <span>
        <strong>Sucursal:</strong>{' '}
        {perfil.role === 'admin' ? 'Todas' : perfil.sucursales?.nombre}
      </span>
    </div>

    <div style={{
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '2px 15px',
      fontSize: 12,
      lineHeight: 1.3,
    }}>
      <span><strong>Email:</strong> {usuario.email}</span>
      <span><strong>Rol:</strong> {perfil.role}</span>
    </div>
  </div>
</div>
{perfil?.role === 'admin' &&
  ultimaSemanaHistorial &&
  Math.floor(
    (Date.now() - new Date(`${ultimaSemanaHistorial}T00:00:00`).getTime())
    / 86400000
  ) > 14 && (
    <div style={{
      backgroundColor: '#ffebee',
      border: '2px solid #c62828',
      borderRadius: 8,
      padding: 12,
      marginBottom: 12,
      color: '#b71c1c',
      textAlign: 'center',
      fontSize: 14,
    }}>
      <strong>
        ⚠️ ATENCIÓN: ACTUALIZAR HISTORIAL DE MEDIAS
      </strong>

      <div style={{ marginTop: 6 }}>
        Hace más de 14 días que no se actualiza
        el historial de medias.
      </div>

      <div style={{ marginTop: 6 }}>
        Última semana registrada:{' '}
        {ultimaSemanaHistorial.split('-').reverse().join('/')}
      </div>

      <div style={{ marginTop: 6, fontWeight: 'bold' }}>
        Actualizar el archivo Excel del sugerido de medias.
      </div>
    </div>
)}
      {/* ESTIMADO DE MEDIAS - SUCURSALES */}
{perfil.role !== 'admin' && fechaEntregaMedias && (
  <div style={styles.card}>
    <h2>ESTIMADO DE MEDIAS</h2>

    <p>
      <strong>Fecha de recepción:</strong>{' '}
      {fechaEntregaMedias.split('-').reverse().join('/')}
    </p>

    {mostrarAlertaMedias && !estimadoMedias && (
      <div style={{
        backgroundColor: '#ffe0e0',
        color: '#b00020',
        padding: 14,
        borderRadius: 8,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 12
      }}>
        CARGAR ESTIMADO DE MEDIAS
      </div>
    )}

      {estimadoMedias && (
        <p>
          <strong>Estimado cargado:</strong> {estimadoMedias.cantidad} medias
        </p>
      )}
      {sugeridoMedias !== null && (
  <div style={{
    backgroundColor: '#e8f5e9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    textAlign: 'center'
  }}>
    <strong>SUGERIDO DE MEDIAS</strong>
    <div style={{
      fontSize: 28,
      fontWeight: 'bold',
      color: '#2e7d32',
      marginTop: 6
    }}>
      {sugeridoMedias} medias
    </div>
  </div>
)}

      {puedeCargarMedias ? (
        <>
        
        <input
    type="number"
    min="0"
    step="1"
    placeholder="Cantidad de medias"
    value={cantidadMedias}
    onChange={(e) => {
      cantidadMediasEditadaRef.current = true
      setCantidadMedias(e.target.value)
    }}
    style={styles.input}
  />

          <button
            onClick={guardarEstimadoMedias}
            style={styles.button}
          >
            {estimadoMedias ? 'MODIFICAR ESTIMADO' : 'GUARDAR ESTIMADO'}
          </button>

          {estimadoMedias && limiteEdicionMedias && (
            <p>
              Podés modificar hasta las{' '}
              {limiteEdicionMedias.toLocaleTimeString('es-AR', {
                hour: '2-digit',
                minute: '2-digit'
              })} hs.
            </p>
          )}
        </>
      ) : (
        <p>
        {estimadoMedias
          ? 'El plazo para modificar el estimado finalizó.'
          : 'El horario para cargar el estimado finalizó.'}
      </p>
    )}
  </div>
)}

{/* ESTIMADO DE MEDIAS - ADMINISTRADOR */}
{perfil.role === 'admin' && (
  
  <div style={styles.card}>
    <h2 style={{ ...styles.subtitle, textAlign: 'center', marginBottom: 12 }}>
  ESTIMADO DE MEDIAS
</h2>
    <div style={{
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 10,
  flexWrap: 'wrap',
  marginBottom: 12,
}}>
  <strong style={{ whiteSpace: 'nowrap' }}>
    Fecha de recepción:
  </strong>

  <select
    value={fechaConsultaMedias}
    onChange={(e) => {
      setFechaConsultaMedias(e.target.value)
      setMensajeMediasAdmin('')
    }}
    disabled={guardandoMediasAdmin}
    style={{
  ...styles.input,
  width: 'auto',
  flex: '1 1 140px',
  minWidth: 0,
  margin: 0,
}}
  >
    <option value="">Última{estimadosAdmin[0]?.fecha_entrega ? ' (' + estimadosAdmin[0].fecha_entrega.split('-').reverse().slice(0, 2).join('/') + ')' : ''}</option>
    {[...new Set(estimadosAdmin.map((e) => e.fecha_entrega))]
      .sort()
      .reverse()
      .map((fecha) => (
        <option key={fecha} value={fecha}>
          {fecha.split('-').reverse().join('/')}
        </option>
      ))}
  </select>

  <button
  onClick={cargarEstimadosAdmin}
  disabled={guardandoMediasAdmin}
  style={{
    ...styles.buttonSecondary,
    width: 'auto',
    flexShrink: 0,
    padding: '7px 10px',
    fontSize: 12,
    margin: 0,
    whiteSpace: 'nowrap',
  }}
>
  Actualizar
</button>
</div>
{(() => {
  const fecha = fechaConsultaMedias ||
    estimadosAdmin.map(e => e.fecha_entrega).sort().reverse()[0]

  if (!fecha) return null

  const pendientes = sucursales.filter(s =>
    !estimadosAdmin.some(e =>
      Number(e.sucursal_id) === Number(s.id) &&
      e.fecha_entrega === fecha
    )
  )

  return (
    <div style={{
      fontSize: 12,
      lineHeight: 1.4,
      margin: '4px 0 8px',
      color: pendientes.length ? '#c62828' : '#2e7d32'
    }}>
      <strong>
        {pendientes.length
          ? `Pendientes (${pendientes.length}/${sucursales.length}): `
          : `✓ Carga completa (${sucursales.length}/${sucursales.length})`}
      </strong>
      {pendientes.map(s => s.nombre).join(' · ')}
    </div>
  )
})()}

<div style={{
  display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
  flexWrap: 'wrap', gap: 8, padding: '6px 0 10px',
}}>
  <div style={{ fontSize: 15 }}>
    <strong>Total de medias: </strong>
    <strong style={{ fontSize: 23, color: '#111827' }}>{totalMediasFecha}</strong>
  </div>
  <span style={{ fontSize: 12, color: '#475569' }}>
    Registros: {estimadosFecha.length}/{sucursales.length}
  </span>
</div>

<div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 6,
  alignItems: 'start',
}}>
  {[sucursales.slice(0, Math.ceil(sucursales.length / 2)),
    sucursales.slice(Math.ceil(sucursales.length / 2))].map((grupo, index) => (
    <div key={index} style={{ minWidth: 0, border: '1px solid #d9d9d9', borderRadius: 8, overflow: 'hidden' }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: '#f1f5f9', padding: '6px 5px', fontSize: 12, fontWeight: 'bold',
        gap: 4,
      }}>
        <span>Sucursal</span><span>Medias</span>
      </div>
      {grupo.map(sucursal => {
        const estimado = estimadosFecha.find(e => String(e.sucursal_id) === String(sucursal.id))
        const cambio = cambiosMediasFecha[sucursal.id]
        return (
          <div key={sucursal.id} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            gap: 4, padding: '4px 5px', borderTop: '1px solid #e2e8f0',
            backgroundColor: cambio ? '#fff7db' : 'white',
          }}>
            <span style={{
              minWidth: 0, fontSize: 14, fontWeight: 500, lineHeight: 1.15,
              overflowWrap: 'anywhere', color: estimado ? '#111827' : '#b91c1c',
            }}>{sucursal.nombre}</span>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              aria-label={'Medias de ' + sucursal.nombre}
              value={cambio?.valor ?? String(estimado?.cantidad ?? '')}
              onChange={e => {
                if (/^\d*$/.test(e.target.value)) cambiarCantidadMediasAdmin(sucursal, estimado, e.target.value)
              }}
              onFocus={e => e.target.select()}
              placeholder="—"
              disabled={!fechaSeleccionadaMedias || guardandoMediasAdmin}
              style={{
                ...styles.input, flex: '0 0 48px', width: 48, minWidth: 0,
                padding: '5px 2px', margin: 0, fontSize: 18,
                fontWeight: 'bold', textAlign: 'center',
                backgroundColor: cambio ? '#fff7db' : '#f8fafc',
                borderColor: cambio ? '#d97706' : '#cbd5e1',
              }}
            />
          </div>
        )
      })}
    </div>
  ))}
</div>
<div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
  <button
    onClick={guardarEdicionesMediasAdmin}
    disabled={!cantidadCambiosMedias || guardandoMediasAdmin}
    style={{
      ...styles.button, flex: '1 1 155px', width: 'auto', margin: 0,
      padding: '10px', fontSize: 14, opacity: !cantidadCambiosMedias || guardandoMediasAdmin ? 0.5 : 1,
    }}
  >
    {guardandoMediasAdmin ? 'Guardando…' : 'Guardar cambios' + (cantidadCambiosMedias ? ' (' + cantidadCambiosMedias + ')' : '')}
  </button>
  {cantidadCambiosMedias > 0 && (
    <button
      onClick={() => {
        if (!window.confirm('¿Descartar los cambios sin guardar de esta fecha?')) return
        setEdicionesMediasAdmin(anterior => {
          const nuevos = { ...anterior }
          delete nuevos[fechaSeleccionadaMedias]
          return nuevos
        })
        setMensajeMediasAdmin('')
        cargarEstimadosAdmin()
      }}
      disabled={guardandoMediasAdmin}
      style={{ ...styles.buttonSecondary, width: 'auto', margin: 0, padding: '9px', fontSize: 13 }}
    >Descartar</button>
  )}
</div>
{mensajeMediasAdmin && <p role="status" style={{ margin: '8px 0 0', fontSize: 13, fontWeight: 600 }}>{mensajeMediasAdmin}</p>}
  </div>
)}
      {perfil.role === 'admin' && (
        <div style={styles.card}>
          <h2 style={{ ...styles.subtitle, textAlign: 'center' }}>
  Exportar consolidado
</h2>

<div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 10,
  marginBottom: 10,
}}>
  <div>
    <label style={{ fontSize: 12 }}>Desde (12:01 hs)</label>
    <input
      type="date"
      value={fechaDesde}
      onChange={(e) => setFechaDesde(e.target.value)}
      style={{
        ...styles.input,
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        margin: 0,
      }}
    />
  </div>

  <div>
    <label style={{ fontSize: 12 }}>Hasta (fin del día)</label>
    <input
      type="date"
      value={fechaHasta}
      onChange={(e) => setFechaHasta(e.target.value)}
      style={{
        ...styles.input,
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        margin: 0,
      }}
    />
  </div>
</div>

{Array.isArray(sucursalesConPedidos) && (() => {
  const pendientes = sucursales.filter(s =>
    !sucursalesConPedidos.includes(Number(s.id))
  )

  return (
    <div style={{
      fontSize: 12,
      lineHeight: 1.4,
      margin: '4px 0 8px',
      textAlign: 'center',
      color: pendientes.length ? '#c62828' : '#2e7d32'
    }}>
      <strong>
        {pendientes.length
          ? `Pendientes (${pendientes.length}/${sucursales.length}): `
          : `✓ Carga completa (${sucursales.length}/${sucursales.length})`}
      </strong>
      {pendientes.map(s => s.nombre).join(' · ')}
    </div>
  )
})()}
<select
  value={sucursalFiltro}
  onChange={(e) => setSucursalFiltro(e.target.value)}
  style={{ ...styles.input, width: '100%', boxSizing: 'border-box' }}
>
  <option value="">Todas las sucursales</option>
  {sucursales.map((s) => (
    <option key={s.id} value={s.id}>
      {s.nombre}
    </option>
  ))}
</select>

<div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 10,
}}>
  <button
    onClick={exportarConsolidado}
    style={{ ...styles.button, width: '100%', margin: 0 }}
  >
    Exportar consolidado Excel
  </button>

  <button
    onClick={generarResumenProduccion}
    style={{ ...styles.button, width: '100%', margin: 0 }}
  >
    Resumen de producción
  </button>
</div>
                </div>
      )}

      {perfil?.role === 'admin' && mostrarResumenProduccion && (
        <div id="resumen-para-imprimir" style={styles.card}>
          <h2 style={styles.subtitle}>Resumen de producción</h2>
          <div style={{
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: 10,
  marginBottom: 15,
}}>
  <button
  style={styles.button}
  onClick={() => {
    const contenido = document.getElementById('resumen-para-imprimir')

    if (!contenido) return

    const ventana = window.open('', '_blank')

    if (!ventana) {
      alert('Permití las ventanas emergentes para imprimir')
      return
    }

    const copia = contenido.cloneNode(true)
    copia.querySelectorAll('button').forEach((boton) => boton.remove())

    ventana.document.write(`
      <html>
        <head>
          <title>Resumen de producción - Porquissimo</title>
          <style>
            @page { size: A4; margin: 15mm; }
            body { font-family: Arial, sans-serif; color: #222; }
            h2 { text-align: center; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 10px; border-bottom: 1px solid #ccc; }
            th { background: #eee; }
          </style>
        </head>
        <body>${copia.innerHTML}</body>
      </html>
    `)

    ventana.document.close()
    ventana.onload = () => {
      ventana.focus()
      ventana.print()
    }
  }}
>
  Imprimir
</button>

  <button
    style={styles.button}
    onClick={() => {
      const texto = [
        'RESUMEN DE PRODUCCIÓN',
        `Período: ${fechaDesde} 12:01 hs al ${fechaHasta} (fin del día)`,
        '',
        ...resumenProduccion.map(
          (item) => `${item.codigo} - ${item.articulo}: ${item.cantidad}`
        ),
      ].join('\n')

      const esCelular = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

const enlace = esCelular
  ? `https://api.whatsapp.com/send?text=${encodeURIComponent(texto)}`
  : `https://web.whatsapp.com/send?text=${encodeURIComponent(texto)}`

window.open(enlace, '_blank')
    }}
  >
    Enviar por WhatsApp
  </button>
</div>

          <p>
            Período: {fechaDesde} 12:01 hs al {fechaHasta} (fin del día)
          </p>

          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: 8 }}>Código</th>
                <th style={{ textAlign: 'center', padding: 8 }}>Artículo</th>
                <th style={{ textAlign: 'right', padding: 8 }}>Cantidad</th>
              </tr>
            </thead>

            <tbody>
              {resumenProduccion.map((item) => (
                <tr key={item.codigo}>
                  <td style={{ padding: 8, borderBottom: '1px solid #ddd' }}>
                    {item.codigo}
                  </td>
                  <td style={{
  padding: 8,
  borderBottom: '1px solid #ddd',
  textAlign: 'left'
}}>
  {item.articulo}
</td>
                  <td style={{
                    padding: 8,
                    borderBottom: '1px solid #ddd',
                    textAlign: 'right'
                  }}>
                    {item.cantidad}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={styles.card}>
        <h2 style={styles.subtitle}>Nuevo pedido</h2>
        {esAdmin && (
          <div style={{ marginBottom: 12, padding: 10, background: '#f1f5f9', borderRadius: 8 }}>
            <label htmlFor="sucursal-pedido-admin" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6 }}>
              Sucursal del pedido
            </label>
            <select
              id="sucursal-pedido-admin"
              value={sucursalPedidoAdmin}
              onChange={e => cambiarSucursalPedidoAdmin(e.target.value)}
              disabled={pedidoConfirmado || guardandoPedido}
              style={{ ...styles.input, marginBottom: 4 }}
            >
              <option value="">Seleccionar sucursal</option>
              {sucursales.map(s => <option key={s.id} value={String(s.id)}>{s.nombre}</option>)}
            </select>
            <div style={{ fontSize: 12, color: '#475569' }}>
              {nombreSucursalDestino ? 'Pedido para ' + nombreSucursalDestino + ' · Cargado por administrador' : 'Elegí la sucursal que no pudo cargar su pedido.'}
            </div>
          </div>
        )}

        <select
          ref={productoRef}
          value={productoSeleccionado}
          onChange={(e) => onSeleccionProducto(e.target.value)}
          style={styles.input}
          disabled={pedidoConfirmado || guardandoPedido || (esAdmin && !sucursalDestino)}
        >
          <option value="">Seleccionar producto</option>
          {productosPermitidos
  .map((p) => (
    <option key={p.id} value={p.id}>
      {p.codigo} - {p.nombre}
    </option>
  ))}
        </select>

        <input
          ref={cantidadRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="Cantidad"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          style={styles.input}
          disabled={pedidoConfirmado || guardandoPedido || (esAdmin && !sucursalDestino)}
        />

        {botonesRapidos.length > 0 && (
          <div style={styles.quickButtonsWrap}>
            {botonesRapidos.map((valor) => (
              <button
                key={valor}
                type="button"
                onClick={() => setCantidad(String(valor))}
                style={styles.buttonSmall}
                disabled={pedidoConfirmado || guardandoPedido || (esAdmin && !sucursalDestino)}
              >
                {valor}
              </button>
            ))}
          </div>
        )}

        <button
          onClick={agregarOActualizarItem}
          style={styles.buttonSecondary}
          disabled={pedidoConfirmado || guardandoPedido || (esAdmin && !sucursalDestino)}
        >
          {editandoIndex !== null ? 'Actualizar item' : 'Agregar item'}
        </button>

        <textarea
          placeholder="Observaciones"
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          style={styles.textarea}
          disabled={pedidoConfirmado || guardandoPedido || (esAdmin && !sucursalDestino)}
        />

        <h3>Detalle del pedido actual</h3>

        {items.length === 0 ? (
          <p>No hay items cargados</p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={{
  ...styles.table,
  minWidth: 0,
  width: '100%',
  tableLayout: 'fixed'
}}>
              <thead>
                <tr>
                  <th style={styles.thtd}>Código</th>
                  <th style={styles.thtd}>Artículo</th>
                  <th style={styles.thtd}>Cantidad</th>
                  <th style={styles.thtd}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index}>
                    <td style={styles.thtd}>{item.codigo}</td>
                    <td style={styles.thtd}>{item.articulo}</td>
                    <td style={styles.thtd}>{item.cantidad}</td>
                    <td style={styles.thtd}>
                      <button
                        onClick={() => editarItem(index)}
                        style={styles.buttonSmall}
                        disabled={pedidoConfirmado || guardandoPedido || (esAdmin && !sucursalDestino)}
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => eliminarItem(index)}
                        style={styles.buttonDanger}
                        disabled={pedidoConfirmado || guardandoPedido || (esAdmin && !sucursalDestino)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!pedidoConfirmado ? (
          <button onClick={confirmarPedido} style={styles.button} disabled={guardandoPedido || (esAdmin && !sucursalDestino)}>
            {guardandoPedido ? 'Guardando…' : esAdmin && nombreSucursalDestino ? 'Confirmar pedido de ' + nombreSucursalDestino : 'Confirmar pedido'}
          </button>
        ) : (
          <>
            <button onClick={exportarUltimoPedidoExcel} style={styles.buttonSecondary}>
              Exportar Excel del pedido
            </button>

            <button onClick={enviarUltimoPedidoWhatsApp} style={styles.buttonSecondary}>
              Enviar pedido por WhatsApp
            </button>

            <button onClick={limpiarPedidoActual} style={styles.button}>
              Nuevo pedido
            </button>
          </>
        )}

        

        <p style={styles.message}>{mensaje}</p>
      </div>

      <div style={styles.card}>
        <h2 style={styles.subtitle}>Historial de pedidos</h2>

        {historial.length === 0 ? (
          <p>No hay pedidos guardados</p>
        ) : (
          historial.map((pedido) => (
            <div
              key={pedido.id}
              style={{
                border: '1px solid #d9d9d9',
                padding: 12,
                marginBottom: 16,
                borderRadius: 10,
              }}
            >
              <p><strong>Sucursal:</strong> {sucursales.find(s => String(s.id) === String(pedido.sucursal_id))?.nombre || 'Sin identificar'}</p>
              {autoresPedidos[pedido.usuario_id]?.role === 'admin' && (
                <p style={{ margin: '4px 0', fontSize: 13, color: '#475569' }}>
                  Cargado por administrador: {autoresPedidos[pedido.usuario_id].usuario}
                </p>
              )}
              <p><strong>Fecha:</strong> {new Date(pedido.created_at).toLocaleString()}</p>
              <p><strong>Observaciones:</strong> {pedido.observaciones || '-'}</p>

              <div style={styles.tableWrap}>
                <table style={{
  ...styles.table,
  width: '100%',
  minWidth: 0,
  tableLayout: 'fixed'
}}>
                  <thead>
                    <tr>
                      <th style={styles.thtd}>Código</th>
                      <th style={styles.thtd}>Artículo</th>
                      <th style={styles.thtd}>Cantidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedido.pedido_detalle?.map((item) => (
                      <tr key={item.id}>
                        <td style={styles.thtd}>{item.codigo}</td>
                        <td style={styles.thtd}>{item.articulo}</td>
                        <td style={styles.thtd}>{item.cantidad}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default App