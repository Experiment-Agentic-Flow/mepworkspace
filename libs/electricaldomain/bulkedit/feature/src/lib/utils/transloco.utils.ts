import { TranslocoService } from '@jsverse/transloco';

/**
 * Utility function to get translated column captions with a fallback value
 */
export function getTranslatedColumnCaption(
  translocoService: TranslocoService,
  unscopedKey: string,
  fallbackValue: string
): string {
  const translationKey = `bulkedit.${unscopedKey}`;
  const translation = translocoService.translate(translationKey);
  if (translation === translationKey) {
    return fallbackValue;
  }
  return translation;
}
