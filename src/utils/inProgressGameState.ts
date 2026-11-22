// Guarda la partida en curso de cada variante POR IDIOMA por separado, para
// que si el jugador se va y vuelve (o recarga) retome donde estaba, en vez
// de arrancar una nueva — se borra en cuanto esa partida termina (gameover)
// o cuando se reinicia manualmente, nunca sobrevive más allá de "perder".
//
// El idioma entra en la clave porque "letters" depende del diccionario
// activo (una grilla llena de letras en español no tiene sentido si el
// jugador cambió a inglés). Frutas/números no dependen del idioma, pero se
// guardan igual bajo la misma clave por idioma por consistencia con el
// resto del hub (ver inProgressGameState.ts de encastraloReact).

import { CellValue, Grid, Variant } from "../game/types";
import { SupportedLanguage } from "../i18n/translations";

export interface InProgressGame {
  grid: Grid;
  score: number;
  rowPhase: number;
  // Se guarda el intervalo YA acortado por los milestones de velocidad
  // alcanzados hasta ahora (no el valor base) — y `progress` tal cual
  // (0..1, no una marca de tiempo absoluta): irse y volver más tarde no
  // debe hacer que el techo baje de golpe por el tiempo que estuvo
  // cerrado, la barra tiene que quedar pausada mientras tanto.
  rowDropIntervalMs: number;
  progress: number;
  // Solo tiene contenido real en la variante correspondiente — las otras
  // quedan en su valor por default, pero se guardan igual para no tener
  // que tipar un union por variante acá.
  numberFloor: number;
  clearsCount: number;
  fruitHighlight: number;
  foundWords: string[];
  nextValue: CellValue;
}

function keyFor(variant: Variant, lang: SupportedLanguage): string {
  return `embocalo_inprogress_${variant}_${lang}`;
}

export function saveInProgressGame(variant: Variant, lang: SupportedLanguage, snapshot: InProgressGame): void {
  try {
    localStorage.setItem(keyFor(variant, lang), JSON.stringify(snapshot));
  } catch {
    // localStorage lleno o no disponible: no hay nada razonable que hacer.
  }
}

export function loadInProgressGame(variant: Variant, lang: SupportedLanguage): InProgressGame | null {
  try {
    const raw = localStorage.getItem(keyFor(variant, lang));
    if (!raw) return null;
    return JSON.parse(raw) as InProgressGame;
  } catch {
    return null;
  }
}

export function clearInProgressGame(variant: Variant, lang: SupportedLanguage): void {
  try {
    localStorage.removeItem(keyFor(variant, lang));
  } catch {
    // no-op
  }
}
