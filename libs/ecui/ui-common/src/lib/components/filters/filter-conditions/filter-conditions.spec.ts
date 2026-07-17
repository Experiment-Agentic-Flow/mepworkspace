import { FilterConditionTypes } from './filter-condition';
import { FilterConditionTypeUtils } from './filter-condition-type-utils';
import { ContainCondition } from './contain-condition';
import { DateAfterCondition } from './date-after-condition';
import { DateBeforeCondition } from './date-before-condition';
import { DateIsCondition } from './date-is-condition';
import { EmptyCondition } from './empty-condition';
import { EndWithCondition } from './end-with-condition';
import { EqualCondition } from './equal-condition';
import { GreaterCondition } from './greater-condition';
import { GreaterEqualCondition } from './greater-equal-condition';
import { LessCondition } from './less-condition';
import { LessEqualCondition } from './less-equal-condition';
import { NoneCondition } from './none-condition';
import { NotBetweenCondition } from './not-between-condition';
import { NotContainCondition } from './not-contain-condition';
import { NotEmptyCondition } from './not-empty-condition';
import { NotEqualCondition } from './not-equal-condition';
import { StartWithCondition } from './start-with-condition';
import { BetweenCondition } from './between-condition';
import { IsTrueCondition } from './is-true-condition';
import { IsFalseCondition } from './is-false-condition';

describe('FilterCondition', () => {
  describe(NoneCondition.name, () => {
    it('should always evaluate to true regardless of the value', () => {
      const subject = new NoneCondition();
      expect(subject.type).toBe(FilterConditionTypes.None);
      expect(subject.eval('abc')).toBe(true);
      expect(subject.eval(null)).toBe(true);
      expect(subject.eval(undefined)).toBe(true);
    });
  });

  describe(EmptyCondition.name, () => {
    it('should evaluate to true when value is empty, null, or undefined and false when value has content', () => {
      const subject = new EmptyCondition();
      expect(subject.type).toBe(FilterConditionTypes.Empty);
      expect(subject.eval(undefined)).toBe(true);
      expect(subject.eval(null)).toBe(true);
      expect(subject.eval('')).toBe(true);
      expect(subject.eval('abc')).toBe(false);
    });
  });

  describe(NotEmptyCondition.name, () => {
    it('should evaluate to true when value has content and false when empty, null, or undefined', () => {
      const subject = new NotEmptyCondition();
      expect(subject.type).toBe(FilterConditionTypes.NotEmpty);
      expect(subject.eval(undefined)).toBe(false);
      expect(subject.eval(null)).toBe(false);
      expect(subject.eval('')).toBe(false);
      expect(subject.eval('abc')).toBe(true);
    });
  });

  describe(ContainCondition.name, () => {
    it('should evaluate to true when value contains the input string and false otherwise', () => {
      const subject = new ContainCondition();
      subject.input1 = 'b';

      expect(subject.type).toBe(FilterConditionTypes.Contain);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(undefined)).toBe(false);
      expect(subject.eval(null)).toBe(false);
      expect(subject.eval('')).toBe(false);
      expect(subject.eval('abc')).toBe(true);
      expect(subject.eval('def')).toBe(false);
    });

    it('should report hasInputs as false when input1 is empty string', () => {
      const subject = new ContainCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(NotContainCondition.name, () => {
    it('should evaluate to true when value does not contain the input string and false when it does', () => {
      const subject = new NotContainCondition();
      subject.input1 = 'b';

      expect(subject.type).toBe(FilterConditionTypes.NotContain);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(undefined)).toBe(true);
      expect(subject.eval(null)).toBe(true);
      expect(subject.eval('')).toBe(true);
      expect(subject.eval('def')).toBe(true);
      expect(subject.eval('abc')).toBe(false);
    });

    it('should report hasInputs as false when input1 is empty string', () => {
      const subject = new NotContainCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(StartWithCondition.name, () => {
    it('should evaluate to true when value starts with the input string and false otherwise', () => {
      const subject = new StartWithCondition();
      subject.input1 = 'a';

      expect(subject.type).toBe(FilterConditionTypes.StartWith);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(undefined)).toBe(false);
      expect(subject.eval(null)).toBe(false);
      expect(subject.eval('')).toBe(false);
      expect(subject.eval('def')).toBe(false);
      expect(subject.eval('abc')).toBe(true);
    });

    it('should report hasInputs as false when input1 is empty string', () => {
      const subject = new StartWithCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(EndWithCondition.name, () => {
    it('should evaluate to true when value ends with the input string and false otherwise', () => {
      const subject = new EndWithCondition();
      subject.input1 = 'c';

      expect(subject.type).toBe(FilterConditionTypes.EndWith);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(undefined)).toBe(false);
      expect(subject.eval(null)).toBe(false);
      expect(subject.eval('')).toBe(false);
      expect(subject.eval('def')).toBe(false);
      expect(subject.eval('abc')).toBe(true);
    });

    it('should report hasInputs as false when input1 is empty string', () => {
      const subject = new EndWithCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(DateIsCondition.name, () => {
    it('should evaluate to true when value date matches input date and false when dates differ', () => {
      const subject = new DateIsCondition();
      subject.input1 = new Date('2019-6-19');

      expect(subject.type).toBe(FilterConditionTypes.Equal);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(new Date('2019-6-19'))).toBe(true);
      expect(subject.eval(new Date('2019-6-18'))).toBe(false);
    });

    it('should report hasInputs as false when input1 is not set', () => {
      const subject = new DateIsCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(DateBeforeCondition.name, () => {
    it('should evaluate to true when value date is before the input date and false otherwise', () => {
      const subject = new DateBeforeCondition();
      subject.input1 = new Date('2019-6-19');

      expect(subject.type).toBe(FilterConditionTypes.Less);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(new Date('2019-6-18'))).toBe(true);
      expect(subject.eval(new Date('2019-6-20'))).toBe(false);
    });

    it('should report hasInputs as false when input1 is not set', () => {
      const subject = new DateBeforeCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(DateAfterCondition.name, () => {
    it('should evaluate to true when value date is after the input date and false otherwise', () => {
      const subject = new DateAfterCondition();
      subject.input1 = new Date('2019-6-19');

      expect(subject.type).toBe(FilterConditionTypes.Greater);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(new Date('2019-6-20'))).toBe(true);
      expect(subject.eval(new Date('2019-6-18'))).toBe(false);
    });

    it('should report hasInputs as false when input1 is not set', () => {
      const subject = new DateAfterCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(GreaterCondition.name, () => {
    it('should evaluate to true when value is strictly greater than input and false otherwise', () => {
      const subject = new GreaterCondition();
      subject.input1 = 1;

      expect(subject.type).toBe(FilterConditionTypes.Greater);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(2)).toBe(true);
      expect(subject.eval(1)).toBe(false);
      expect(subject.eval(0.5)).toBe(false);
    });

    it('should report hasInputs as false when input1 is not set', () => {
      const subject = new GreaterCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(GreaterEqualCondition.name, () => {
    it('should evaluate to true when value is greater than or equal to input and false when less', () => {
      const subject = new GreaterEqualCondition();
      subject.input1 = 1;

      expect(subject.type).toBe(FilterConditionTypes.GreaterEqual);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(2)).toBe(true);
      expect(subject.eval(1)).toBe(true);
      expect(subject.eval(0.5)).toBe(false);
    });

    it('should report hasInputs as false when input1 is not set', () => {
      const subject = new GreaterEqualCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(LessCondition.name, () => {
    it('should evaluate to true when value is strictly less than input and false otherwise', () => {
      const subject = new LessCondition();
      subject.input1 = 1;

      expect(subject.type).toBe(FilterConditionTypes.Less);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(2)).toBe(false);
      expect(subject.eval(1)).toBe(false);
      expect(subject.eval(0.5)).toBe(true);
    });

    it('should report hasInputs as false when input1 is not set', () => {
      const subject = new LessCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(LessEqualCondition.name, () => {
    it('should evaluate to true when value is less than or equal to input and false when greater', () => {
      const subject = new LessEqualCondition();
      subject.input1 = 1;

      expect(subject.type).toBe(FilterConditionTypes.LessEqual);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(2)).toBe(false);
      expect(subject.eval(1)).toBe(true);
      expect(subject.eval(0.5)).toBe(true);
    });

    it('should report hasInputs as false when input1 is not set', () => {
      const subject = new LessEqualCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(EqualCondition.name, () => {
    it('should evaluate to true when value is strictly equal to input and false otherwise', () => {
      const subject = new EqualCondition();
      subject.input1 = 1;

      expect(subject.type).toBe(FilterConditionTypes.Equal);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(2)).toBe(false);
      expect(subject.eval(1)).toBe(true);
      expect(subject.eval(0.5)).toBe(false);
    });

    it('should report hasInputs as false when input1 is not set', () => {
      const subject = new EqualCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(NotEqualCondition.name, () => {
    it('should evaluate to true when value is not equal to input and false when equal', () => {
      const subject = new NotEqualCondition();
      subject.input1 = 1;

      expect(subject.type).toBe(FilterConditionTypes.NotEqual);
      expect(subject.requireInput1).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(2)).toBe(true);
      expect(subject.eval(1)).toBe(false);
      expect(subject.eval(0.5)).toBe(true);
    });

    it('should report hasInputs as false when input1 is not set', () => {
      const subject = new NotEqualCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(BetweenCondition.name, () => {
    it('should evaluate to true when value is within the inclusive range of input1 and input2', () => {
      const subject = new BetweenCondition();
      subject.input1 = 0;
      subject.input2 = 2;

      expect(subject.type).toBe(FilterConditionTypes.Between);
      expect(subject.requireInput1).toBe(true);
      expect(subject.requireInput2).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(0)).toBe(true);
      expect(subject.eval(1)).toBe(true);
      expect(subject.eval(2)).toBe(true);
      expect(subject.eval(-1)).toBe(false);
      expect(subject.eval(2.5)).toBe(false);
    });

    it('should report hasInputs as false when inputs are not set', () => {
      const subject = new BetweenCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(NotBetweenCondition.name, () => {
    it('should evaluate to true when value is outside the range of input1 and input2', () => {
      const subject = new NotBetweenCondition();
      subject.input1 = 0;
      subject.input2 = 2;

      expect(subject.type).toBe(FilterConditionTypes.NotBetween);
      expect(subject.requireInput1).toBe(true);
      expect(subject.requireInput2).toBe(true);
      expect(subject.hasInputs).toBe(true);
      expect(subject.eval(1)).toBe(false);
      expect(subject.eval(0)).toBe(false);
      expect(subject.eval(2)).toBe(false);
      expect(subject.eval(-1)).toBe(true);
      expect(subject.eval(2.5)).toBe(true);
    });

    it('should report hasInputs as false when inputs are not set', () => {
      const subject = new NotBetweenCondition();
      expect(subject.hasInputs).toBe(false);
    });
  });

  describe(IsTrueCondition.name, () => {
    it('should evaluate to true when value is truthy and false when falsy', () => {
      const subject = new IsTrueCondition();

      expect(subject.type).toBe(FilterConditionTypes.IsTrue);
      expect(subject.eval(true)).toBe(true);
      expect(subject.eval(false)).toBe(false);
    });
  });

  describe(IsFalseCondition.name, () => {
    it('should evaluate to true when value is falsy and false when truthy', () => {
      const subject = new IsFalseCondition();

      expect(subject.type).toBe(FilterConditionTypes.IsFalse);
      expect(subject.eval(false)).toBe(true);
      expect(subject.eval(true)).toBe(false);
    });
  });

  describe('FilterConditionTypeUtils.filterConditionInfos', () => {
    it('should contain a defined FilterConditionInfo with a working factory for each registered condition type', () => {
      const infos = FilterConditionTypeUtils.filterConditionInfos;
      const keys = Object.keys(infos);

      expect(keys.length).toBeGreaterThan(0);

      keys.forEach((key) => {
        const fci = infos[key];
        expect(fci).toBeDefined();
        expect(fci.text).toBeTruthy();
        expect(typeof fci.factory).toBe('function');

        const cond = fci.factory();
        expect(cond).toBeDefined();
        expect(cond.hasInputs).toBe(false);
      });
    });
  });
});
