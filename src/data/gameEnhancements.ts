export interface MissionGuide {
  situation: string;
  objective: string;
  why: string;
  tip: string;
  dish: number;
}

export const LEVEL_COPY = [
  { theme: 'Primer turno', description: 'Descubre qué hace cada área y cómo se conectan.', dish: 3, rhythm: 'tranquilo' },
  { theme: 'Hora pico', description: 'Coordina comandas, cocina y caja mientras sube la presión.', dish: 1, rhythm: 'activo' },
  { theme: 'Pedido especial', description: 'Protege al cliente cuando cambian ingredientes o tiempos.', dish: 2, rhythm: 'atento' },
  { theme: 'Servicio en alerta', description: 'Resuelve riesgos sin sacrificar seguridad ni claridad.', dish: 4, rhythm: 'intenso' },
  { theme: 'Equipo de oro', description: 'Encadena decisiones de las cinco áreas en un turno completo.', dish: 0, rhythm: 'final' },
] as const;

export const MISSION_GUIDE: Record<string, MissionGuide> = {
  M01: { situation: 'Tres avisos acaban de llegar al mismo tiempo.', objective: 'Envía cada incidencia al área que puede resolverla.', why: 'Un mensaje enviado al lugar correcto ahorra tiempo y evita confusiones.', tip: 'Piensa quién tiene la capacidad real de actuar.', dish: 3 },
  M02: { situation: 'Faltan pocos minutos para abrir el salón.', objective: 'Organiza la reunión previa para que todos empiecen con la misma información.', why: 'Confirmar lo entendido evita errores durante el servicio.', tip: 'Primero informa, después confirma y recién entonces abre.', dish: 5 },
  M03: { situation: 'La primera mesa está por recibir clientes.', objective: 'Detecta los riesgos antes de habilitar el espacio.', why: 'La seguridad siempre tiene prioridad sobre la velocidad.', tip: 'Selecciona riesgos reales, no objetos que ya están en orden.', dish: 0 },
  M04: { situation: 'Se agotó el locoto para un pique macho ya pedido.', objective: 'Coordina cocina, servicio y caja sin cambiar el consumo a escondidas.', why: 'El cliente debe conocer y aceptar cualquier alternativa.', tip: 'Avisar, confirmar y actualizar: en ese orden.', dish: 1 },
  M05: { situation: 'Tres pedidos están listos al mismo tiempo y cada uno va a una mesa diferente.', objective: 'Revisa el plato y entrégalo a la mesa correcta.', why: 'Comprobar el número de mesa evita devoluciones y desperdicio.', tip: 'Lee el número de mesa antes de entregar el plato.', dish: 0 },
  M06: { situation: 'Una mesa quiere dividir la cuenta al terminar.', objective: 'Ordena el cierre para cobrar exactamente lo consumido.', why: 'Servicio y caja deben compartir la misma versión de la cuenta.', tip: 'Primero pregunta cómo dividir; luego confirma consumos.', dish: 3 },
  M07: { situation: 'Un cliente pregunta si la sopa de maní es segura para su alergia.', objective: 'Comunica la alerta y ofrece solo alternativas verificadas.', why: 'Nunca se promete seguridad alimentaria sin confirmación de cocina.', tip: 'Si no se puede garantizar, se informa con claridad.', dish: 2 },
  M08: { situation: 'El chicharrón se agotó y el menú debe cambiar para todos.', objective: 'Alinea cocina, servicio y caja con la nueva disponibilidad.', why: 'Un solo cambio mal comunicado genera pedidos y cobros incorrectos.', tip: 'Cada área necesita una acción distinta.', dish: 4 },
  M09: { situation: 'El silpancho de una mesa tardará más de lo previsto.', objective: 'Confirma el tiempo y mantén informado al cliente.', why: 'Una demora explicada se gestiona mejor que una promesa inventada.', tip: 'Consulta antes de dar un tiempo.', dish: 0 },
  M10: { situation: 'Un derrame bloquea el paso entre el salón y la cocina durante la hora pico.', objective: 'Construye una respuesta segura sin detener todo el servicio.', why: 'Señalizar, desviar y confirmar la reapertura evita caídas y confusión.', tip: 'Primero cierra el paso; reábrelo solo cuando el piso esté seco.', dish: 5 },
  M11: { situation: 'La freidora se recalienta mientras cocina prepara varios pedidos.', objective: 'Detén el riesgo, informa la demora y deja un responsable de seguimiento.', why: 'Forzar una freidora recalentada puede provocar una quemadura o un incendio.', tip: 'Apaga, aísla y reporta antes de reorganizar los pedidos.', dish: 2 },
  M12: { situation: 'Caja y servicio recibieron versiones distintas de una promoción.', objective: 'Verifica la condición vigente y comparte una sola respuesta.', why: 'Los cobros deben basarse en información confirmada.', tip: 'Administración valida; caja y servicio confirman.', dish: 3 },
  M13: { situation: 'Llega una reserva grande para almorzar platos cochabambinos.', objective: 'Confirma capacidad antes de aceptar el compromiso.', why: 'Mesas, cocina y servicio deben poder responder juntos.', tip: 'Disponibilidad primero; confirmación al cliente al final.', dish: 4 },
  M14: { situation: 'Una mesa recibió un plato diferente al solicitado.', objective: 'Escucha, corrige y ajusta la cuenta de forma coordinada.', why: 'Resolver bien un reclamo protege la confianza del cliente.', tip: 'No busques culpables: confirma hechos y solución.', dish: 1 },
  M15: { situation: 'Un faltante, un derrame y una mesa que pidió postre ocurren durante el mismo turno.', objective: 'Conecta las cinco áreas y acompaña el servicio hasta la cuenta.', why: 'El mejor servicio aparece cuando cada área recibe, actúa y confirma su parte.', tip: 'Problema, responsable, acción y confirmación: no saltes ningún relevo.', dish: 0 },
};

export const timerForLevel = (level: number) => level === 1 ? 0 : 30;
