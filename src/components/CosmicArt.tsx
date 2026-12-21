import lunas672 from '../assets/aha/lunas-672.avif';
import lunas from '../assets/aha/lunas.avif';

/*
 * Ancho al que se pinta (styles.css): el de la tarjeta, de unos 620px con dos columnas y casi el de la ventana con
 * una; en móvil, algo más que la tarjeta.
 */
const ART_SIZES = '(width <= 560px) 112vw, (width < 1180px) 100vw, 620px';

/**
 * Ilustración de fondo del Resumen en Cosmic Aha, con el personaje a la derecha y un cielo casi transparente a la
 * izquierda, donde van las cifras: deja ver el fondo de la tarjeta, así que vale para claro y oscuro. Decorativa.
 * En AVIF: en WebP, su transparencia pesaba 464 kB, y comprimida más, el cielo se partía en manchas (AVIF, 99 kB).
 */
export function CosmicArt() {
  return (
    <img
      className="hero-art hero-art-cosmic"
      src={lunas}
      srcSet={`${lunas672} 672w, ${lunas} 1344w`}
      sizes={ART_SIZES}
      alt=""
      aria-hidden="true"
      draggable={false}
      width={1344}
      height={756}
    />
  );
}
