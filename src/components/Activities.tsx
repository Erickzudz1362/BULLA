import { ArrowRight, Check, Crosshair, RotateCcw, Search, Send, Undo2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ChoiceStep, DetectStep, MatchStep, OrderStep } from '../game/types';

type ResultHandlers = { onCorrect: () => void; onError: () => void };

export function ChoiceActivity({ step, onCorrect, onError }: { step: ChoiceStep } & ResultHandlers) {
  const [selected, setSelected] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const choose = (index: number) => {
    setSelected(index);
    if (index === step.correctIndex) { setWrong(null); onCorrect(); }
    else { setWrong(index); onError(); }
  };
  return <div className={`activity-options ${wrong !== null ? 'retry-needed' : ''}`} role="group" aria-label={step.prompt}>
    {step.options.map((option, index) => <button key={option} className={`answer ${selected === index ? 'selected' : ''} ${wrong === index ? 'wrong' : ''}`} onClick={() => choose(index)} disabled={selected === step.correctIndex}>
      <span>{String.fromCharCode(65 + index)}</span><strong>{option}</strong>{selected === index && index === step.correctIndex && <Check aria-hidden />}
    </button>)}
    {wrong !== null && selected !== step.correctIndex && <p className="retry-cue" role="alert"><RotateCcw />Esa acción no resuelve la situación. Elige otra respuesta para intentarlo de nuevo.</p>}
  </div>;
}

export function OrderActivity({ step, onCorrect, onError }: { step: OrderStep } & ResultHandlers) {
  const [order, setOrder] = useState<number[]>([]);
  const [status, setStatus] = useState<'idle' | 'wrong'>('idle');
  const remaining = step.options.map((_, i) => i).filter(i => !order.includes(i));
  const validate = () => {
    if (order.every((value, index) => value === step.correctOrder[index])) onCorrect();
    else { setStatus('wrong'); onError(); }
  };
  return <div className={`sequence-activity ${status === 'wrong' ? 'retry-needed' : ''}`}>
    <div className="sequence-heading"><span>Secuencia de acciones</span><strong>Construye el orden de respuesta</strong></div>
    <div className="sequence-board" aria-live="polite">
      {step.options.map((_, position) => order[position] === undefined
        ? <span className="sequence-slot" key={`slot-${position}`}><b>{position + 1}</b>{position === 0 ? 'Primera acción' : 'Siguiente acción'}</span>
        : <button key={order[position]} onClick={() => setOrder(order.filter((__, index) => index !== position))}><b>{position + 1}</b>{step.options[order[position]!]}</button>)}
    </div>
    <p className="sequence-help">Toca una tarjeta para colocarla en el siguiente espacio.</p>
    <div className="sequence-options">{remaining.map(index => <button key={index} onClick={() => { setOrder([...order, index]); setStatus('idle'); }}><span>{step.options[index]}</span><ArrowRight /></button>)}</div>
    {status === 'wrong' && <p className="retry-cue" role="alert"><RotateCcw />El orden todavía tiene un riesgo. Reinicia o toca una acción para corregirla.</p>}
    <div className="activity-actions"><button className="ghost-button" onClick={() => { setOrder(order.slice(0, -1)); setStatus('idle'); }} disabled={!order.length}><Undo2 />Deshacer</button><button className={`ghost-button ${status === 'wrong' ? 'needs-attention' : ''}`} onClick={() => { setOrder([]); setStatus('idle'); }}><RotateCcw />Reiniciar</button><button className="primary-button" onClick={validate} disabled={order.length !== step.options.length}>Validar orden</button></div>
  </div>;
}

export function MatchActivity({ step, onCorrect, onError }: { step: MatchStep } & ResultHandlers) {
  const [pairs, setPairs] = useState<Record<number, number>>({});
  const [activeItem, setActiveItem] = useState<number | null>(0);
  const [wrong, setWrong] = useState(false);
  const assign = (target: number) => {
    if (activeItem === null) return;
    setPairs(current => ({ ...current, [activeItem]: target }));
    const next = step.items.findIndex((_, index) => index > activeItem && pairs[index] === undefined);
    const fallback = step.items.findIndex((_, index) => index !== activeItem && pairs[index] === undefined);
    setActiveItem(next >= 0 ? next : fallback >= 0 ? fallback : null);
    setWrong(false);
  };
  const validate = () => {
    const ok = step.correctPairs.every(([item, target]) => pairs[item] === target) && Object.keys(pairs).length === step.items.length;
    if (ok) onCorrect(); else { setWrong(true); onError(); }
  };
  const linkPoint = (index: number, total: number) => total <= 1 ? 50 : 16 + index * (68 / (total - 1));
  return <div className={`match-activity ${wrong ? 'retry-needed' : ''}`}>
    <div className="dispatch-status"><Send /><span>{activeItem === null ? 'Todos los avisos tienen destino' : `Selecciona el área para: ${step.items[activeItem]}`}</span><b>{Object.keys(pairs).length}/{step.items.length}</b></div>
    <div className="dispatch-board">
      <section><h3>Avisos recibidos</h3>{step.items.map((item, index) => <button key={item} className={`${activeItem === index ? 'active' : ''} ${pairs[index] !== undefined ? 'assigned' : ''}`} onClick={() => setActiveItem(index)} aria-pressed={activeItem === index}><span>{item}</span>{pairs[index] !== undefined ? <small><Check />{step.targets[pairs[index]!]}</small> : <small>Sin enviar</small>}</button>)}</section>
      <div className="dispatch-links" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none">{step.items.map((_, itemIndex) => pairs[itemIndex] === undefined ? null : <path key={itemIndex} d={`M 2 ${linkPoint(itemIndex, step.items.length)} C 38 ${linkPoint(itemIndex, step.items.length)}, 62 ${linkPoint(pairs[itemIndex]!, step.targets.length)}, 98 ${linkPoint(pairs[itemIndex]!, step.targets.length)}`} />)}</svg><ArrowRight /></div>
      <section><h3>Áreas responsables</h3>{step.targets.map((target, targetIndex) => <button className={activeItem !== null && pairs[activeItem] === targetIndex ? 'connected' : ''} key={target} onClick={() => assign(targetIndex)} disabled={activeItem === null}><strong>{target}</strong><small>Enviar aviso aquí</small></button>)}</section>
    </div>
    {wrong && <p className="retry-cue" role="alert"><RotateCcw />Al menos un hilo llega al área incorrecta. Selecciona ese aviso y vuelve a enviarlo.</p>}
    <button className="primary-button" onClick={validate} disabled={Object.keys(pairs).length !== step.items.length}>Comprobar coordinación</button>
  </div>;
}

export function DetectActivity({ step, onCorrect, onError }: { step: DetectStep } & ResultHandlers) {
  const [selected, setSelected] = useState<string[]>([]);
  const [wrong, setWrong] = useState(false);
  const chosen = useMemo(() => new Set(selected), [selected]);
  const toggle = (id: string) => { setSelected(chosen.has(id) ? selected.filter(x => x !== id) : [...selected, id]); setWrong(false); };
  const validate = () => {
    const exact = selected.length === step.correctIds.length && step.correctIds.every(id => chosen.has(id));
    if (exact) onCorrect(); else { setWrong(true); onError(); }
  };
  const visualPosition: Record<string, { x: number; y: number }> = {
    Derrame: { x: 55, y: 77 }, 'Taza rota': { x: 82, y: 79 }, 'Mesa preparada': { x: 16, y: 43 }, 'Bandeja en su lugar': { x: 82, y: 41 },
  };
  return <div className={`detect-activity ${wrong ? 'retry-needed' : ''}`}>
    <div className="detect-brief"><span><Search />Inspección visual</span><strong>Encuentra {step.correctIds.length} riesgos reales</strong><b>{selected.length}/{step.correctIds.length}</b></div>
    <p className="detect-instruction">Toca únicamente aquello que impediría abrir la mesa. Un objeto correcto también puede estar en la escena.</p>
    <div className="detect-zone" aria-label="Escena del salón para inspeccionar">
      {step.targets.map(target => {
        const position = visualPosition[target.label] ?? { x: target.x, y: target.y };
        const isChosen = chosen.has(target.id);
        return <button key={target.id} className={isChosen ? 'detected' : ''} style={{ left: `${position.x}%`, top: `${position.y}%` }} onClick={() => toggle(target.id)} aria-label={`${isChosen ? 'Quitar' : 'Marcar'} ${target.label}`} aria-pressed={isChosen}>
          <span className="detect-reticle">{isChosen ? <Check /> : <Crosshair />}</span><span className="detect-label">{target.label}</span>
        </button>;
      })}
    </div>
    <div className="detect-selection" aria-live="polite"><span>Evidencias marcadas</span>{selected.length ? selected.map(id => <button key={id} onClick={() => toggle(id)}>{step.targets.find(target => target.id === id)?.label}<b>×</b></button>) : <small>Ninguna todavía. Observa el piso y las rutas de paso.</small>}</div>
    {wrong && <p className="retry-cue" role="alert"><RotateCcw />Aún no es seguro: quita el objeto correcto o busca el riesgo que falta y vuelve a comprobar.</p>}
    <button className="primary-button" onClick={validate} disabled={selected.length !== step.correctIds.length}>Confirmar inspección</button>
  </div>;
}
