import { AllowanceType } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { getTotalLengthColumn } from './bulkedit-designallowance-helper';

describe('bulkedit-designallowance-helper', () => {
  let translocoServiceMock: TranslocoService;

  beforeEach(() => {
    jest.resetAllMocks();
    translocoServiceMock = {
      translate: jest.fn((key: string) => key),
    } as unknown as TranslocoService;
  });

  const createExpression = (filterValue: any, operation: string | null = null) => {
    const column = getTotalLengthColumn(translocoServiceMock);
    const calculateFilterExpression = column.calculateFilterExpression as
      | ((value: any, selectedOperation: string | null, target?: string) => ((rowData: any) => boolean) | null)
      | undefined;

    return calculateFilterExpression?.(filterValue, operation) ?? null;
  };

  it('should return null when filter value is null', () => {
    const expression = createExpression(null, '=');

    expect(expression).toBeNull();
  });

  it('should return null when filter value is an empty string', () => {
    const expression = createExpression('', '=');

    expect(expression).toBeNull();
  });

  it('should evaluate rows within between range when operation is between', () => {
    const expression = createExpression([110, 121], 'between');

    expect(expression).not.toBeNull();
    expect(
      expression?.({
        length: 100,
        designAllowance: {
          shouldOverrideDesignAllowance: true,
          overrideDesignAllowance: 20,
          overrideDesignAllowanceType: AllowanceType.Percentage,
        },
      })
    ).toBe(true);
    expect(
      expression?.({
        length: 100,
        designAllowance: {
          shouldOverrideDesignAllowance: true,
          overrideDesignAllowance: 25,
          overrideDesignAllowanceType: AllowanceType.Percentage,
        },
      })
    ).toBe(false);
  });

  it('should fallback to exact value boundaries when between filter value is a scalar', () => {
    const expression = createExpression(120, 'between');

    expect(expression).not.toBeNull();
    expect(
      expression?.({
        length: 100,
        designAllowance: {
          shouldOverrideDesignAllowance: true,
          overrideDesignAllowance: 20,
          overrideDesignAllowanceType: AllowanceType.Percentage,
        },
      })
    ).toBe(true);
    expect(
      expression?.({
        length: 100,
        designAllowance: {
          shouldOverrideDesignAllowance: true,
          overrideDesignAllowance: 21,
          overrideDesignAllowanceType: AllowanceType.Percentage,
        },
      })
    ).toBe(false);
  });

  it('should apply comparison operators when total length can be calculated', () => {
    const lessThanExpression = createExpression(130, '<');
    const lessThanOrEqualExpression = createExpression(125, '<=');
    const greaterThanExpression = createExpression(120, '>');
    const greaterThanOrEqualExpression = createExpression(125, '>=');
    const notEqualExpression = createExpression(126, '<>');
    const equalExpression = createExpression(125, null);

    const row = {
      length: 100,
      designAllowance: {
        shouldOverrideDesignAllowance: true,
        overrideDesignAllowance: 25,
        overrideDesignAllowanceType: AllowanceType.Percentage,
      },
    };

    expect(lessThanExpression?.(row)).toBe(true);
    expect(lessThanOrEqualExpression?.(row)).toBe(true);
    expect(greaterThanExpression?.(row)).toBe(true);
    expect(greaterThanOrEqualExpression?.(row)).toBe(true);
    expect(notEqualExpression?.(row)).toBe(true);
    expect(equalExpression?.(row)).toBe(true);
  });

  it('should return false when total length cannot be calculated', () => {
    const expression = createExpression(100, '>');

    expect(expression).not.toBeNull();
    expect(
      expression?.({
        length: 100,
        designAllowance: null,
      })
    ).toBe(false);
    expect(
      expression?.({
        designAllowance: {
          shouldOverrideDesignAllowance: false,
        },
      })
    ).toBe(false);
  });

  it('should use override length when override type is meters', () => {
    const expression = createExpression(110, '=');

    expect(expression).not.toBeNull();
    expect(
      expression?.({
        length: 100,
        designAllowance: {
          shouldOverrideDesignAllowance: true,
          overrideDesignAllowance: 10,
          overrideDesignAllowanceType: AllowanceType.Meters,
        },
      })
    ).toBe(true);
  });

  it('should use base length when design allowance override is disabled', () => {
    const expression = createExpression(100, '=');

    expect(expression).not.toBeNull();
    expect(
      expression?.({
        length: 100,
        designAllowance: {
          shouldOverrideDesignAllowance: false,
          overrideDesignAllowance: 10,
          overrideDesignAllowanceType: AllowanceType.Meters,
        },
      })
    ).toBe(true);
  });

  describe('zero-length cable handling', () => {
    it('should treat length === 0 as valid data (not missing)', () => {
      const expression = createExpression(0, '=');

      expect(expression).not.toBeNull();
      expect(
        expression?.({
          length: 0,
          designAllowance: {
            shouldOverrideDesignAllowance: false,
          },
        })
      ).toBe(true);
    });

    it('should display zero-length cable with no override', () => {
      const { calculateDisplayValue } = getTotalLengthColumn(translocoServiceMock);

      const result = calculateDisplayValue?.({
        length: 0,
        designAllowance: {
          shouldOverrideDesignAllowance: false,
        },
      });

      expect(result).toBe('0');
    });

    it('should calculate zero-length with percentage override', () => {
      const expression = createExpression(10, '=');

      expect(
        expression?.({
          length: 0,
          designAllowance: {
            shouldOverrideDesignAllowance: true,
            overrideDesignAllowance: 100,
            overrideDesignAllowanceType: AllowanceType.Percentage,
          },
        })
      ).toBe(false); // 0 + (0 * 100) / 100 = 0, not 10
    });

    it('should add meter allowance to zero-length cable', () => {
      const expression = createExpression(5, '=');

      expect(
        expression?.({
          length: 0,
          designAllowance: {
            shouldOverrideDesignAllowance: true,
            overrideDesignAllowance: 5,
            overrideDesignAllowanceType: AllowanceType.Meters,
          },
        })
      ).toBe(true); // 0 + 5 = 5
    });

    it('should filter zero-length cables with less-than operation', () => {
      const expression = createExpression(1, '<');

      expect(
        expression?.({
          length: 0,
          designAllowance: {
            shouldOverrideDesignAllowance: false,
          },
        })
      ).toBe(true); // 0 < 1
    });
  });
});
