import finality from '../assets/paths/finality.webp';
import type { AnyPath } from '../engine/rules';
import { pathIconUrl } from '../engine/urls';

// Los iconos de las vías que StarRailRes aún no tiene (UPCOMING_PATHS), locales: blancos sobre transparente, como
// los suyos, a 128px.
const LOCAL_ICONS: Partial<Record<AnyPath['icon'], string>> = { Finality: finality };

/** Icono de una vía (PNG blanco usado como máscara, para que tome el color del texto). */
export function PathIcon({ path }: { path: AnyPath }) {
  const src = LOCAL_ICONS[path.icon] ?? pathIconUrl(path.icon);
  return <span className="path-icon" aria-hidden="true" style={{ '--path-icon': `url(${src})` }} />;
}
