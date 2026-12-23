import noPhoto from '../assets/characters/default.svg';
import type { CatalogEntry } from '../engine/catalog';
import type { PullKind } from '../engine/types';
import { upcomingKey } from '../engine/upcoming';
import { characterPortraitUrl, lightConeIconUrl, lightConeImageUrl } from '../engine/urls';

/** Las fotos de los personajes futuros, por ruta: basta con dejar el archivo en la carpeta (ver UPCOMING). */
const PHOTOS = import.meta.glob<string>('../assets/characters/*.webp', { eager: true, query: '?url', import: 'default' });

/**
 * Las URLs de la miniatura de una fila con nombre, por orden de preferencia, o null si no tiene: el retrato del
 * personaje o el icono del cono (primero el de StarRailRes y, si no lo tiene, el de nanoka). Un personaje futuro
 * sin foto, o de nombre libre (`entry` null), lleva el avatar sin foto.
 */
export function portraitUrls(kind: PullKind, entry: CatalogEntry | null): string[] | null {
  if (kind === 'lightCone') return entry && [lightConeIconUrl(entry.id), lightConeImageUrl(entry.id)];
  if (!entry) return [noPhoto];
  const key = upcomingKey(entry.id);
  return [key === null ? characterPortraitUrl(entry.id) : (PHOTOS[`../assets/characters/${key}.webp`] ?? noPhoto)];
}
