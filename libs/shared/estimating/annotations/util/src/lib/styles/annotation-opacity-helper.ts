import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';

/**
 * @returns opacity in range 0-1 (0 => fully transparent, 1 => fully opaque)
 */
export function getStyleOpacity(style: Style): number {
  // from range 0-100 to range 1-0. (e.g. transparency 25 => opacity 0.75)
  return 1 - (style.transparency || 0) / 100;
}
