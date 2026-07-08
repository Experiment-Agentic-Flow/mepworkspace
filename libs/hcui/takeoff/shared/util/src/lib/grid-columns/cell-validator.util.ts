import { ValidationCallbackData } from 'devextreme-angular/common';

export interface ValidatorOptions {
  message: (args: any[]) => string;
  shouldSkip?: (data: unknown) => boolean;
}

const getMaxNetPrice = (unitPrice: number): number => unitPrice * 10;

export function createNetPriceRangeValidator(options: ValidatorOptions) {
  return (event: ValidationCallbackData): boolean => {
    if (event.value == null || (event.data?.unitPrice ?? 0) <= 0 || options.shouldSkip?.(event.data)) {
      return true;
    }

    const maxNetPrice = getMaxNetPrice(event.data?.unitPrice);
    if (event.value > maxNetPrice) {
      event.rule.message = options.message([maxNetPrice]);
      return false;
    }
    return true;
  };
}
