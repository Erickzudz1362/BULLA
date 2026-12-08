import { AlertTriangle, ArrowLeft, CakeSlice, CheckCircle2, Clock3, Play, ReceiptText, RotateCcw, ShieldAlert, UsersRound, UtensilsCrossed, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DishArt, SceneArt } from './GameArt';
import { useLevelMusic } from '../hooks/useLevelMusic';

type SoundName = 'click' | 'correcto' | 'error' | 'mensaje' | 'nivel' | 'alerta';
type TableStatus = 'vacia' | 'esperando' | 'comanda' | 'preparando' | 'listo' | 'comiendo' | 'postre' | 'postre_comiendo' | 'cuenta' | 'sucia';
type Area = 'servicio' | 'cocina' | 'caja' | 'limpieza';
interface TableState { id: number; status: TableStatus; wait: number; dish: number; guests: number; delayed: boolean }
interface RushEvent { id: number; title: string; detail: string; area: string; choices: [string, string]; correct: number; age: number; limit: number; penalized: boolean }

const STATUS: Record<TableStatus, { label: string; correct: string | null; wrong: string | null; next: TableStatus; hint: string; area: Area; phase: number }> = {
  vacia: { label: 'Mesa libre', correct: 'Sentar al siguiente grupo', wrong: 'Ignorar a quienes esperan', next: 'esperando', hint: 'La mesa está limpia. Si hay clientes esperando, puedes recibirlos.', area: 'servicio', phase: 0 },
  esperando: { label: 'Listos para pedir', correct: 'Tomar y repetir el pedido', wrong: 'Enviar un plato al azar', next: 'comanda', hint: 'Escucha el pedido y repítelo para confirmar.', area: 'servicio', phase: 1 },
  comanda: { label: 'Pedido confirmado', correct: 'Enviar la comanda a cocina', wrong: 'Prometer que saldrá enseguida', next: 'preparando', hint: 'Cocina necesita una comanda completa antes de comenzar.', area: 'cocina', phase: 2 },
  preparando: { label: 'Cocina está preparando', correct: null, wrong: null, next: 'listo', hint: 'No hagas clic: cocina necesita unos segundos para terminar el plato.', area: 'cocina', phase: 2 },
  listo: { label: 'Plato listo', correct: 'Verificar mesa y entregar', wrong: 'Llevarlo a otra mesa', next: 'comiendo', hint: 'Comprueba el número de mesa antes de servir.', area: 'servicio', phase: 3 },
  comiendo: { label: 'Clientes comiendo', correct: null, wrong: null, next: 'postre', hint: 'Déjalos comer. En unos segundos decidirán si desean algo más.', area: 'servicio', phase: 3 },
  postre: { label: 'Terminaron el plato', correct: 'Ofrecer postre', wrong: 'Llevar la cuenta sin preguntar', next: 'postre_comiendo', hint: 'Antes de la cuenta, pregunta si desean un postre o api con buñuelo.', area: 'servicio', phase: 4 },
  postre_comiendo: { label: 'Disfrutan el postre', correct: null, wrong: null, next: 'cuenta', hint: 'El postre ya fue servido. Espera unos segundos antes de cobrar.', area: 'servicio', phase: 4 },
  cuenta: { label: 'Piden la cuenta', correct: 'Revisar consumos y cobrar', wrong: 'Cobrar sin leer la cuenta', next: 'sucia', hint: 'Confirma plato, postre y forma de pago antes de cerrar.', area: 'caja', phase: 5 },
  sucia: { label: 'Mesa por limpiar', correct: 'Limpiar y habilitar la mesa', wrong: 'Sentar clientes de inmediato', next: 'vacia', hint: 'La mesa debe quedar limpia antes de recibir al siguiente grupo.', area: 'limpieza', phase: 6 },
};

const AREA_LABEL: Record<Area, string> = { servicio: 'Servicio', cocina: 'Cocina', caja: 'Caja', limpieza: 'Limpieza' };
const PHASES = ['Llegada', 'Pedido', 'Cocina', 'Comida', 'Postre', 'Cuenta', 'Limpieza'];
const EVENT_TEMPLATES = [
  { title: 'Derrame en el pasillo', detail: 'La ruta entre cocina y salón está resbalosa.', area: 'Limpieza', choices: ['Limpiar sin cerrar el paso', 'Señalizar, desviar y limpiar'], correct: 1, limit: 18 },
  { title: 'Un plato está demorado', detail: 'La mesa necesita una explicación real, no una promesa.', area: 'Cocina → Servicio', choices: ['Consultar e informar el tiempo', 'Inventar cinco minutos'], correct: 0, limit: 20 },
  { title: 'La mesa quiere dividir la cuenta', detail: 'Cada persona pagará únicamente su consumo.', area: 'Servicio → Caja', choices: ['Confirmar cada consumo', 'Dividir el total por igual'], correct: 0, limit: 22 },
] as const;

const INITIAL_TABLES: TableState[] = [
  { id: 1, status: 'esperando', wait: 0, dish: 0, guests: 2, delayed: false },
  { id: 2, status: 'preparando', wait: 1, dish: 1, guests: 3, delayed: false },
  { id: 3, status: 'comiendo', wait: 1, dish: 3, guests: 2, delayed: false },
  { id: 4, status: 'vacia', wait: 0, dish: 2, guests: 0, delayed: false },
];

const makeEvent = (index: number, id: number): RushEvent => {
  const item = EVENT_TEMPLATES[index % EVENT_TEMPLATES.length]!;
  return { ...item, choices: [...item.choices], id, age: 0, penalized: false };
};
const isAutomatic = (status: TableStatus) => status === 'preparando' || status === 'comiendo' || status === 'postre_comiendo';
const isDelaySensitive = (status: TableStatus) => ['esperando', 'comanda', 'listo', 'postre', 'cuenta', 'sucia'].includes(status);

export function RushMode({ muted, volume, playSound, onExit }: { muted: boolean; volume: number; playSound: (name: SoundName) => void; onExit: () => void }) {
  const [started, setStarted] = useState(false), [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(150), [tables, setTables] = useState<TableState[]>(INITIAL_TABLES);
  const [events, setEvents] = useState<RushEvent[]>([makeEvent(0, 1)]);
  const [selectedTable, setSelectedTable] = useState(1), [score, setScore] = useState(0);
  const [satisfaction, setSatisfaction] = useState(100), [coordination, setCoordination] = useState(75);
  const [resolved, setResolved] = useState(0), [served, setServed] = useState(0), [closedChecks, setClosedChecks] = useState(0), [errors, setErrors] = useState(0);
  const [waitingGuests, setWaitingGuests] = useState(5), [seatCursor, setSeatCursor] = useState(0);
  const [feedback, setFeedback] = useState('Empieza por la Mesa 1: sus clientes están listos para pedir.');
  const [eventCursor, setEventCursor] = useState(1);
  useLevelMusic(3, started && !finished && !muted, volume, 'servicio');

  const activeTable = tables.find(table => table.id === selectedTable) ?? tables[0]!;
  const activeConfig = STATUS[activeTable.status];
  const urgentCount = useMemo(() => events.filter(event => event.age >= event.limit * .65).length + tables.filter(table => table.wait >= 12 && isDelaySensitive(table.status)).length, [events, tables]);
  const spillActive = events.some(event => event.title.includes('Derrame'));
  const won = served >= 3 && closedChecks >= 1 && satisfaction >= 70 && errors <= 4;

  useEffect(() => {
    if (!started || finished) return;
    const timer = window.setInterval(() => {
      setTimeLeft(current => { if (current <= 1) { setFinished(true); playSound('nivel'); return 0; } return current - 1; });
      setTables(current => {
        let automaticMessage = '';
        const nextTables = current.map(table => {
          const wait = table.wait + 1;
          if (table.status === 'preparando' && wait >= 5) { automaticMessage = `Mesa ${table.id}: cocina terminó el plato. Ya puedes entregarlo.`; return { ...table, status: 'listo' as const, wait: 0, delayed: false }; }
          if (table.status === 'comiendo' && wait >= 7) { automaticMessage = `Mesa ${table.id}: terminaron el plato. Pregunta si desean postre.`; return { ...table, status: 'postre' as const, wait: 0, delayed: false }; }
          if (table.status === 'postre_comiendo' && wait >= 5) { automaticMessage = `Mesa ${table.id}: terminaron el postre y están pidiendo la cuenta.`; return { ...table, status: 'cuenta' as const, wait: 0, delayed: false }; }
          if (!table.delayed && isDelaySensitive(table.status) && wait >= 14) return { ...table, wait, delayed: true };
          return table.status === 'vacia' ? table : { ...table, wait };
        });
        if (automaticMessage) setFeedback(automaticMessage);
        return nextTables;
      });
      setEvents(current => current.map(event => {
        const age = event.age + 1;
        if (!event.penalized && age >= event.limit) return { ...event, age, penalized: true };
        return { ...event, age };
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [finished, playSound, started]);

  useEffect(() => {
    if (!started || finished) return;
    const arrivals = window.setInterval(() => {
      const arriving = 2 + (seatCursor % 2);
      setWaitingGuests(current => Math.min(9, current + arriving)); setSeatCursor(value => value + 1);
      setFeedback(`${arriving} clientes nuevos esperan una mesa libre.`); playSound('mensaje');
    }, 24000);
    return () => window.clearInterval(arrivals);
  }, [finished, playSound, seatCursor, started]);

  useEffect(() => {
    if (!started || finished) return;
    const incidents = window.setInterval(() => {
      setEvents(current => current.length ? current : [...current, makeEvent(eventCursor, Date.now())]); setEventCursor(value => value + 1);
    }, 22000);
    return () => window.clearInterval(incidents);
  }, [eventCursor, finished, started]);

  const actOnTable = (choice: string) => {
    if (!activeConfig.correct || isAutomatic(activeTable.status)) return;
    if (activeTable.status === 'vacia' && waitingGuests === 0) { setFeedback('No hay clientes esperando. Atiende las mesas ocupadas.'); return; }
    if (choice !== activeConfig.correct) {
      setSatisfaction(value => Math.max(0, value - 8)); setCoordination(value => Math.max(0, value - 4)); setErrors(value => value + 1);
      setFeedback(`Mesa ${activeTable.id}: esa acción no ayuda ahora. Lee en qué momento del servicio están.`); playSound('error'); return;
    }
    const seatedGuests = Math.min(waitingGuests, 2 + (seatCursor % 3));
    setTables(current => current.map(table => {
      if (table.id !== activeTable.id) return table;
      if (table.status === 'vacia') return { ...table, status: 'esperando', wait: 0, dish: seatCursor % 6, guests: seatedGuests, delayed: false };
      if (table.status === 'postre') return { ...table, status: 'postre_comiendo', wait: 0, dish: 5, delayed: false };
      if (table.status === 'sucia') return { ...table, status: 'vacia', wait: 0, guests: 0, delayed: false };
      return { ...table, status: activeConfig.next, wait: 0, delayed: false };
    }));
    if (activeTable.status === 'vacia') setWaitingGuests(value => Math.max(0, value - seatedGuests));
    if (activeTable.status === 'listo') setServed(value => value + 1);
    if (activeTable.status === 'cuenta') setClosedChecks(value => value + 1);
    setScore(value => value + Math.max(30, 70 - activeTable.wait * 2)); setSatisfaction(value => Math.min(100, value + 2)); setCoordination(value => Math.min(100, value + 2));
    const nextLabel = activeTable.status === 'postre' ? 'Ahora disfrutan un api con buñuelo.' : activeTable.status === 'cuenta' ? 'Cuenta cerrada. La mesa quedó lista para limpieza.' : `La mesa avanzó a: ${STATUS[activeConfig.next].label}.`;
    setFeedback(`Mesa ${activeTable.id}: ${nextLabel}`); playSound('correcto');
  };

  const answerEvent = (event: RushEvent, choice: number) => {
    setEvents(current => current.filter(item => item.id !== event.id));
    if (choice === event.correct) {
      setScore(value => value + Math.max(60, 140 - event.age * 4)); setCoordination(value => Math.min(100, value + 6)); setResolved(value => value + 1); setFeedback(`${event.title}: resuelto sin interrumpir las mesas.`); playSound('correcto');
    } else {
      setSatisfaction(value => Math.max(0, value - 9)); setCoordination(value => Math.max(0, value - 7)); setErrors(value => value + 1); setFeedback(`${event.title}: la decisión creó un problema nuevo.`); playSound('error');
    }
  };

  const restart = () => {
    setStarted(false); setFinished(false); setTimeLeft(150); setTables(INITIAL_TABLES); setEvents([makeEvent(0, 1)]); setSelectedTable(1); setScore(0); setSatisfaction(100); setCoordination(75); setResolved(0); setServed(0); setClosedChecks(0); setErrors(0); setWaitingGuests(5); setSeatCursor(0); setFeedback('Empieza por la Mesa 1: sus clientes están listos para pedir.'); setEventCursor(1);
  };

  if (finished) return <main className="rush-result"><section><DishArt index={1} className="rush-result-dish" /><h1>{won ? 'El servicio salió bien' : 'El turno necesita otra vuelta'}</h1><p>{won ? 'Acompañaste a los clientes desde el pedido hasta la cuenta.' : 'Repite el turno: sirve 3 platos, cierra una cuenta y mantén la satisfacción.'}</p><div className="rush-objective-result"><span className={served >= 3 ? 'done' : ''}>Platos {served}/3</span><span className={closedChecks >= 1 ? 'done' : ''}>Cuentas {closedChecks}/1</span><span className={satisfaction >= 70 ? 'done' : ''}>Satisfacción {satisfaction}/70</span><span className={errors <= 4 ? 'done' : ''}>Errores {errors}/4 máx.</span></div><div className="rush-result-grid"><div><strong>{score}</strong><span>Puntos</span></div><div><strong>{served}</strong><span>Platos servidos</span></div><div><strong>{closedChecks}</strong><span>Cuentas cerradas</span></div><div><strong>{resolved}</strong><span>Alertas resueltas</span></div></div><div className="rush-actions"><button className="ghost-button" onClick={onExit}><ArrowLeft />Menú</button><button className="secondary-button" onClick={restart}><RotateCcw />Repetir turno</button></div></section></main>;

  const actions = activeConfig.correct && activeConfig.wrong ? [activeConfig.correct, activeConfig.wrong] : [];
  return <main className="rush-screen">
    <header className="rush-topbar"><div className="brand"><span className="brand-mark">B</span><div><strong>Turno BULLA</strong><span>Un servicio completo · 2:30 minutos</span></div></div><div className="rush-live"><span><Clock3 />{timeLeft}s</span><span><ShieldAlert />{satisfaction}%</span><b>{score} pts</b><button onClick={onExit} aria-label="Salir del turno"><X /></button></div></header>
    <div className="rush-stage">
      <section className="rush-floor" aria-label="Estado de las mesas"><SceneArt scene="salon" /><div className="rush-floor-shade" />
        <div className="rush-goals"><b>Meta</b><span className={served >= 3 ? 'done' : ''}>Platos {served}/3</span><span className={closedChecks >= 1 ? 'done' : ''}>Cuentas {closedChecks}/1</span><span className={errors <= 4 ? 'done' : 'failed'}>Errores {errors}/4</span></div>
        <div className="rush-queue-banner"><UsersRound /><div><strong>{waitingGuests} {waitingGuests === 1 ? 'cliente espera' : 'clientes esperan'} mesa</strong><span>Libera y limpia una mesa para recibirlos.</span></div></div>
        {spillActive && <div className="rush-spill" role="status"><AlertTriangle /><span>Derrame</span></div>}
        <div className="rush-tables">{tables.map(table => { const config = STATUS[table.status]; const showDish = !['vacia', 'esperando', 'sucia'].includes(table.status); return <button key={table.id} className={`rush-table status-${table.status} ${selectedTable === table.id ? 'selected' : ''}`} onClick={() => setSelectedTable(table.id)} aria-pressed={selectedTable === table.id}><span>Mesa {table.id}</span>{showDish ? <DishArt index={table.dish} /> : <div className="rush-guests" aria-label={`${table.guests} clientes`}>{table.guests ? Array.from({ length: table.guests }, (_, index) => <i key={index} />) : <UtensilsCrossed />}</div>}<strong>{config.label}</strong>{isAutomatic(table.status) ? <small className="automatic"><Clock3 />{table.status === 'preparando' ? 'Cocina trabajando' : 'Espera un momento'}</small> : table.wait > 0 && <small>{table.wait}s en este paso</small>}</button>; })}</div>
        <div className="rush-metrics"><span><i style={{ width: `${satisfaction}%` }} />Satisfacción {satisfaction}%</span><span><i style={{ width: `${coordination}%` }} />Coordinación {coordination}%</span></div>
      </section>
      <aside className="rush-console">
        <div className="rush-console-title"><div><h1>Mesa {activeTable.id}</h1><span>{activeTable.guests ? `${activeTable.guests} clientes · ${AREA_LABEL[activeConfig.area]}` : 'Lista para recibir clientes'}</span></div><b className={urgentCount ? 'has-urgent' : ''}>{urgentCount} {urgentCount === 1 ? 'urgente' : 'urgentes'}</b></div>
        <div className="rush-service-path" aria-label="Recorrido de la mesa">{PHASES.map((phase, index) => <span key={phase} className={index < activeConfig.phase ? 'done' : index === activeConfig.phase ? 'current' : ''}>{index < activeConfig.phase ? <CheckCircle2 /> : <i />}{phase}</span>)}</div>
        <section className={`rush-table-detail detail-${activeTable.status}`}><div>{activeTable.status === 'postre' || activeTable.status === 'postre_comiendo' ? <CakeSlice className="rush-detail-icon" /> : activeTable.status === 'cuenta' ? <ReceiptText className="rush-detail-icon" /> : <DishArt index={activeTable.dish} />}<div><span>Ahora ocurre esto</span><h2>{activeConfig.label}</h2><p>{activeConfig.hint}</p></div></div>{actions.length ? <div className="rush-decision-actions">{actions.map(action => <button key={action} onClick={() => actOnTable(action)} disabled={activeTable.status === 'vacia' && waitingGuests === 0}>{action}</button>)}</div> : <p className="rush-quiet"><Clock3 />{activeConfig.hint}</p>}<small className="rush-feedback" aria-live="polite">{feedback}</small></section>
        <div className="rush-event-heading"><h2>{events.length ? 'Algo interrumpió el turno' : 'El salón está tranquilo'}</h2><span>{events.length ? 'Resuélvelo sin perder de vista las mesas' : 'Sigue el recorrido de la mesa seleccionada'}</span></div>
        <div className="rush-events">{events.length ? events.map(event => <article className={`rush-event ${event.penalized ? 'expired' : ''}`} key={event.id}><div className="rush-event-top"><AlertTriangle /><div><span>{event.area}</span><h3>{event.title}</h3></div><b>{Math.max(0, event.limit - event.age)}s</b></div><p>{event.detail}</p><div>{event.choices.map((choice, index) => <button key={choice} onClick={() => answerEvent(event, index)}>{choice}</button>)}</div></article>) : <div className="rush-empty"><CheckCircle2 /><strong>Sin alertas</strong><span>Los clientes y cocina siguen avanzando aunque no hagas clic.</span></div>}</div>
      </aside>
    </div>
    {!started && <div className="rush-intro"><section><h1>Acompaña un servicio completo</h1><p>El objetivo no es responder notificaciones: es cuidar la experiencia de cada mesa desde que llega hasta que paga.</p><div className="rush-win-condition"><strong>Ganas si al terminar:</strong><span>Sirves 3 platos</span><span>Cierras 1 cuenta</span><span>Mantienes 70% de satisfacción</span></div><div className="rush-intro-rules"><span><UsersRound /><b>1</b>Recibe y toma el pedido</span><span><UtensilsCrossed /><b>2</b>Espera cocina y deja comer</span><span><CakeSlice /><b>3</b>Ofrece postre antes de cobrar</span><span><ReceiptText /><b>4</b>Cobra, limpia y recibe al siguiente grupo</span></div><p className="rush-safe"><Clock3 />Algunos pasos avanzan solos. Cuando diga “espera”, observa otra mesa.</p><button className="secondary-button" onClick={() => { setStarted(true); playSound('mensaje'); }}><Play />Abrir el restaurante</button></section></div>}
  </main>;
}
