export type RoleId =
  | "cocina"
  | "servicio"
  | "caja"
  | "limpieza"
  | "administracion";

export type SceneId = "fachada" | "salon" | "cocina" | "caja" | "limpieza" | "administracion";

export interface RoleContent {
  shortLabel: string;
  tagline: string;
  responsibilities: readonly string[];
  communicationCue: string;
}

export const ROLE_CONTENT: Record<RoleId, RoleContent> = {
  cocina: {
    shortLabel: "Cocina",
    tagline: "Cada plato comienza con una comanda clara.",
    responsibilities: [
      "Preparar cada pedido según la comanda y sus condiciones especiales.",
      "Avisar faltantes, cambios o demoras antes de que afecten al cliente.",
      "Confirmar cuando un plato está listo para salir.",
    ],
    communicationCue: "Informa el problema, confirma la alternativa y espera respuesta.",
  },
  servicio: {
    shortLabel: "Servicio",
    tagline: "La sala conecta al cliente con todo el equipo.",
    responsibilities: [
      "Registrar pedidos completos y confirmar alergias o solicitudes especiales.",
      "Mantener informado al cliente cuando cambie el tiempo o la disponibilidad.",
      "Coordinar cocina, caja y limpieza sin perder de vista la mesa.",
    ],
    communicationCue: "Repite la información clave y confirma que el área la recibió.",
  },
  caja: {
    shortLabel: "Caja",
    tagline: "Una cuenta correcta también es buen servicio.",
    responsibilities: [
      "Verificar consumos, promociones y formas de pago antes de cobrar.",
      "Resolver cuentas separadas con claridad y sin duplicar cargos.",
      "Comunicar diferencias al servicio antes de cerrar la cuenta.",
    ],
    communicationCue: "Confirma mesa, monto y cambio solicitado antes de registrar.",
  },
  limpieza: {
    shortLabel: "Limpieza",
    tagline: "Primero se protege el área; después se limpia.",
    responsibilities: [
      "Señalizar y aislar de inmediato derrames, roturas y otros riesgos.",
      "Aplicar el protocolo de limpieza sin contaminar alimentos ni utensilios.",
      "Avisar al equipo cuando el área vuelva a ser segura.",
    ],
    communicationCue: "Alerta el riesgo, protege el paso y confirma cuando esté resuelto.",
  },
  administracion: {
    shortLabel: "Administración",
    tagline: "Coordinar bien permite que cada área responda mejor.",
    responsibilities: [
      "Priorizar seguridad, calidad de servicio y continuidad de la operación.",
      "Coordinar recursos y responsables cuando una incidencia involucre varias áreas.",
      "Comunicar decisiones y verificar que la solución se haya completado.",
    ],
    communicationCue: "Asigna responsable, plazo y confirmación de cierre.",
  },
};

export const SCENE_CONTENT: Record<SceneId, { label: string; hint: string }> = {
  fachada: {
    label: "Entrada de BULLA",
    hint: "Tu turno empieza aquí: elige un rol y prepara al equipo.",
  },
  salon: {
    label: "Salón principal",
    hint: "Observa las mesas, escucha al cliente y coordina con las demás áreas.",
  },
  cocina: {
    label: "Cocina",
    hint: "Revisa comandas, ingredientes y condiciones especiales.",
  },
  caja: {
    label: "Caja",
    hint: "Comprueba cuentas, promociones y formas de pago.",
  },
  limpieza: {
    label: "Limpieza y apoyo",
    hint: "Detecta riesgos y asegura el paso antes de intervenir.",
  },
  administracion: {
    label: "Administración",
    hint: "Organiza la respuesta cuando el problema cruza varias áreas.",
  },
};

export const UI_COPY = {
  title: "BULLA en vivo",
  subtitle: "¡Que no se caiga el servicio!",
  primaryAction: "Empezar turno",
  continueAction: "Continuar turno",
  tutorialAction: "Cómo jugar",
  rolePrompt: "Elige el área desde la que quieres aprender.",
  levelPrompt: "Cada nivel reúne tres misiones del servicio.",
  retryAction: "Repetir misión",
  nextAction: "Siguiente misión",
  menuAction: "Volver al menú",
  confirmMessage: "Mensaje confirmado",
  progressResetTitle: "¿Reiniciar todo el progreso?",
  progressResetBody:
    "Se borrarán misiones completadas, XP, estrellas e insignias de este dispositivo.",
} as const;

/** Construye una URL para los archivos conservados en `public/assets`. */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  const cleanPath = path.replace(/^\/?(?:assets\/)?/, "");
  return `${base}assets/${cleanPath}`;
}
