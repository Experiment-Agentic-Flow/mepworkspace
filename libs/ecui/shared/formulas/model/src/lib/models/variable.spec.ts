import { RoundingOption, Variable } from './variable';
import { VariableValue } from './variable-value';
import { VariableChoice } from './variableChoice';

describe('Variable', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('constructor', () => {
    it('should create Variable with empty choices and default empty strings when no arguments provided', () => {
      const variable = new Variable();
      expect(variable).toBeTruthy();
      expect(variable.choices).toBeDefined();
      expect(variable.choices.length).toBe(0);
      expect(variable.id).toBe('');
      expect(variable.name).toBe('');
      expect(variable.unit).toBe('');
    });

    it('should set id, name, unit and choices when constructor arguments are provided', () => {
      const choice = new VariableChoice();
      const variable = new Variable('id1', 'Length', 'ft', [choice]);
      expect(variable.id).toBe('id1');
      expect(variable.name).toBe('Length');
      expect(variable.unit).toBe('ft');
      expect(variable.choices).toEqual([choice]);
    });
  });

  describe('clone', () => {
    it('should copy all properties to the new instance when cloning a variable', () => {
      const variable = new Variable();
      variable.name = 'hello';
      const cloned = Variable.clone(variable);
      expect(cloned.name).toBe('hello');
    });

    it('should deep copy choices when cloning a variable with choices', () => {
      const variable = new Variable();
      const variableChoice = new VariableChoice();
      variableChoice.name = 'one';
      variable.choices = [variableChoice];

      const cloned = Variable.clone(variable);
      expect(cloned.choices.length).toBe(1);
      expect(cloned.choices[0]).not.toBe(variableChoice);
      expect(cloned.choices[0].name).toBe('one');
    });
  });

  describe('hasMinimum', () => {
    it('should return false when variable is undefined', () => {
      expect(Variable.hasMinimum(undefined)).toBe(false);
    });

    it('should return false when minimum is undefined', () => {
      const variable = new Variable();
      variable.minimum = undefined;
      expect(Variable.hasMinimum(variable)).toBe(false);
    });

    it('should return false when both minimum and maximum are 0', () => {
      const variable = new Variable();
      variable.minimum = 0;
      variable.maximum = 0;
      expect(Variable.hasMinimum(variable)).toBe(false);
    });

    it('should return true when minimum is 0 and maximum is non-zero', () => {
      const variable = new Variable();
      variable.minimum = 0;
      variable.maximum = 1;
      expect(Variable.hasMinimum(variable)).toBe(true);
    });
  });

  describe('hasMaximum', () => {
    it('should return false when variable is undefined', () => {
      expect(Variable.hasMaximum(undefined)).toBe(false);
    });

    it('should return false when maximum is undefined', () => {
      const variable = new Variable();
      variable.maximum = undefined;
      expect(Variable.hasMaximum(variable)).toBe(false);
    });

    it('should return false when both minimum and maximum are 0', () => {
      const variable = new Variable();
      variable.minimum = 0;
      variable.maximum = 0;
      expect(Variable.hasMaximum(variable)).toBe(false);
    });

    it('should return true when maximum is non-zero', () => {
      const variable = new Variable();
      variable.minimum = 0;
      variable.maximum = 1;
      expect(Variable.hasMaximum(variable)).toBe(true);
    });
  });

  describe('toVariableValue', () => {
    it('should return a VariableValue with the variable name and unit when converted', () => {
      const variable = new Variable();
      variable.name = 'hello';
      variable.unit = 'ft';
      const vv = Variable.toVariableValue(variable);
      expect(vv.name).toBe('hello');
      expect(vv.unit).toBe('ft');
      expect(vv.value).toBe(0);
    });

    it('should set valueName and value from matching choice when variable has choices and initialValue matches', () => {
      const variable = new Variable();
      variable.name = 'Size';
      variable.initialValue = 1;
      const choice = new VariableChoice();
      choice.code = 1;
      choice.name = 'One';
      variable.choices = [choice];
      const vv = Variable.toVariableValue(variable);
      expect(vv.value).toBe(1);
      expect(vv.valueName).toBe('One');
    });
  });

  describe('getChoiceByRoundingOption', () => {
    it('should return undefined when choices array is empty', () => {
      const choice = Variable.getChoiceByRoundingOption([], RoundingOption.MustBeExact, 1);
      expect(choice).toBeUndefined();
    });

    it('should return undefined when rounding mode is None', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption([variableChoice1], RoundingOption.None, 1);
      expect(choice).toBeUndefined();
    });

    it('should return undefined when MustBeExact and no exact match exists', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption([variableChoice1], RoundingOption.MustBeExact, 3);
      expect(choice).toBeUndefined();
    });

    it('should return the matching choice when MustBeExact and exact match exists', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const variableChoice3 = { code: 3, name: 'Three' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption(
        [variableChoice1, variableChoice3],
        RoundingOption.MustBeExact,
        3
      );
      expect(choice).toBe(variableChoice3);
    });

    it('should return the only available choice when RoundToNearest with a single choice', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption([variableChoice1], RoundingOption.RoundToNearest, 1);
      expect(choice).toBe(variableChoice1);
    });

    it('should round to the nearest higher choice when value is closer to higher bound', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const variableChoice3 = { code: 3, name: 'Three' } as VariableChoice;
      const variableChoice10 = { code: 10, name: 'Ten' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption(
        [variableChoice1, variableChoice3, variableChoice10],
        RoundingOption.RoundToNearest,
        7
      );
      expect(choice).toBe(variableChoice10);
    });

    it('should round to the nearest lower choice when value is closer to lower bound', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const variableChoice3 = { code: 3, name: 'Three' } as VariableChoice;
      const variableChoice10 = { code: 10, name: 'Ten' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption(
        [variableChoice1, variableChoice3, variableChoice10],
        RoundingOption.RoundToNearest,
        6
      );
      expect(choice).toBe(variableChoice3);
    });

    it('should return lower adjacent choice when RoundDown and value is between two choices', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const variableChoice3 = { code: 3, name: 'Three' } as VariableChoice;
      const variableChoice10 = { code: 10, name: 'Ten' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption(
        [variableChoice1, variableChoice3, variableChoice10],
        RoundingOption.RoundDown,
        7
      );
      expect(choice).toBe(variableChoice3);
    });

    it('should return lowest choice when RoundDown and value is below all choices', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const variableChoice3 = { code: 3, name: 'Three' } as VariableChoice;
      const variableChoice10 = { code: 10, name: 'Ten' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption(
        [variableChoice1, variableChoice3, variableChoice10],
        RoundingOption.RoundDown,
        0
      );
      expect(choice).toBe(variableChoice1);
    });

    it('should return highest choice when RoundUp and value is above all choices', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const variableChoice3 = { code: 3, name: 'Three' } as VariableChoice;
      const variableChoice10 = { code: 10, name: 'Ten' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption(
        [variableChoice1, variableChoice3, variableChoice10],
        RoundingOption.RoundUp,
        100
      );
      expect(choice).toBe(variableChoice10);
    });

    it('should return next higher choice when RoundUp and value is just above a choice', () => {
      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const variableChoice3 = { code: 3, name: 'Three' } as VariableChoice;
      const variableChoice10 = { code: 10, name: 'Ten' } as VariableChoice;
      const choice = Variable.getChoiceByRoundingOption(
        [variableChoice1, variableChoice3, variableChoice10],
        RoundingOption.RoundUp,
        1.00001
      );
      expect(choice).toBe(variableChoice3);
    });
  });

  describe('VariableValue.same', () => {
    it('should return true when two VariableValues have identical fields', () => {
      const val1 = new VariableValue('name', 1, 'ft', 'vname', '1', '2');
      const val2 = new VariableValue('name', 1, 'ft', 'vname', '1', '2');
      expect(VariableValue.same(val1, val2)).toBe(true);
    });

    it('should return false when drawingId differs', () => {
      const val1 = new VariableValue('name', 1, 'ft', 'vname', '1', '2');
      const val2 = new VariableValue('name', 1, 'ft', 'vname', 'A', '2');
      expect(VariableValue.same(val1, val2)).toBe(false);
    });

    it('should return false when annotationId differs', () => {
      const val1 = new VariableValue('name', 1, 'ft', 'vname', '1', '2');
      const val2 = new VariableValue('name', 1, 'ft', 'vname', '1', 'B');
      expect(VariableValue.same(val1, val2)).toBe(false);
    });

    it('should return false when valueName differs', () => {
      const val1 = new VariableValue('name', 1, 'ft', 'vname', '1', '2');
      const val2 = new VariableValue('name', 1, 'ft', 'vname2', '1', '2');
      expect(VariableValue.same(val1, val2)).toBe(false);
    });

    it('should return false when unit differs', () => {
      const val1 = new VariableValue('name', 1, 'ft', 'vname', '1', '2');
      const val2 = new VariableValue('name', 1, 'sqft', 'vname', '1', '2');
      expect(VariableValue.same(val1, val2)).toBe(false);
    });

    it('should return false when value differs', () => {
      const val1 = new VariableValue('name', 1, 'ft', 'vname', '1', '2');
      const val2 = new VariableValue('name', 3, 'ft', 'vname', '1', '2');
      expect(VariableValue.same(val1, val2)).toBe(false);
    });

    it('should return true when both VariableValues have no fields set', () => {
      const val1undef = {} as VariableValue;
      const val2undef = {} as VariableValue;
      expect(VariableValue.same(val1undef, val2undef)).toBe(true);
    });
  });

  describe('same', () => {
    const makeChoice = (code: number, name: string): VariableChoice => {
      const c = new VariableChoice();
      c.code = code;
      c.name = name;
      return c;
    };

    const makeVariable = (): Variable => {
      const v = new Variable('id1', 'Length', 'ft');
      v.note = 'note';
      v.initialValue = 5;
      v.minimum = 1;
      v.maximum = 10;
      v.choices = [makeChoice(1, 'a'), makeChoice(2, 'b')];
      return v;
    };

    it('should return true when all scalar fields and choices match', () => {
      expect(makeVariable().same(makeVariable())).toBe(true);
    });

    it('should return false when name differs', () => {
      const other = makeVariable();
      other.name = 'Width';
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return false when unit differs', () => {
      const other = makeVariable();
      other.unit = 'm';
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return false when initialValue differs', () => {
      const other = makeVariable();
      other.initialValue = 99;
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return false when id differs', () => {
      const other = makeVariable();
      other.id = 'id2';
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return false when note differs', () => {
      const other = makeVariable();
      other.note = 'different';
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return false when minimum differs', () => {
      const other = makeVariable();
      other.minimum = 0;
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return false when maximum differs', () => {
      const other = makeVariable();
      other.maximum = 100;
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return false when choices length differs', () => {
      const other = makeVariable();
      other.choices = [makeChoice(1, 'a')];
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return false when a choice code differs', () => {
      const other = makeVariable();
      other.choices = [makeChoice(1, 'a'), makeChoice(3, 'b')];
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return false when a choice name differs', () => {
      const other = makeVariable();
      other.choices = [makeChoice(1, 'a'), makeChoice(2, 'x')];
      expect(makeVariable().same(other)).toBe(false);
    });

    it('should return true when both variables have empty choices', () => {
      const v1 = new Variable('id1', 'Length', 'ft');
      const v2 = new Variable('id1', 'Length', 'ft');
      expect(v1.same(v2)).toBe(true);
    });
  });
});
