import { describe, expect, it } from 'vitest';
import { withCatalogIds, type Catalog } from './catalog';
import { planCopies, planDupes } from './dupes';
import type { PlannedPull } from './types';
import { UPCOMING, upcomingKey, withUpcoming, type Upcoming } from './upcoming';

const catalog: Catalog = { syncedAt: 0, character: [{ id: '1005', name: 'Kafka' }], lightCone: [{ id: '23006', name: 'Cono' }] };
const list: Record<string, Upcoming> = { 'kafka-sp': { name: 'Kafka SP' }, opal: { name: 'Opal' } };
let n = 0;
const row = (name: string, entryId?: string): PlannedPull => ({
  id: String(n++),
  name,
  kind: 'character',
  winsFiftyFifty: false,
  ...(entryId && { entryId }),
});

describe('personajes futuros en el catálogo del plan', () => {
  it('van delante de los de nanoka, con su id propio, y los conos no cambian', () => {
    const merged = withUpcoming(catalog, list);
    expect(merged.character).toEqual([
      { id: 'custom:kafka-sp', name: 'Kafka SP' },
      { id: 'custom:opal', name: 'Opal' },
      { id: '1005', name: 'Kafka' },
    ]);
    expect(merged.lightCone).toBe(catalog.lightCone);
    expect(catalog.character).toHaveLength(1); // el de nanoka (el que se guarda) queda como estaba
  });

  it('al salir en nanoka con el mismo nombre, queda solo el oficial y las filas pasan a él', () => {
    const merged = withUpcoming({ ...catalog, character: [{ id: '1600', name: 'Opal' }] }, list);
    expect(merged.character.map((e) => e.id)).toEqual(['custom:kafka-sp', '1600']);
    expect(withCatalogIds([row('Opal', 'custom:opal')], merged)[0]).toMatchObject({ name: 'Opal', entryId: '1600' });
  });

  it('con otro nombre, las filas pasan por el nanokaId', () => {
    const named = { ...list, 'kafka-sp': { name: 'Kafka SP', nanokaId: '1601' } };
    const merged = withUpcoming({ ...catalog, character: [{ id: '1601', name: 'Kafka • Nueva' }, ...catalog.character] }, named);
    expect(merged.character.map((e) => e.name)).toEqual(['Opal', 'Kafka • Nueva', 'Kafka']);
    expect(withCatalogIds([row('Kafka SP', 'custom:kafka-sp')], merged)[0]).toMatchObject({
      name: 'Kafka • Nueva',
      entryId: '1601',
    });
    // Con un catálogo de antes de que saliera, el nanokaId aún no está: sigue el propio.
    expect(withUpcoming(catalog, named).character[0]).toEqual({ id: 'custom:kafka-sp', name: 'Kafka SP' });
  });

  it('sus copias cuentan en el plan, pero no salen en la galería', () => {
    const copies = planCopies([row('Opal'), row('Kafka'), row('Opal'), row('Kafka')], withUpcoming(catalog, list).character);
    expect(copies.map((c) => c?.eidolon)).toEqual([0, 0, 1, 1]);
    expect(planDupes(copies)).toEqual([{ characterId: '1005', eidolon: 1 }]);
  });
});

describe('upcomingKey', () => {
  it('la clave de un personaje futuro; null con un id de nanoka', () => {
    expect(upcomingKey('custom:kafka-sp')).toBe('kafka-sp');
    expect(upcomingKey('1005')).toBeNull();
  });
});

describe('UPCOMING', () => {
  it('cada foto es de un personaje de la lista', () => {
    const photos = Object.keys(import.meta.glob('../assets/characters/*.webp')).map((p) => p.replace(/^.*\/|\.webp$/g, ''));
    expect(photos).not.toHaveLength(0);
    expect(photos.filter((key) => !(key in UPCOMING))).toEqual([]);
  });
});
