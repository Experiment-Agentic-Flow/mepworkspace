import { createNetPriceRangeValidator } from './cell-validator.util';

describe('cell-validator.util', () => {
  describe('createNetPriceRangeValidator', () => {
    let messageMock: jest.Mock;

    beforeEach(() => {
      jest.resetAllMocks();
      messageMock = jest.fn().mockReturnValue('translated message');
    });

    const setupValidator = (shouldSkip?: (data: unknown) => boolean) => {
      const validator = createNetPriceRangeValidator({
        message: messageMock,
        shouldSkip,
      });

      return { validator };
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
      const { validator } = setupValidator();
      const rule = { message: '' };

      const result = validator({ value: 41, data: { unitPrice: 4 }, rule } as any);

      expect(result).toBe(false);
      expect(messageMock).toHaveBeenCalledWith([40]);
      expect(rule.message).toBe('translated message');
    });

    it('should return true when shouldSkip returns true', () => {
      const { validator } = setupValidator((data) => (data as { isDesignation?: boolean })?.isDesignation === true);

      const result = validator({
        value: 100,
        data: { unitPrice: 4, isDesignation: true },
        rule: { message: '' },
      } as any);

      expect(result).toBe(true);
      expect(messageMock).not.toHaveBeenCalled();
    });

    it('should use custom getUnitPrice to resolve unit price from nested data', () => {
      const validator = createNetPriceRangeValidator(
        { message: messageMock },
        (data: any) => data?.itemProps?.unitPrice
      );
      const rule = { message: '' };

      const result = validator({ value: 41, data: { itemProps: { unitPrice: 4 } }, rule } as any);

      expect(result).toBe(false);
      expect(messageMock).toHaveBeenCalledWith([40]);
      expect(rule.message).toBe('translated message');
    });

    it('should skip validation when custom getUnitPrice returns zero', () => {
      const validator = createNetPriceRangeValidator(
        { message: messageMock },
        (data: any) => data?.itemProps?.unitPrice
      );

      const result = validator({ value: 41, data: { itemProps: { unitPrice: 0 } }, rule: { message: '' } } as any);

      expect(result).toBe(true);
      expect(messageMock).not.toHaveBeenCalled();
    });
  });
});
