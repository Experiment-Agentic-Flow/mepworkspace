import { createNetPriceRangeValidator } from './cell-validator.util';

describe('cell-validator.util', () => {
  describe('createNetPriceRangeValidator', () => {
    const setupValidator = () => {
      const translocoService = { translate: jest.fn().mockReturnValue('translated message') } as any;
      const translocoLocaleService = { localizeNumber: jest.fn().mockReturnValue('40.00') } as any;

      const validator = createNetPriceRangeValidator({
        translocoService,
        translocoLocaleService,
        translationKey: 'test.netPriceDiscountMultiplierRange',
      });

      return { validator, translocoService, translocoLocaleService };
    };

    it('should return true when value is null', () => {
      const { validator } = setupValidator();

      const result = validator({ value: null, data: { unitPrice: 10 }, rule: { message: '' } } as any);

      expect(result).toBe(true);
    });

    it('should return true when unitPrice is zero', () => {
      const { validator } = setupValidator();

      const result = validator({ value: 50, data: { unitPrice: 0 }, rule: { message: '' } } as any);

      expect(result).toBe(true);
    });

    it('should return true when unitPrice is negative', () => {
      const { validator } = setupValidator();

      const result = validator({ value: 50, data: { unitPrice: -5 }, rule: { message: '' } } as any);

      expect(result).toBe(true);
    });

    it('should return true when unitPrice is undefined', () => {
      const { validator } = setupValidator();

      const result = validator({ value: 50, data: {}, rule: { message: '' } } as any);

      expect(result).toBe(true);
    });

    it('should return true when value is within the discount multiplier range', () => {
      const { validator } = setupValidator();

      const result = validator({ value: 39, data: { unitPrice: 4 }, rule: { message: '' } } as any);

      expect(result).toBe(true);
    });

    it('should return true when value equals the max net price', () => {
      const { validator } = setupValidator();

      const result = validator({ value: 40, data: { unitPrice: 4 }, rule: { message: '' } } as any);

      expect(result).toBe(true);
    });

    it('should return false when value exceeds the discount multiplier range', () => {
      const { validator, translocoService, translocoLocaleService } = setupValidator();
      const rule = { message: '' };

      const result = validator({ value: 41, data: { unitPrice: 4 }, rule } as any);

      expect(result).toBe(false);
      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(40, 'decimal', undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      expect(translocoService.translate).toHaveBeenCalledWith('test.netPriceDiscountMultiplierRange', {
        maxNetPrice: '40.00',
      });
      expect(rule.message).toBe('translated message');
    });

    it('should return true when shouldSkip returns true', () => {
      const translocoService = { translate: jest.fn() } as any;
      const translocoLocaleService = { localizeNumber: jest.fn() } as any;

      const validator = createNetPriceRangeValidator({
        translocoService,
        translocoLocaleService,
        translationKey: 'test.key',
        shouldSkip: (data) => data?.isDesignation === true,
      });

      const result = validator({ value: 100, data: { unitPrice: 4, isDesignation: true }, rule: { message: '' } } as any);

      expect(result).toBe(true);
    });
  });
});
