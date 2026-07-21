import { ValidationCallbackData } from 'devextreme-angular/common';

export interface ValidatorOptions {
  message: (args: any[]) => string;
  shouldSkip?: (data: unknown) => boolean;
}

const getMaxNetPrice = (unitPrice: number): number => unitPrice * 10;

export function createNetPriceRangeValidator(
  options: ValidatorOptions,
  unitPrice?: (data: unknown) => number | undefined
) {
  return (event: ValidationCallbackData): boolean => {
    const unitPriceValue = unitPrice?.(event.data) ?? event.data?.unitPrice;
    if (event.value == null || (unitPriceValue ?? 0) <= 0 || options.shouldSkip?.(event.data)) {
      return true;
    }

    const maxNetPrice = getMaxNetPrice(unitPriceValue);
    if (event.value > maxNetPrice) {
      event.rule.message = options.message([maxNetPrice]);
      return false;
    }
    return true;
  };
}
