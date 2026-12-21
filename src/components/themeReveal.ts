import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { reducedMotion } from './motion';

/**
 * Lo que tarda el círculo en cubrir la página (ms). Mientras, la página no recibe clics (tampoco con pointer-events:
 * none en ::view-transition, probado): mejor corto.
 */
const REVEAL_MS = 600;
/** Sale ya a buena velocidad y frena al final: con una curva que arranca despacio, el clic parecía llegar tarde. */
const REVEAL_EASING = 'cubic-bezier(0.3, 0.3, 0.3, 1)';
/** Lo más que se espera a la ilustración y a las letras del tema nuevo antes de descubrirlo (ms): la página está quieta. */
const READY_MS = 300;

/** El tema nuevo, listo para verse: su ilustración y sus letras se descargan la primera vez que se elige. */
async function themeReady() {
  // Con la página ya maquetada: hasta entonces, el navegador no pide las letras nuevas.
  document.body.getBoundingClientRect();
  const art = document.querySelector<HTMLImageElement>('.hero-art');
  const loaded = Promise.allSettled([document.fonts.ready, art?.decode()]);
  await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, READY_MS))]);
}

/**
 * Cambia el tema (o el modo) descubriéndolo con un círculo que crece desde donde se ha pulsado, con una View
 * Transition: el navegador hace una foto de la página de antes y la de ahora la va tapando. Con el teclado, el clic no
 * trae posición, y el centro es el del botón. Sin movimiento o sin esa API, cambia de golpe.
 */
export function revealTheme(e: MouseEvent<HTMLElement>, update: () => void) {
  if (reducedMotion() || !document.startViewTransition) {
    update();
    return;
  }
  const button = e.currentTarget.getBoundingClientRect();
  const fromKeyboard = e.detail === 0;
  const x = fromKeyboard ? button.left + button.width / 2 : e.clientX;
  const y = fromKeyboard ? button.top + button.height / 2 : e.clientY;
  // Hasta la esquina más lejana.
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(() => {
    // Ya, y no en el próximo render: la foto de después se hace al terminar esta función.
    flushSync(update);
    return themeReady();
  });
  transition.ready.then(
    () =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: REVEAL_MS, easing: REVEAL_EASING, pseudoElement: '::view-transition-new(root)' },
      ),
    // Otra transición la ha cortado (o la pestaña está oculta): el tema ya ha cambiado igual.
    () => {},
  );
}
