import { findByName, type Catalog, type CatalogEntry } from './catalog';
import type { AnyPathId } from './rules';

/** Un personaje anunciado (o filtrado) que nanoka aún no trae. */
export interface Upcoming {
  name: string;
  /** Su vía, si se sabe; con varias, será una de ellas. */
  paths?: AnyPathId[];
  /** La vía es un rumor sin confirmar (con varias se da por hecho). */
  unsure?: boolean;
  /**
   * Su id en nanoka, que se apunta aquí al salir en su catálogo: el propio deja paso al oficial, y las filas del
   * plan que lo tenían se pasan solas (withUpcoming). Solo hace falta si allí sale con otro nombre. No se borra un
   * personaje de la lista sin esto, o esas filas se quedarían como nombre libre.
   */
  nanokaId?: string;
}

/**
 * Los personajes futuros que se pueden elegir en el plan, además de los de nanoka. La clave no cambia nunca: de ella
 * sale el id que se guarda en el plan, y es el nombre de su foto (src/assets/characters/<clave>.webp, cuadrada y
 * centrada en la cara; sin ella, sale el avatar sin foto). Las fechas destacadas (KEY_DATES) los toman de aquí.
 */
export const UPCOMING = {
  'firefly-afterflare': { name: 'Firefly Afterflare', paths: ['Finality'] },
  hearthlorn: { name: 'Hearthlorn', paths: ['Shaman'] },
  'berta-iii': { name: 'Berta III', paths: ['Mage'] },
  'kafka-sp': { name: 'Kafka SP', paths: ['Finality'] },
  obsidian: { name: 'Obsidian', paths: ['Priest'] },
  'xuan-quan': { name: 'Xuan Quan', paths: ['Finality'] },
  'dan-heng-sp3': { name: 'Dan Heng SP3', paths: ['Finality'] },
  '7-de-marzo-sp2': { name: '7 de Marzo SP2', paths: ['Warrior', 'Memory'] },
  tifa: { name: 'Tifa (FF)' },
  'castorice-sp': { name: 'Castorice SP' },
  durandal: { name: 'Durandal', paths: ['Finality'], unsure: true },
  opal: { name: 'Opal' },
} satisfies Record<string, Upcoming>;

/** Delante de la clave en el id: así no choca con los de nanoka, que son números. */
const PREFIX = 'custom:';

/** La clave de un personaje futuro a partir de su id, o null si el id es de nanoka. */
export const upcomingKey = (id: string): string | null => (id.startsWith(PREFIX) ? id.slice(PREFIX.length) : null);

/**
 * El catálogo de nanoka con los personajes futuros delante, para el plan. El que nanoka ya trae (por su nanokaId o
 * con el mismo nombre) no se repite: queda el oficial, con el id propio en `formerId` para que lo encuentren las
 * filas guardadas. No se guarda en la caché del catálogo ni va a la Cuenta: aún no se pueden tener.
 */
export function withUpcoming(catalog: Catalog, upcoming: Record<string, Upcoming> = UPCOMING): Catalog {
  const pending: CatalogEntry[] = [];
  const formerIds = new Map<string, string>();
  for (const [key, { name, nanokaId }] of Object.entries(upcoming)) {
    const id = PREFIX + key;
    const official = catalog.character.find((e) => e.id === nanokaId) ?? findByName(catalog.character, name);
    if (official) formerIds.set(official.id, id);
    else pending.push({ id, name });
  }
  const released = catalog.character.map((e) => {
    const formerId = formerIds.get(e.id);
    return formerId ? { ...e, formerId } : e;
  });
  return { ...catalog, character: [...pending, ...released] };
}
