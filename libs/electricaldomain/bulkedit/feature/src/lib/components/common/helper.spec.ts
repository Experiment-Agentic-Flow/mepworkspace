import {
  createCalculatedNumericFilterExpression,
  createLookupFilterExpression,
  createNumericFilterExpression,
} from './helper';

describe('helper', () => {
  describe('createNumericFilterExpression', () => {
    let subject: any;
    let mockContext: any;

    beforeEach(() => {
      jest.resetAllMocks();
      mockContext = {
        defaultCalculateFilterExpression: jest.fn((value, operation, target) => [
          'field',
          operation ?? '=',
          value,
        ]),
      };
      subject = createNumericFilterExpression('testField').bind(mockContext);
    });

    describe('target parameter handling', () => {
      it('should delegate to defaultCalculateFilterExpression when target is headerFilter', () => {
        const result = subject(100, '=', 'headerFilter');

        expect(mockContext.defaultCalculateFilterExpression).toHaveBeenCalledWith(100, '=', 'headerFilter');
        expect(result).toEqual(['field', '=', 100]);
      });

      it('should delegate to defaultCalculateFilterExpression when target is search', () => {
        const result = subject(100, '=', 'search');

        expect(mockContext.defaultCalculateFilterExpression).toHaveBeenCalledWith(100, '=', 'search');
        expect(result).toEqual(['field', '=', 100]);
      });

      it('should handle missing defaultCalculateFilterExpression gracefully when target is not filterRow', () => {
        const contextWithoutDefault = { defaultCalculateFilterExpression: undefined };
        const subjectNoDefault = createNumericFilterExpression('testField').bind(contextWithoutDefault);

        const result = subjectNoDefault(100, '=', 'headerFilter');

        expect(result).toBeUndefined();
      });
    });

    describe('filterRow target behavior', () => {
      it('should return null when filterValue is null', () => {
        const result = subject(null, '=', 'filterRow');

        expect(result).toBeNull();
      });

      it('should return null when filterValue is empty string', () => {
        const result = subject('', '=', 'filterRow');

        expect(result).toBeNull();
      });

      it('should return null when filterValue is undefined', () => {
        const result = subject(undefined, '=', 'filterRow');

        expect(result).toBeNull();
      });

      it('should create a between expression when selectedFilterOperation is between with array', () => {
        const result = subject([10, 20], 'between', 'filterRow');

        expect(result).toEqual([['testField', '>=', 10], 'and', ['testField', '<=', 20]]);
      });

      it('should create a between expression with scalar value converted to range', () => {
        const result = subject(15, 'between', 'filterRow');

        expect(result).toEqual([['testField', '>=', 15], 'and', ['testField', '<=', 15]]);
      });

      it('should create an equality expression when selectedFilterOperation is null', () => {
        const result = subject(100, null, 'filterRow');

        expect(result).toEqual(['testField', '=', 100]);
      });

      it('should create an expression with specified operation', () => {
        const result = subject(50, '>', 'filterRow');

        expect(result).toEqual(['testField', '>', 50]);
      });

      it('should create an expression with less-than operation', () => {
        const result = subject(75, '<', 'filterRow');

        expect(result).toEqual(['testField', '<', 75]);
      });
    });
  });

  describe('createCalculatedNumericFilterExpression', () => {
    let subject: any;
    const valueResolver = jest.fn();

    beforeEach(() => {
      jest.resetAllMocks();
      valueResolver.mockReturnValue(100);
      subject = createCalculatedNumericFilterExpression(valueResolver);
    });

    it('should return null when filterValue is null', () => {
      const result = subject(null, '=');

      expect(result).toBeNull();
    });

    it('should return null when filterValue is empty string', () => {
      const result = subject('', '=');

      expect(result).toBeNull();
    });

    it('should return null when filterValue is undefined', () => {
      const result = subject(undefined, '=');

      expect(result).toBeNull();
    });

    describe('between operation', () => {
      it('should evaluate rows within range when operation is between with array', () => {
        const predicate = subject([90, 110], 'between');

        expect(predicate({ id: 1 })).toBe(true);
        expect(valueResolver).toHaveBeenCalledWith({ id: 1 });
      });

      it('should evaluate rows outside range when operation is between with array', () => {
        const predicate = subject([50, 90], 'between');

        expect(predicate({ id: 1 })).toBe(false);
      });

      it('should treat scalar value as exact boundary in between operation', () => {
        const predicate = subject(100, 'between');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should return false when valueResolver returns null for between operation', () => {
        valueResolver.mockReturnValue(null);
        const predicate = subject([90, 110], 'between');

        expect(predicate({ id: 1 })).toBe(false);
      });
    });

    describe('comparison operations', () => {
      it('should evaluate less-than operator correctly', () => {
        const predicate = subject(150, '<');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should evaluate less-than operator as false when equal', () => {
        const predicate = subject(100, '<');

        expect(predicate({ id: 1 })).toBe(false);
      });

      it('should evaluate less-than-or-equal operator correctly', () => {
        const predicate = subject(100, '<=');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should evaluate greater-than operator correctly', () => {
        const predicate = subject(50, '>');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should evaluate greater-than-or-equal operator correctly', () => {
        const predicate = subject(100, '>=');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should evaluate not-equal operator correctly', () => {
        const predicate = subject(99, '<>');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should evaluate not-equal operator as false when equal', () => {
        const predicate = subject(100, '<>');

        expect(predicate({ id: 1 })).toBe(false);
      });

      it('should default to equality when operation is null', () => {
        const predicate = subject(100, null);

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should default to equality for unknown operation', () => {
        const predicate = subject(100, 'unknown');

        expect(predicate({ id: 1 })).toBe(true);
      });
    });

    describe('null value handling in predicates', () => {
      it('should return false when valueResolver returns null for less-than', () => {
        valueResolver.mockReturnValue(null);
        const predicate = subject(100, '<');

        expect(predicate({ id: 1 })).toBe(false);
      });

      it('should return false when valueResolver returns null for greater-than', () => {
        valueResolver.mockReturnValue(null);
        const predicate = subject(100, '>');

        expect(predicate({ id: 1 })).toBe(false);
      });

      it('should return false when valueResolver returns null for equality', () => {
        valueResolver.mockReturnValue(null);
        const predicate = subject(100, '=');

        expect(predicate({ id: 1 })).toBe(false);
      });
    });
  });

  describe('createLookupFilterExpression', () => {
    let subject: any;
    let mockContext: any;
    const displayResolver = jest.fn();

    beforeEach(() => {
      jest.resetAllMocks();
      displayResolver.mockReturnValue('Display Text');
      mockContext = {
        defaultCalculateFilterExpression: jest.fn((value, operation, target) => [
          'field',
          operation ?? '=',
          value,
        ]),
      };
      subject = createLookupFilterExpression(displayResolver).bind(mockContext);
    });

    describe('target parameter handling', () => {
      it('should delegate to defaultCalculateFilterExpression when target is headerFilter', () => {
        const result = subject('123', '=', 'headerFilter');

        expect(mockContext.defaultCalculateFilterExpression).toHaveBeenCalledWith('123', '=', 'headerFilter');
        expect(result).toEqual(['field', '=', '123']);
      });

      it('should delegate to defaultCalculateFilterExpression when target is search', () => {
        const result = subject('123', '=', 'search');

        expect(mockContext.defaultCalculateFilterExpression).toHaveBeenCalledWith('123', '=', 'search');
        expect(result).toEqual(['field', '=', '123']);
      });

      it('should handle missing defaultCalculateFilterExpression gracefully', () => {
        const contextWithoutDefault = { defaultCalculateFilterExpression: undefined };
        const subjectNoDefault = createLookupFilterExpression(displayResolver).bind(contextWithoutDefault);

        const result = subjectNoDefault('123', '=', 'headerFilter');

        expect(result).toBeUndefined();
      });
    });

    describe('filterRow target behavior', () => {
      it('should return undefined when filterValue is null', () => {
        const result = subject(null, '=', 'filterRow');

        expect(result).toBeUndefined();
      });

      it('should return undefined when filterValue is empty string', () => {
        const result = subject('', '=', 'filterRow');

        expect(result).toBeUndefined();
      });

      it('should return undefined when filterValue is whitespace only', () => {
        const result = subject('   ', '=', 'filterRow');

        expect(result).toBeUndefined();
      });

      it('should return a predicate function for non-empty filter value', () => {
        const result = subject('test', '=', 'filterRow');

        expect(typeof result).toBe('function');
      });

      it('should filter rows matching display text case-insensitively', () => {
        displayResolver.mockReturnValue('Display Text');
        const predicate = subject('display', '=', 'filterRow');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should filter rows with partial text match', () => {
        displayResolver.mockReturnValue('Display Text');
        const predicate = subject('play', '=', 'filterRow');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should not match rows with non-matching display text', () => {
        displayResolver.mockReturnValue('Other Text');
        const predicate = subject('nomatch', '=', 'filterRow');

        expect(predicate({ id: 1 })).toBe(false);
      });

      it('should handle null display value gracefully', () => {
        displayResolver.mockReturnValue(null);
        const predicate = subject('test', '=', 'filterRow');

        expect(predicate({ id: 1 })).toBe(false);
      });

      it('should handle undefined display value gracefully', () => {
        displayResolver.mockReturnValue(undefined);
        const predicate = subject('test', '=', 'filterRow');

        expect(predicate({ id: 1 })).toBe(false);
      });

      it('should convert non-string display values to string', () => {
        displayResolver.mockReturnValue(123);
        const predicate = subject('123', '=', 'filterRow');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should handle numeric filter values by converting to string', () => {
        displayResolver.mockReturnValue('Display 456');
        const predicate = subject(456, '=', 'filterRow');

        expect(predicate({ id: 1 })).toBe(true);
      });

      it('should trim and normalize filter value whitespace', () => {
        displayResolver.mockReturnValue('Display Text');
        const predicate = subject('  display  ', '=', 'filterRow');

        expect(predicate({ id: 1 })).toBe(true);
      });
    });
  });
});
