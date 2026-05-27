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

// Top-level grouping for all filter condition classes
describe('FilterCondition', () => {

  describe(NoneCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new NoneCondition();
        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.None);
        expect(subject.eval("abc")).toBeTruthy();
      });
    });
  });

  // Texts
  describe(EmptyCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new EmptyCondition();
        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.Empty);
        expect(subject.eval(undefined)).toBeTruthy();
        expect(subject.eval(null)).toBeTruthy();
        expect(subject.eval("")).toBeTruthy();
        expect(subject.eval("abc")).toBeFalsy();
      });
    });
  });

  describe(NotEmptyCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new NotEmptyCondition();
        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.NotEmpty);
        expect(subject.eval(undefined)).toBeFalsy();
        expect(subject.eval(null)).toBeFalsy();
        expect(subject.eval("")).toBeFalsy();
        expect(subject.eval("abc")).toBeTruthy();
      });
    });
  });

  describe(ContainCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new ContainCondition();
        subject.input1 = "b";

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.Contain);
        expect(subject.eval(undefined)).toBeFalsy();
        expect(subject.eval(null)).toBeFalsy();
        expect(subject.eval("")).toBeFalsy();
        expect(subject.eval("abc")).toBeTruthy();
      });
    });
  });

  describe(NotContainCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new NotContainCondition();
        subject.input1 = "b";

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.NotContain);
        expect(subject.eval(undefined)).toBeTruthy();
        expect(subject.eval(null)).toBeTruthy();
        expect(subject.eval("")).toBeTruthy();
        expect(subject.eval("def")).toBeTruthy();
        expect(subject.eval("abc")).toBeFalsy();
      });
    });
  });

  describe(StartWithCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new StartWithCondition();
        subject.input1 = "a";

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.StartWith);
        expect(subject.eval(undefined)).toBeFalsy();
        expect(subject.eval(null)).toBeFalsy();
        expect(subject.eval("")).toBeFalsy();
        expect(subject.eval("def")).toBeFalsy();
        expect(subject.eval("abc")).toBeTruthy();
      });
    });
  });

  describe(EndWithCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new EndWithCondition();
        subject.input1 = "c";

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.EndWith);
        expect(subject.eval(undefined)).toBeFalsy();
        expect(subject.eval(null)).toBeFalsy();
        expect(subject.eval("")).toBeFalsy();
        expect(subject.eval("def")).toBeFalsy();
        expect(subject.eval("abc")).toBeTruthy();
      });
    });
  });

  // Dates
  describe(DateIsCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new DateIsCondition();
        subject.input1 = new Date('2019-6-19');

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.Equal);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(new Date('2019-6-19'))).toBeTruthy();
        expect(subject.eval(new Date('2019-6-18'))).toBeFalsy();
      });
    });
  });

  describe(DateBeforeCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new DateBeforeCondition();
        subject.input1 = new Date('2019-6-19');

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.Less);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(new Date('2019-6-18'))).toBeTruthy();
        expect(subject.eval(new Date('2019-6-20'))).toBeFalsy();
      });
    });
  });

  describe(DateAfterCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new DateAfterCondition();
        subject.input1 = new Date('2019-6-19');

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.Greater);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(new Date('2019-6-20'))).toBeTruthy();
        expect(subject.eval(new Date('2019-6-18'))).toBeFalsy();
      });
    });
  });

  // Numbers
  describe(GreaterCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new GreaterCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.Greater);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeTruthy();
        expect(subject.eval(1)).toBeFalsy();
        expect(subject.eval(0.5)).toBeFalsy();
      });
    });
  });

  describe(GreaterEqualCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new GreaterEqualCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.GreaterEqual);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeTruthy();
        expect(subject.eval(1)).toBeTruthy();
        expect(subject.eval(0.5)).toBeFalsy();
      });
    });
  });

  describe(LessCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new LessCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.Less);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeFalsy();
        expect(subject.eval(1)).toBeFalsy();
        expect(subject.eval(0.5)).toBeTruthy();
      });
    });
  });

  describe(LessEqualCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new LessEqualCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.LessEqual);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeFalsy();
        expect(subject.eval(1)).toBeTruthy();
        expect(subject.eval(0.5)).toBeTruthy();
      });
    });
  });

  describe(EqualCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new EqualCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.Equal);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeFalsy();
        expect(subject.eval(1)).toBeTruthy();
        expect(subject.eval(0.5)).toBeFalsy();
      });
    });
  });

  describe(NotEqualCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new NotEqualCondition();
        subject.input1 = 1;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.NotEqual);
        expect(subject.requireInput1).toBeTruthy();

        expect(subject.eval(2)).toBeTruthy();
        expect(subject.eval(1)).toBeFalsy();
        expect(subject.eval(0.5)).toBeTruthy();
      });
    });
  });

  describe(BetweenCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new BetweenCondition();
        subject.input1 = 0;
        subject.input2 = 2;

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.Between);
        expect(subject.requireInput1).toBeTruthy();
        expect(subject.requireInput2).toBeTruthy();
        expect(subject.hasInputs).toBeTruthy();

        expect(subject.eval(1)).toBeTruthy();
        expect(subject.eval(-1)).toBeFalsy();
        expect(subject.eval(2.5)).toBeFalsy();
      });
    });
  });

  describe(NotBetweenCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new NotBetweenCondition();
        subject.input1 = 0;
        subject.input2 = 2

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.NotBetween);
        expect(subject.requireInput1).toBeTruthy();
        expect(subject.requireInput2).toBeTruthy();
        expect(subject.hasInputs).toBeTruthy();

        expect(subject.eval(1)).toBeFalsy();
        expect(subject.eval(-1)).toBeTruthy();
        expect(subject.eval(2.5)).toBeTruthy();
      });
    });
  });

  describe('filterConditionInfos', () => {
    it('should factory conditions', () => {
      const infos = FilterConditionTypeUtils.filterConditionInfos;
      Object.keys(infos).forEach(key => {
        const fci = infos[key];
        expect(fci).toBeDefined();

        const cond = fci.factory();
        expect(cond).toBeDefined();
        expect(cond.hasInputs).toBeFalsy();
      });
    });
  });

  describe(IsTrueCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new IsTrueCondition();

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.IsTrue);

        expect(subject.eval(true)).toBeTruthy();
        expect(subject.eval(false)).toBeFalsy();
      });
    });
  });

  describe(IsFalseCondition.name, () => {
    describe('eval', () => {
      it("should work", () => {
        const subject = new IsFalseCondition();

        expect(subject).toBeDefined();
        expect(subject.type).toBe(FilterConditionTypes.IsFalse);

        expect(subject.eval(false)).toBeTruthy();
        expect(subject.eval(true)).toBeFalsy();
      });
    });
  });

});