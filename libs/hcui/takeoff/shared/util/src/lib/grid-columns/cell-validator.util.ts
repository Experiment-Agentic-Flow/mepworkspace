import { ValidationCallbackData } from 'devextreme-angular/common';

export interface ValidatorOptions {
  message: (args: any[]) => string;
  shouldSkip?: (data: unknown) => boolean;
  getUnitPrice?: (data: unknown) => number;
}

const getMaxNetPrice = (unitPrice: number): number => unitPrice * 10;
const defaultGetUnitPrice = (data: any): number => data?.unitPrice;

export function createNetPriceRangeValidator(options: ValidatorOptions) {
  const resolveUnitPrice = options.getUnitPrice ?? defaultGetUnitPrice;

  return (event: ValidationCallbackData): boolean => {
    const unitPrice = resolveUnitPrice(event.data);
    if (event.value == null || (unitPrice ?? 0) <= 0 || options.shouldSkip?.(event.data)) {
      return true;
    }

    const maxNetPrice = getMaxNetPrice(unitPrice);
    if (event.value > maxNetPrice) {
      event.rule.message = options.message([maxNetPrice]);
      return false;
    }
    return true;
  };
}
