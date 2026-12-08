import { Activity, ArrowLeft, ArrowUpRight, Award, CalendarDays, CheckCircle2, ChevronRight, CircleHelp, ClipboardList, Clock3, Flame, Gift, LockKeyhole, MapPin, Medal, MessageCircle, MessagesSquare, Music2, Play, Radio, RotateCcw, Settings, ShieldAlert, Star, Target, Trophy, UserRound, UsersRound, Utensils, Volume2, VolumeX, WalletCards, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import badgesData from './data/badges.json';
import levelsData from './data/levels.json';
import missionsData from './data/missions.json';
import rolesData from './data/roles.json';
import { DetectActivity, ChoiceActivity, MatchActivity, OrderActivity } from './components/Activities';
import { AvatarArt, DishArt, SceneArt } from './components/GameArt';
import { RushMode } from './components/RushMode';
import { ROLE_CONTENT, SCENE_CONTENT, assetUrl } from './content';
import { LEVEL_COPY, MISSION_GUIDE, timerForLevel } from './data/gameEnhancements';
import { completeMission, deriveProgress, satisfactionForErrors, starsForErrors } from './game/engine';
import { loadProgress, resetProgress, saveProgress } from './game/storage';
import type { Badge, Level, Mission, MissionStep, Role, RoleId, Stars, StoredProgress } from './game/types';
import { useAudio } from './hooks/useAudio';
import { useLevelMusic } from './hooks/useLevelMusic';
import { useLobbyMusic } from './hooks/useLobbyMusic';
import './styles/app.css';

const missions = missionsData as Mission[];
const levels = levelsData as Level[];
const roles = rolesData as Role[];
const badges = badgesData as Badge[];

type Screen = 'home' | 'rush' | 'tutorial' | 'plan' | 'roles' | 'levels' | 'hub' | 'mission' | 'badges' | 'progress' | 'settings' | 'result';
type ResultState = { mission: Mission; stars: Stars; errors: number; firstCompletion: boolean } | null;

const roleById = (id: RoleId) => roles.find(role => role.id === id)!;
const missionById = (id: string | null) => missions.find(mission => mission.id === id) ?? null;

function App() {
  const [progress, setProgress] = useState<StoredProgress>(() => loadProgress());
  const [screen, setScreen] = useState<Screen>('home');
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [result, setResult] = useState<ResultState>(null);
  const playSound = useAudio(progress.sound.muted, progress.sound.volume);

  useEffect(() => { saveProgress(progress); }, [progress]);
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); }, [screen]);
  const completed = useMemo(() => new Set(progress.completedMissionIds), [progress.completedMissionIds]);

  const navigate = (next: Screen) => { playSound('click'); setScreen(next); };
  const startMission = (mission: Mission) => {
    playSound('click');
    setActiveMission(mission);
    setProgress(current => ({ ...current, activeMissionId: mission.id }));
    setScreen('mission');
  };
  const finishMission = (mission: Mission, errors: number) => {
    const stars = starsForErrors(errors);
    const firstCompletion = !completed.has(mission.id);
    setProgress(current => deriveProgress(completeMission(current, mission.id, stars, missions), missions, levels, badges));
    setResult({ mission, stars, errors, firstCompletion });
    setScreen('result');
    playSound('nivel');
  };

  if (screen === 'home') return <Home progress={progress} onNavigate={navigate} onContinue={() => {
    const interrupted = missionById(progress.activeMissionId);
    if (interrupted) startMission(interrupted); else navigate(progress.selectedRole ? 'levels' : 'roles');
  }} />;
  if (screen === 'rush') return <RushMode muted={progress.sound.muted} volume={progress.sound.volume} playSound={playSound} onExit={() => navigate('home')} />;
  if (screen === 'tutorial') return <Tutorial onBack={() => navigate('home')} />;
  if (screen === 'plan') return <GamificationPlan onBack={() => navigate('home')} onPlay={() => navigate('rush')} />;
  if (screen === 'roles') return <RoleSelect progress={progress} setProgress={setProgress} onBack={() => navigate('home')} onDone={() => navigate('levels')} />;
  if (screen === 'levels') return <LevelSelect progress={progress} onBack={() => navigate('home')} onStart={startMission} onNavigate={navigate} />;
  if (screen === 'hub') return <Hub progress={progress} onBack={() => navigate('levels')} onNavigate={navigate} />;
  if (screen === 'mission' && activeMission) return <MissionPlay mission={activeMission} progress={progress} onExit={() => navigate('levels')} onFinish={finishMission} playSound={playSound} />;
  if (screen === 'badges') return <Badges progress={progress} onBack={() => navigate('home')} />;
  if (screen === 'progress') return <ProgressScreen progress={progress} onBack={() => navigate('home')} />;
  if (screen === 'settings') return <SettingsScreen progress={progress} setProgress={setProgress} onBack={() => navigate('home')} onReset={() => { resetProgress(); setProgress({ ...deriveProgress({}, missions, levels, badges), sound: { ...progress.sound } }); setScreen('home'); }} />;
  if (screen === 'result' && result) {
    const currentIndex = missions.findIndex(mission => mission.id === result.mission.id);
    const candidate = missions[currentIndex + 1] ?? null;
    const nextMission = candidate && candidate.level <= progress.unlockedLevel ? candidate : null;
    return <ResultView result={result} progress={progress} nextMission={nextMission} onNext={nextMission ? () => startMission(nextMission) : undefined} onReplay={() => startMission(result.mission)} onLevels={() => navigate('levels')} />;
  }
  return null;
}

function StarRating({ value, size = 16 }: { value: number; size?: number }) {
  return <span className="stars" aria-label={`${value} estrellas`}>{[1, 2, 3].map(star => <Star key={star} size={size} fill={star <= value ? 'currentColor' : 'none'} />)}</span>;
}

function Home({ progress, onNavigate, onContinue }: { progress: StoredProgress; onNavigate: (screen: Screen) => void; onContinue: () => void }) {
  const hasProgress = progress.completedMissionIds.length > 0 || Boolean(progress.activeMissionId);
  const lobbyMusic = useLobbyMusic(!progress.sound.muted, progress.sound.volume);
  return <main className="home-screen screen">
    <section className="home-art" aria-label="Salón ilustrado de BULLA Restobar">
      <div className="home-scene" />
      <div className="home-grain" />
      <div className="home-service-line"><span><Radio /> Turno en vivo</span><i /><span>6 mesas</span><i /><button type="button" onClick={lobbyMusic.start} disabled={progress.sound.muted}><Music2 />{progress.sound.muted ? 'Sonido apagado' : lobbyMusic.playing ? 'Música activa' : 'Activar música'}</button></div>
      <div className="home-copy">
        <span className="home-eyebrow"><i />Simulación individual de restaurante</span>
        <h1 className="kinetic-title" aria-label="BULLA EN VIVO">
          <span className="kinetic-word" aria-hidden="true"><b>B</b><b>U</b><b>L</b><b>L</b><b>A</b></span>
          <span className="kinetic-live">EN VIVO</span>
        </h1>
        <p className="home-tagline">Que no se caiga<br />el servicio.</p>
        <p className="home-intro">Mesas, comandas y alertas avanzan al mismo tiempo. Tú decides qué atender primero.</p>
        <div className="home-flow" aria-label="Áreas conectadas"><span><Utensils />Cocina</span><i /><span>Servicio</span><i /><span>Caja</span><i /><span>Limpieza</span></div>
      </div>
      <div className="home-floating-orders" aria-hidden="true"><span>Mesa 4 · solicita cuenta</span><span>Pedido listo · mesa 2</span><span>Alerta · falta locoto</span></div>
      <DishArt index={1} className="home-floating-dish" />
    </section>
    <section className="home-panel">
      <div className="brand"><span className="brand-mark">B</span><span>BULLA EN VIVO</span><b><Activity />ACTIVO</b></div>
      <div className="home-launcher">
        <div className="home-panel-heading"><span className="home-mode-label">Elige cómo jugar</span><p>Entra al caos del turno o practica cada habilidad por separado.</p></div>
        <div className="home-actions">
          <button className="secondary-button home-rush-button" onClick={() => onNavigate('rush')}><Play /><span><strong>Jugar Turno BULLA</strong><small>2 min 30 s · decisiones bajo presión</small></span><ArrowUpRight className="home-action-arrow" /></button>
          <button className="ghost-button home-training-button" onClick={onContinue}><Target /><span><strong>{hasProgress ? 'Continuar entrenamiento' : 'Entrenamiento guiado'}</strong><small>15 misiones por áreas</small></span><ChevronRight className="home-action-arrow" /></button>
        </div>
        {hasProgress && <div className="home-progress"><span><strong>{progress.xp}</strong> XP</span><i style={{ width: `${progress.completedMissionIds.length / 15 * 100}%` }} /><small>{progress.completedMissionIds.length} de 15 misiones completadas</small></div>}
        <nav className="home-utility" aria-label="Opciones secundarias"><button onClick={() => onNavigate('tutorial')}><CircleHelp />Cómo jugar</button><button onClick={() => onNavigate('badges')}><Award />Insignias</button><button onClick={() => onNavigate('progress')}><Trophy />Progreso</button><button onClick={() => onNavigate('settings')}><Settings />Ajustes</button><button className="plan-link" onClick={() => onNavigate('plan')}><ClipboardList />Plan de gamificación<ArrowUpRight /></button></nav>
      </div>
      <p className="home-foot"><span />Experiencia individual · inspirada en el trabajo coordinado de BULLA</p>
    </section>
  </main>;
}

function Shell({ children, onBack, title = 'BULLA EN VIVO', actions, className = '' }: { children: React.ReactNode; onBack?: () => void; title?: string; actions?: React.ReactNode; className?: string }) {
  return <main className={`screen ${className}`}><header className="topbar"><div className="brand"><span className="brand-mark">B</span><span>{title}</span></div><div className="top-actions">{actions}</div></header><div className="page-shell">{onBack && <button className="back-button" onClick={onBack}><ArrowLeft />Volver</button>}{children}</div></main>;
}

function Tutorial({ onBack }: { onBack: () => void }) {
  const items = [
    [UserRound, 'Elige un rol', 'Empieza desde un área. En las misiones cooperativas cambiarás de personaje cuando la coordinación lo requiera.'],
    [MapPin, 'Recorre el restobar', 'El salón conecta cinco zonas. Los fondos son escenarios conceptuales, no un plano exacto del local.'],
    [MessageCircle, 'Confirma los mensajes', 'Cada relevo entre áreas muestra emisor, receptor y confirmación para evitar que la información se pierda.'],
    [ShieldAlert, 'Prioriza seguridad y calidad', 'Puedes corregir cada error. No avanzarás hasta encontrar una respuesta segura y coordinada.'],
  ] as const;
  return <Shell onBack={onBack} title="Cómo jugar"><div className="page-heading"><div><h1>Un turno, cinco áreas</h1><p>Completa actividades de decisión, orden, relación y detección. La comprensión importa más que la velocidad.</p></div></div><div className="tutorial-grid">{items.map(([Icon, title, text]) => <article className="tutorial-block" key={title}><Icon size={34} /><h3>{title}</h3><p>{text}</p></article>)}</div></Shell>;
}

function GamificationPlan({ onBack, onPlay }: { onBack: () => void; onPlay: () => void }) {
  const sections = [
    ['objetivo', 'Objetivo'], ['publico', 'Público'], ['propuesta', 'Propuesta'], ['premios', 'Premios'],
    ['difusion', 'Difusión'], ['mensajes', 'Mensajes'], ['calendario', 'Calendario'], ['presupuesto', 'Presupuesto'], ['conclusion', 'Conclusión'],
  ] as const;
  const messages = [
    'Tu decisión conecta al equipo. Completa la misión de esta semana.',
    'Una comanda clara evita errores. Practica hoy y suma una estrella.',
    'Cocina, servicio, caja y limpieza ganan cuando la información llega completa.',
    'El reto termina el viernes: mejora tu resultado, no necesitas repetir tus errores.',
  ];
  const calendar = [
    ['Semana 1', 'Lanzamiento y diagnóstico', 'Presentar BULLA EN VIVO, explicar las reglas y registrar el primer recorrido.'],
    ['Semana 2', 'Entrenamiento por áreas', 'Completar las misiones de comunicación, higiene y atención.'],
    ['Semana 3', 'Turno bajo presión', 'Jugar el turno de dos minutos y reforzar las decisiones que conectan áreas.'],
    ['Semana 4', 'Cierre y reconocimiento', 'Revisar resultados, recoger comentarios y entregar reconocimientos propuestos.'],
  ];
  const budget = [
    ['Alojamiento web del prototipo', 'Bs 0', 'Plan gratuito durante el piloto'],
    ['Material de lanzamiento', 'Bs 70', 'Afiches y recordatorios impresos'],
    ['Certificados de reconocimiento', 'Bs 50', 'Cinco certificados'],
    ['Vales de consumo propuestos', 'Bs 150', 'Tres reconocimientos de Bs 50'],
    ['Contingencia', 'Bs 30', 'Ajustes del piloto'],
  ];
  return <main className="plan-screen screen">
    <header className="topbar"><div className="brand"><span className="brand-mark">B</span><span>Plan de gamificación</span></div><button className="text-button" onClick={onBack}><ArrowLeft />Volver al juego</button></header>
    <div className="plan-hero"><div><h1>BULLA EN VIVO mejora la comunicación mientras el turno ocurre.</h1><p>Propuesta de gamificación individual para coordinar las cinco áreas del restobar mediante práctica, retroalimentación y reconocimiento.</p></div><button className="secondary-button" onClick={onPlay}><Play />Probar el turno</button></div>
    <div className="plan-layout">
      <aside className="plan-index" aria-label="Contenido del plan"><strong>Contenido</strong>{sections.map(([id, label]) => <a href={`#${id}`} key={id}>{label}</a>)}</aside>
      <article className="plan-content">
        <section id="objetivo"><Target /><div><h2>Objetivos de la gamificación</h2><p>Fortalecer la comunicación interna de BULLA Restobar para reducir mensajes incompletos, decisiones aisladas y errores en los relevos entre cocina, servicio, caja, limpieza y administración.</p><ul><li>Practicar la confirmación de mensajes entre áreas.</li><li>Reforzar decisiones seguras durante situaciones reales del servicio.</li><li>Hacer visible el aporte de cada área al resultado del equipo.</li></ul></div></section>
        <section id="publico"><UsersRound /><div><h2>Público al que se dirige</h2><p>Personal nuevo y activo de las cinco áreas operativas de BULLA Restobar. La experiencia es individual, funciona en navegador web y puede utilizarse desde computadora, tableta o teléfono durante espacios breves de capacitación.</p></div></section>
        <section id="propuesta"><ClipboardList /><div><h2>Propuesta y procedimiento</h2><p>La persona elige un área para comenzar, conoce su responsabilidad y completa 15 misiones distribuidas en cinco niveles. Las actividades combinan decisiones, orden de acciones, relación de mensajes e inspección visual.</p><ol><li>Elegir el área desde la que se inicia el recorrido.</li><li>Leer la situación y el objetivo antes de cada misión.</li><li>Resolver la actividad y corregir cualquier decisión insegura.</li><li>Recibir XP, estrellas e insignias sin duplicar experiencia.</li><li>Aplicar lo aprendido en el Turno BULLA de dos minutos.</li></ol><p className="plan-note">El prototipo es individual; no requiere multijugador ni cuentas personales.</p></div></section>
        <section id="premios"><Gift /><div><h2>Premios propuestos</h2><p>El sistema ya entrega XP, estrellas e insignias digitales. Para el piloto empresarial se proponen reconocimientos sencillos, sujetos a aprobación de la administración:</p><ul><li>Certificado “Equipo de oro” para quienes completen los cinco niveles.</li><li>Reconocimiento interno en el cierre mensual del equipo.</li><li>Tres vales de consumo de Bs 50 para mejores resultados o mayor mejora.</li></ul></div></section>
        <section id="difusion"><MessagesSquare /><div><h2>Difusión en la red corporativa</h2><p><strong>Notion</strong> funcionaría como página central del programa: reglas, enlace al juego, calendario, preguntas frecuentes y resultados del piloto. Un canal de <strong>Slack llamado #bulla-en-vivo</strong> publicaría recordatorios, misiones semanales y reconocimientos.</p><p className="plan-note">La demostración no conecta cuentas reales; describe el flujo recomendado de difusión.</p></div></section>
        <section id="mensajes"><MessageCircle /><div><h2>Mensajes para motivar la participación</h2><div className="message-stack">{messages.map((message, index) => <blockquote key={message}><span>Mensaje {index + 1}</span>{message}</blockquote>)}</div></div></section>
        <section id="calendario"><CalendarDays /><div><h2>Calendario del piloto</h2><div className="plan-timeline">{calendar.map(([week, title, detail]) => <div key={week}><time>{week}</time><strong>{title}</strong><p>{detail}</p></div>)}</div></div></section>
        <section id="presupuesto"><WalletCards /><div><h2>Presupuesto piloto referencial</h2><p>Estimación para una implementación inicial de cuatro semanas. Los montos deben validarse con administración antes de ejecutarse.</p><div className="budget-table" role="table" aria-label="Presupuesto del piloto"><div role="row" className="budget-head"><span role="columnheader">Concepto</span><span role="columnheader">Monto</span><span role="columnheader">Criterio</span></div>{budget.map(([item, amount, note]) => <div role="row" key={item}><span role="cell">{item}</span><strong role="cell">{amount}</strong><span role="cell">{note}</span></div>)}<div role="row" className="budget-total"><strong role="cell">Total estimado</strong><strong role="cell">Bs 300</strong><span role="cell">Piloto de un mes</span></div></div></div></section>
        <section id="conclusion"><CheckCircle2 /><div><h2>Conclusión</h2><p>BULLA EN VIVO convierte problemas cotidianos de comunicación en práctica breve y medible. La propuesta no reemplaza la capacitación presencial: la complementa con situaciones repetibles, retroalimentación inmediata y una ruta común para que todas las áreas compartan el mismo criterio de servicio.</p><button className="secondary-button" onClick={onPlay}><Play />Jugar BULLA EN VIVO</button></div></section>
      </article>
    </div>
  </main>;
}

function RoleSelect({ progress, setProgress, onBack, onDone }: { progress: StoredProgress; setProgress: React.Dispatch<React.SetStateAction<StoredProgress>>; onBack: () => void; onDone: () => void }) {
  const [selected, setSelected] = useState<RoleId | null>(progress.selectedRole);
  return <Shell onBack={onBack} title="Selección de personaje" className="role-select-screen">
    <div className="page-heading"><div><h1>Elige tu primera área</h1><p>Aprenderás el turno desde esta mirada y colaborarás con todo el equipo. Puedes cambiarla después.</p></div></div>
    <div className="role-grid">{roles.map(role => <button key={role.id} className={`role-card ${selected === role.id ? 'selected' : ''}`} onClick={() => setSelected(role.id)} aria-pressed={selected === role.id}><AvatarArt role={role.id} /><span className="role-copy"><span className="role-area-label">Área de trabajo</span><h3>{role.label}</h3><p>{ROLE_CONTENT[role.id].tagline}</p><small>{ROLE_CONTENT[role.id].responsibilities[0]}<ArrowUpRight /></small></span></button>)}</div>
    {selected && <section className="role-explainer" aria-live="polite"><div><AvatarArt role={selected} className="role-explainer-avatar" /><div><h2>Tu función en {ROLE_CONTENT[selected].shortLabel}</h2><p>{ROLE_CONTENT[selected].communicationCue}</p></div></div><ul>{ROLE_CONTENT[selected].responsibilities.map(item => <li key={item}><CheckCircle2 />{item}</li>)}</ul></section>}
    <div className="selection-footer"><button className="primary-button" disabled={!selected} onClick={() => { if (selected) setProgress(current => ({ ...current, selectedRole: selected })); onDone(); }}>{selected ? `Empezar como ${roles.find(role => role.id === selected)?.label}` : 'Elige un área'}<ChevronRight /></button></div>
  </Shell>;
}

function LevelSelect({ progress, onBack, onStart, onNavigate }: { progress: StoredProgress; onBack: () => void; onStart: (mission: Mission) => void; onNavigate: (screen: Screen) => void }) {
  return <Shell onBack={onBack} title="Niveles" actions={<><button className="text-button change-role-button" onClick={() => onNavigate('roles')}>Cambiar área</button><button className="text-button explore-button" onClick={() => onNavigate('hub')}>Explorar restobar</button><button className="icon-button" onClick={() => onNavigate('settings')} aria-label="Configuración"><Settings /></button></>}>
    <div className="page-heading"><div><h1>Elige tu próximo reto</h1><p>Cada nivel cuenta una parte del turno. Antes de jugar verás la situación, el objetivo y por qué importa.</p></div></div>
    <div className="progress-strip"><div><strong>{progress.xp}</strong><span>XP sin duplicados</span></div><div><strong>{progress.completedMissionIds.length}/15</strong><span>Misiones completadas</span></div><div><strong>Nivel {progress.unlockedLevel}</strong><span>Máximo desbloqueado</span></div></div>
    <div className="levels">{levels.map((level, levelIndex) => {
      const locked = level.id > progress.unlockedLevel;
      const copy = LEVEL_COPY[levelIndex]!;
      return <section className={`level-column ${locked ? 'locked' : ''}`} key={level.id}>
        <DishArt index={copy.dish} className="level-dish" />
        <div className="level-heading"><span className="level-number">{level.id}</span><div><small>{copy.theme}</small><h3>{level.title}</h3></div></div>
        <p className="level-description">{copy.description}</p>
        <span className="music-note"><Music2 />Música {copy.rhythm}{level.id > 1 && <> · contrarreloj</>}</span>
        <div className="mission-list">{level.missionIds.map(id => {
          const mission = missionById(id)!;
          const stars = progress.bestStars[id] ?? 0;
          return <button className="mission-button" key={id} disabled={locked} onClick={() => onStart(mission)}>{locked ? <LockKeyhole size={18} /> : stars ? <CheckCircle2 size={18} /> : <Play size={18} />}<span><strong>{mission.title}</strong><small>{MISSION_GUIDE[id]!.objective}</small></span><b>{mission.xp} XP</b>{stars > 0 && <StarRating value={stars} />}</button>;
        })}</div>
      </section>;
    })}</div>
  </Shell>;
}

function Hub({ progress, onBack, onNavigate }: { progress: StoredProgress; onBack: () => void; onNavigate: (screen: Screen) => void }) {
  type HubZone = 'cocina' | 'administracion' | 'caja' | 'limpieza' | 'salon';
  const [activeZone, setActiveZone] = useState<HubZone>('salon');
  const zones = [
    { id: 'cocina', x: 25, y: 30 }, { id: 'administracion', x: 78, y: 24 }, { id: 'caja', x: 82, y: 58 }, { id: 'limpieza', x: 30, y: 73 }, { id: 'salon', x: 52, y: 55 },
  ] as const;
  const focusRole: RoleId = activeZone === 'salon' ? 'servicio' : activeZone;
  const responsibilities = activeZone === 'salon'
    ? ['Observar el estado general de las mesas', 'Conectar las necesidades con el área correcta', 'Priorizar sin perder seguridad']
    : ROLE_CONTENT[focusRole].responsibilities;
  return <main className="hub-screen"><header className="topbar"><button className="back-button" onClick={onBack}><ArrowLeft />Niveles</button><div className="brand"><span className="brand-mark">B</span><span>Mapa del turno</span></div><div className="top-actions"><span className="hud-chip"><Star />{progress.xp} XP</span><button className="icon-button" onClick={() => onNavigate('settings')} aria-label="Configuración"><Settings /></button></div></header><div className="hub-layout"><section className="hub-scene" aria-label="Escenario interactivo del salón"><SceneArt scene="salon" /><div className="hub-scene-title"><span>Mapa operativo</span><strong>¿Qué área quieres entender?</strong></div>{zones.map(zone => <button className={`zone-button ${activeZone === zone.id ? 'selected' : ''}`} key={zone.id} style={{ left: `${zone.x}%`, top: `${zone.y}%` }} onClick={() => setActiveZone(zone.id)} aria-pressed={activeZone === zone.id}><MapPin size={18} /><span>{SCENE_CONTENT[zone.id].label}</span></button>)}</section><aside className="hub-side"><div className="hub-zone-heading"><AvatarArt role={focusRole} /><div><span>Área seleccionada</span><h2>{SCENE_CONTENT[activeZone].label}</h2></div></div><p className="hub-zone-hint">{SCENE_CONTENT[activeZone].hint}</p><h3>Lo que ocurre aquí</h3><ul className="hub-responsibilities">{responsibilities.map(item => <li key={item}><CheckCircle2 />{item}</li>)}</ul><div className="zone-list" aria-label="Cambiar zona">{zones.map(zone => <button className={activeZone === zone.id ? 'selected' : ''} key={zone.id} onClick={() => setActiveZone(zone.id)} aria-pressed={activeZone === zone.id}><strong>{SCENE_CONTENT[zone.id].label}</strong><span className="sim-label">{zone.id === activeZone ? 'Viendo esta área' : 'Ver función'}</span></button>)}</div><button className="secondary-button" onClick={() => onNavigate('levels')}>Practicar esta coordinación<ChevronRight /></button><p className="notice">El área elegida cambia tu punto de vista; todas colaboran durante las misiones.</p></aside></div></main>;
}

export function MissionPlay({ mission, progress, onExit, onFinish, playSound }: { mission: Mission; progress: StoredProgress; onExit: () => void; onFinish: (mission: Mission, errors: number) => void; playSound: (name: 'click' | 'correcto' | 'error' | 'mensaje' | 'nivel' | 'alerta') => void }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState(0);
  const [correct, setCorrect] = useState(false);
  const [transition, setTransition] = useState<{ from: RoleId; to: RoleId } | null>(null);
  const [briefing, setBriefing] = useState(true);
  const [streak, setStreak] = useState(0);
  const timeLimit = timerForLevel(mission.level);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [timerExpired, setTimerExpired] = useState(false);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const guide = MISSION_GUIDE[mission.id]!;
  const step = mission.steps[stepIndex]!;
  const activeRole = roleById(step.role);
  const scene = step.role === 'servicio' ? 'salon' : activeRole.scene;
  useLevelMusic(mission.level, !briefing && !progress.sound.muted, progress.sound.volume, transition?.to ?? activeRole.id);

  useEffect(() => {
    setTimeLeft(timeLimit);
    setTimerExpired(false);
  }, [stepIndex, timeLimit]);

  useEffect(() => {
    if (!timeLimit || briefing || correct || timerExpired) return;
    const interval = window.setInterval(() => {
      setTimeLeft(current => {
        if (current <= 1) {
          setTimerExpired(true);
          setErrors(value => value + 1);
          setStreak(0);
          playSound('alerta');
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [briefing, correct, playSound, timeLimit, timerExpired]);

  useEffect(() => {
    if (correct) window.requestAnimationFrame(() => nextButtonRef.current?.focus({ preventScroll: true }));
  }, [correct]);

  const onCorrect = () => { setCorrect(true); setStreak(value => value + 1); playSound('correcto'); };
  const onError = () => { setErrors(value => value + 1); setStreak(0); playSound('error'); };
  const next = () => {
    if (stepIndex === mission.steps.length - 1) { onFinish(mission, errors); return; }
    const nextStep = mission.steps[stepIndex + 1]!;
    if (nextStep.role !== step.role) { setTransition({ from: step.role, to: nextStep.role }); playSound('mensaje'); }
    else { setStepIndex(stepIndex + 1); setCorrect(false); }
  };
  const confirmTransition = () => { setTransition(null); setStepIndex(stepIndex + 1); setCorrect(false); };
  return <main className="mission-screen">
    <header className="topbar"><div className="brand"><span className="brand-mark">B</span><span>Nivel {mission.level} · {mission.title}</span></div><div className="top-actions"><span className="hud-chip"><Star />{progress.xp} XP</span><button className="icon-button" onClick={onExit} aria-label="Salir de la misión"><X /></button></div></header>
    <div className="mission-layout">
      <section className="mission-scene"><SceneArt scene={scene} /><DishArt index={guide.dish} className="mission-dish" />
        <div className="mission-hud">
          <span className="hud-chip"><ShieldAlert />Satisfacción <span className="num">{satisfactionForErrors(errors)}%</span></span>
          {timeLimit > 0 && <span className={`hud-chip timer-chip ${timeLeft <= 10 ? 'urgent' : ''}`}><Clock3 /><span className="num">{timeLeft}s</span></span>}
          <span className="hud-chip"><span>Progreso</span><span className="bar"><i style={{ width: `${((stepIndex + (correct ? 1 : 0)) / mission.steps.length) * 100}%` }} /></span></span>
        </div>
      </section>
      <section className="mission-panel">
        <div className="role-line"><AvatarArt role={activeRole.id} /><div><span>Ahora decides desde</span><strong>{activeRole.label}</strong></div>{streak > 1 && <b className="streak"><Flame />Racha {streak}</b>}</div>
        <span className="step-count">Ronda {stepIndex + 1} de {mission.steps.length}</span>
        <h1>{mission.title}</h1>
        <p className="description">{mission.description}</p>
        {timerExpired && <p className="timer-message"><Clock3 />Se acabó el tiempo de bonificación. Puedes seguir pensando y corregir.</p>}
        <h2>{step.prompt}</h2>
        <div className="activity-frame" key={`${mission.id}-${stepIndex}`}>{renderActivity(step, onCorrect, onError)}</div>
        <details className="coach-tip"><summary>¿Por qué importa esta decisión?</summary><p>{guide.why}</p><strong>Pista:</strong> {guide.tip}</details>
        {correct && <div className="mission-next-dock"><div className="feedback" role="status"><strong>¡Buena coordinación!</strong><span>{step.feedback}</span></div><button ref={nextButtonRef} className="primary-button" onClick={next}>{stepIndex === mission.steps.length - 1 ? 'Ver resultado' : 'Siguiente ronda'}<ChevronRight /></button></div>}
      </section>
    </div>
    {briefing && <MissionBriefing mission={mission} role={activeRole.id} onStart={() => { setBriefing(false); playSound('mensaje'); }} />}
    {transition && <RoleTransition from={transition.from} to={transition.to} onConfirm={confirmTransition} />}
  </main>;
}

function MissionBriefing({ mission, role, onStart }: { mission: Mission; role: RoleId; onStart: () => void }) {
  const guide = MISSION_GUIDE[mission.id]!;
  const time = timerForLevel(mission.level);
  return <div className="briefing-overlay" role="dialog" aria-modal="true" aria-label="Explicación de la misión">
    <section className="briefing-card">
      <div className="briefing-visual"><DishArt index={guide.dish} /><span>Nivel {mission.level}</span></div>
      <div className="briefing-copy"><AvatarArt role={role} className="briefing-avatar" /><h1>{mission.title}</h1><p className="briefing-situation">{guide.situation}</p>
        <div className="briefing-objective"><Target /><div><strong>Tu objetivo</strong><p>{guide.objective}</p></div></div>
        <div className="briefing-meta"><span><Music2 />Música propia del nivel</span><span><Clock3 />{time ? `${time} segundos por ronda` : 'Sin contrarreloj'}</span></div>
        <p className="briefing-why">{guide.why}</p>
        <button className="secondary-button" onClick={onStart}><Play />Empezar misión</button>
      </div>
    </section>
  </div>;
}

function renderActivity(step: MissionStep, onCorrect: () => void, onError: () => void) {
  if (step.type === 'choice') return <ChoiceActivity step={step} onCorrect={onCorrect} onError={onError} />;
  if (step.type === 'order') return <OrderActivity step={step} onCorrect={onCorrect} onError={onError} />;
  if (step.type === 'match') return <MatchActivity step={step} onCorrect={onCorrect} onError={onError} />;
  return <DetectActivity step={step} onCorrect={onCorrect} onError={onError} />;
}

function RoleTransition({ from, to, onConfirm }: { from: RoleId; to: RoleId; onConfirm: () => void }) {
  const sender = roleById(from); const receiver = roleById(to);
  return <div className={`chat-transition role-${to}`} role="dialog" aria-modal="true" aria-label={`Cambio de ${sender.label} a ${receiver.label}`}><div className="chat-card"><div className="role-journey-scene" aria-hidden="true"><SceneArt scene={receiver.scene} /></div><div className="role-journey-copy"><h2>Vamos a {receiver.label}</h2><p>La decisión continúa desde otra parte del restaurante.</p></div><div className="chat-people"><div className="journey-person"><AvatarArt role={sender.id} /><span>{sender.label}</span></div><div className="journey-thread" aria-hidden="true"><i /><span /><i /><ChevronRight /></div><div className="journey-person active"><AvatarArt role={receiver.id} /><span>{receiver.label}</span></div></div><div className="chat-bubble"><strong>Mensaje que viaja</strong>{ROLE_CONTENT[from].communicationCue}</div><button className="primary-button" onClick={onConfirm}><CheckCircle2 />Entrar a {receiver.label}</button></div></div>;
}

function ResultView({ result, progress, nextMission, onNext, onReplay, onLevels }: { result: NonNullable<ResultState>; progress: StoredProgress; nextMission: Mission | null; onNext?: () => void; onReplay: () => void; onLevels: () => void }) {
  const dish = MISSION_GUIDE[result.mission.id]?.dish ?? 0;
  const changesLevel = Boolean(nextMission && nextMission.level > result.mission.level);
  return <main className="result-screen"><section className="result-card">
    <DishArt index={dish} className="result-dish" /><Medal size={60} color="#f4b942" />
    <h1>¡Misión completada!</h1><div className="result-stars"><StarRating value={result.stars} size={44} /></div>
    <p className="xp-earned">{result.firstCompletion ? `+${result.mission.xp} XP` : 'Mejor marca guardada'}</p>
    <p>{result.firstCompletion ? 'Coordinaste al equipo y sumaste experiencia.' : 'Repetir mejora tus estrellas sin duplicar experiencia.'}</p>
    <div className="result-stats"><div><strong>{result.errors}</strong><span>Errores corregidos</span></div><div><strong>{progress.xp}</strong><span>XP total</span></div><div><strong>{progress.badgeIds.length}/5</strong><span>Insignias</span></div></div>
    {nextMission && <div className="result-next"><DishArt index={MISSION_GUIDE[nextMission.id]?.dish ?? 0} /><div><span>{changesLevel ? `Nivel ${nextMission.level} desbloqueado` : 'Siguiente misión'}</span><strong>{nextMission.title}</strong></div></div>}
    <div className="result-actions"><button className="ghost-button" onClick={onLevels}><ArrowLeft />Volver a niveles</button><button className="ghost-button" onClick={onReplay}><RotateCcw />Repetir</button>{nextMission && onNext && <button className="secondary-button" onClick={onNext}>{changesLevel ? `Ir al nivel ${nextMission.level}` : 'Siguiente misión'}<ChevronRight /></button>}</div>
  </section></main>;
}

function Badges({ progress, onBack }: { progress: StoredProgress; onBack: () => void }) {
  return <Shell onBack={onBack} title="Insignias"><div className="page-heading"><div><h1>Competencias del equipo</h1><p>Cada insignia se obtiene al completar todas las misiones de esa competencia.</p></div></div><div className="badge-grid">{badges.map(badge => { const earned = progress.badgeIds.includes(badge.id); return <article className={`badge-card ${earned ? '' : 'locked'}`} key={badge.id}><img src={assetUrl(badge.asset)} alt="" /><h3>{badge.title}</h3><p>{earned ? 'Insignia obtenida' : badge.unlockRule}</p></article>; })}</div></Shell>;
}

function ProgressScreen({ progress, onBack }: { progress: StoredProgress; onBack: () => void }) {
  return <Shell onBack={onBack} title="Mi progreso"><div className="page-heading"><div><h1>Tu recorrido en BULLA</h1><p>El progreso se guarda únicamente en este navegador y no contiene datos personales.</p></div></div><div className="progress-strip"><div><strong>{progress.xp}/2625</strong><span>Experiencia</span></div><div><strong>{progress.completedMissionIds.length}/15</strong><span>Misiones</span></div><div><strong>{Object.values(progress.bestStars).reduce((a, b) => a + b, 0)}/45</strong><span>Mejores estrellas</span></div></div><div className="progress-list">{levels.map(level => { const done = level.missionIds.filter(id => progress.completedMissionIds.includes(id)).length; return <article className="progress-level" key={level.id}><div><strong>Nivel {level.id} · {level.title}</strong><span className="sim-label">{done} de 3 misiones</span></div><div className="track"><i style={{ width: `${done / 3 * 100}%` }} /></div><strong>{done === 3 ? 'Completo' : `${Math.round(done / 3 * 100)}%`}</strong></article>; })}</div></Shell>;
}

function SettingsScreen({ progress, setProgress, onBack, onReset }: { progress: StoredProgress; setProgress: React.Dispatch<React.SetStateAction<StoredProgress>>; onBack: () => void; onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);
  return <Shell onBack={onBack} title="Configuración"><div className="page-heading"><div><h1>Sonido y progreso</h1><p>Ajusta la música de cada nivel, los efectos y los datos guardados en este dispositivo.</p></div></div><div className="settings-list"><section className="settings-row"><div><h3>Música y efectos</h3><p>La música comienza al entrar a una misión y cambia de ritmo en cada nivel.</p></div><div className="settings-panel"><button className="ghost-button" onClick={() => setProgress(current => ({ ...current, sound: { ...current.sound, muted: !current.sound.muted } }))}>{progress.sound.muted ? <VolumeX /> : <Volume2 />}{progress.sound.muted ? 'Activar sonido' : 'Silenciar'}</button><div className="range-row"><Volume2 /><input aria-label="Volumen de música y efectos" type="range" min="0" max="1" step="0.05" value={progress.sound.volume} onChange={event => setProgress(current => ({ ...current, sound: { ...current.sound, volume: Number(event.target.value), muted: false } }))} /><span className="num">{Math.round(progress.sound.volume * 100)}%</span></div></div></section><section className="settings-row"><div><h3>Reiniciar progreso</h3><p>Borra misiones, XP, estrellas e insignias. El sonido conservará su ajuste actual.</p></div><div className="settings-panel">{confirming ? <><p><strong>¿Reiniciar todo el progreso?</strong><br />Esta acción no se puede deshacer.</p><div className="header-actions"><button className="danger-button" onClick={onReset}>Sí, reiniciar</button><button className="ghost-button" onClick={() => setConfirming(false)}>Cancelar</button></div></> : <button className="danger-button" onClick={() => setConfirming(true)}>Reiniciar progreso</button>}</div></section></div></Shell>;
}

export default App;
