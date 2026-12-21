import { useCallback, useEffect, useRef, useState } from 'react';
import {
  nextWeeklySync,
  normalizeCatalog,
  parseCatalogEntries,
  parseManifestVersion,
  parseYattaNames,
  syncDue,
  type Catalog,
} from '../engine/catalog';
import type { PullKind } from '../engine/types';
import { catalogUrl, FETCH_TIMEOUT_MS, MANIFEST_URL, yattaNamesUrl } from '../engine/urls';

// Va aparte del estado de la app: es una caché de datos del juego.
const CATALOG_KEY = 'hsr-jades:catalog:v1';
const LAST_SYNC_KEY = 'hsr-jades:catalog-last-sync';

/** Tiempo de espera entre sincronizaciones (también si la anterior falló). */
export const SYNC_COOLDOWN_MS = 60_000;

const read = (key: string): unknown => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Navegación privada o almacenamiento lleno: el catálogo dura hasta recargar.
  }
};

/**
 * Pregunta siempre al servidor, pero con la copia del navegador en la mano (ETag): si no ha cambiado, nanoka
 * responde 304 y no se bajan otra vez sus listas (más de 100 kB, que envía sin comprimir).
 */
async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/**
 * Descarga el catálogo: la versión del manifest de nanoka y, a la vez, las listas de nanoka y los nombres en
 * español de yatta. Si el manifest no responde, la versión del catálogo anterior (`previous`), y sin él falla: una
 * fija en el código no sirve, porque nanoka borra las antiguas.
 * Si yatta falla, se quedan los nombres del catálogo anterior, y lo que no estaba en él, en inglés; se marca
 * (namesPending) para volver a pedirlos en la próxima visita.
 * Si nanoka trae un formato que ya no se entiende (ver parseCatalogEntries), falla: así no pisa el catálogo
 * guardado, que dejaría el plan sin copias (toda la Cosmiluz de personaje nuevo) y la cuenta vacía.
 */
export async function fetchCatalog(previous: Catalog | null = null): Promise<Catalog> {
  const now = Date.now();
  const version = await fetchJson(MANIFEST_URL)
    .then(parseManifestVersion)
    .catch((error: unknown) => {
      if (previous?.version) return previous.version;
      throw error;
    });
  const withoutNames: PullKind[] = [];
  const spanish = (kind: PullKind) =>
    fetchJson(yattaNamesUrl(kind, now))
      .then(parseYattaNames)
      .catch(() => {
        withoutNames.push(kind);
        return new Map((previous?.[kind] ?? []).map((e) => [e.id, e.name]));
      });
  const entries = async (kind: PullKind) => {
    const [raw, names] = await Promise.all([fetchJson(catalogUrl(version, kind)), spanish(kind)]);
    return parseCatalogEntries(raw, names, { withPaths: kind === 'character' });
  };
  const [character, lightCone] = await Promise.all([entries('character'), entries('lightCone')]);
  return { syncedAt: now, version, ...(withoutNames.length > 0 && { namesPending: true }), character, lightCone };
}

export interface CatalogSync {
  catalog: Catalog | null;
  syncing: boolean;
  error: string | null;
  /** Último intento de sincronizar (ms), para el tiempo de espera. */
  lastAttempt: number;
  sync: () => Promise<void>;
}

export function useCatalog(): CatalogSync {
  const [catalog, setCatalog] = useState<Catalog | null>(() => normalizeCatalog(read(CATALOG_KEY)));
  const [lastAttempt, setLastAttempt] = useState(() => {
    const v = read(LAST_SYNC_KEY);
    // Una hora futura (reloj cambiado) no debe bloquear el botón.
    return typeof v === 'number' && v <= Date.now() ? v : 0;
  });
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Lo que decide si se puede empezar otra descarga, en refs y no en estado: así dos llamadas seguidas (el doble
  // montaje de StrictMode, el botón y el temporizador a la vez) ven ya la primera, sin esperar a otro render.
  const inFlight = useRef(false);
  const attempt = useRef(lastAttempt);
  // El catálogo de ahora, para los nombres en español si yatta falla (sync no cambia con él).
  const current = useRef(catalog);
  current.current = catalog;

  const sync = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    const now = Date.now();
    attempt.current = now;
    setLastAttempt(now);
    write(LAST_SYNC_KEY, now);
    setSyncing(true);
    setError(null);
    try {
      const next = await fetchCatalog(current.current);
      setCatalog(next);
      write(CATALOG_KEY, next);
    } catch {
      setError('No se ha podido descargar el contenido. Se puede volver a intentar después de la espera.');
    } finally {
      inFlight.current = false;
      setSyncing(false);
    }
  }, []);

  /*
   * Sincronización automática, una vez por semana: los martes a las 10:00 (hora local). La app no tiene servidor,
   * así que se comprueba al abrirla (syncDue: el catálogo es anterior al último martes a las 10, no hay o le faltan
   * los nombres de yatta), a esa hora si está abierta, y al volver a la pestaña (con el equipo suspendido, el
   * temporizador se retrasa). Si hace menos de un minuto de otro intento (p. ej. falló y se ha recargado), se
   * respeta la espera. Un intento que falla, o sin los nombres de yatta, no se repite solo: se vuelve a probar al
   * volver a la pestaña, al recargar o con el botón.
   */
  const syncIfDue = useCallback(() => {
    const now = Date.now();
    if (syncDue(catalog, new Date(now)) && now - attempt.current >= SYNC_COOLDOWN_MS) void sync();
  }, [catalog, sync]);

  // Al abrir la app, y al cambiar el catálogo (ya al día, no hace nada).
  useEffect(() => {
    syncIfDue();
  }, [syncIfDue]);

  // Con la app abierta: al llegar el martes a las 10 (se reprograma tras cada sincronización) y al volver a la pestaña.
  useEffect(() => {
    const wait = nextWeeklySync(new Date()).getTime() - Date.now() + 1000;
    const timer = window.setTimeout(syncIfDue, wait);
    const onVisible = () => document.visibilityState === 'visible' && syncIfDue();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [syncIfDue]);

  // Otra pestaña abierta que sincroniza: se recoge su catálogo y su tiempo de espera.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CATALOG_KEY) setCatalog(normalizeCatalog(read(CATALOG_KEY)));
      if (e.key === LAST_SYNC_KEY) {
        const v = read(LAST_SYNC_KEY);
        if (typeof v === 'number') {
          attempt.current = v;
          setLastAttempt(v);
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return { catalog, syncing, error, lastAttempt, sync };
}
