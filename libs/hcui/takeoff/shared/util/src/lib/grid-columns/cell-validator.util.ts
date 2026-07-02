import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { TranslocoService } from '@jsverse/transloco';
import { ValidationCallbackData } from 'devextreme-angular/common';

export interface NetPriceValidatorOptions {
  translocoService: TranslocoService;
  translocoLocaleService: TranslocoLocaleService;
  translationKey: string;
  shouldSkip?: (data: unknown) => boolean;
}

const getMaxNetPrice = (unitPrice: number): number => unitPrice * 10;

export function createNetPriceRangeValidator(options: NetPriceValidatorOptions) {
  return (event: ValidationCallbackData): boolean => {
    if (event.value == null || (event.data?.unitPrice ?? 0) <= 0) {
      return true;
    }

    if (options.shouldSkip?.(event.data)) {
      return true;
    }

    const maxNetPrice = getMaxNetPrice(event.data?.unitPrice);
    const localizedMax = options.translocoLocaleService.localizeNumber(maxNetPrice, 'decimal', undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    event.rule.message = options.translocoService.translate(options.translationKey, {
      maxNetPrice: localizedMax,
    });

    return event.value <= maxNetPrice;
  };
}
