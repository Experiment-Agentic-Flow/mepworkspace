import { RoundingOption, Variable } from './variable';
import { VariableValue } from './variable-value';
import { VariableChoice } from './variableChoice';

describe('Variable', () => {
  const variable1 = new Variable();
  const variable2 = new Variable();

  beforeEach(() => {
    variable1.name = 'Length';
    variable1.unit = 'ft';
    variable2.name = 'Width';
    variable2.unit = 'ft';
  });

  describe('constructor', () => {
    it('should create variable', () => {
      const variable = new Variable();
      expect(variable).toBeTruthy();
      expect(variable.choices).toBeDefined();
      expect(variable.choices.length).toBe(0);
    });
  });

  describe('general', () => {
    it('should check simple static methods on variable', () => {
      const variable = new Variable();
      expect(variable).toBeTruthy();

      variable.name = 'hello';
      let variable2 = Variable.clone(variable);

      expect(variable2.name).toBe('hello');

      const variableChoice = new VariableChoice();
      variableChoice.name = 'one';

      variable.choices = [variableChoice];

      variable2 = Variable.clone(variable);
      expect(variable2.choices.length).toBe(1);

      let has: boolean;

      has = Variable.hasMinimum(undefined);
      expect(has).toBe(false);

      has = Variable.hasMaximum(undefined);
      expect(has).toBe(false);

      variable.maximum = undefined;
      variable.minimum = undefined;

      has = Variable.hasMinimum(variable);
      expect(has).toBe(false);

      has = Variable.hasMaximum(variable);
      expect(has).toBe(false);

      variable.minimum = 0;
      variable.maximum = 1;

      has = Variable.hasMinimum(variable);
      expect(has).toBe(true);

      has = Variable.hasMaximum(variable);
      expect(has).toBe(true);

      let vv = new VariableValue('name', 2, 'unit', 'vname', 'dId', 'aId');
      vv = Variable.toVariableValue(variable);
      expect(vv.name).toBe(variable.name);
    });
  });

  describe('getChoiceByRoundingOption', () => {
    it('should check getChoiceByRoundingOption', () => {
      const variableChoices: VariableChoice[] = [];

      const variableChoice1 = { code: 1, name: 'One' } as VariableChoice;
      const variableChoice3 = { code: 3, name: 'Three' } as VariableChoice;
      const variableChoice10 = { code: 10, name: 'Ten' } as VariableChoice;
      const variableChoice20 = { code: 20, name: 'Twenty' } as VariableChoice;
      let choice: VariableChoice;

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.MustBeExact, variableChoice1.code);
      expect(choice).toBeUndefined();

      variableChoices.push(variableChoice1);

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.MustBeExact, variableChoice3.code);
      expect(choice).toBeUndefined();

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.None, variableChoice1.code);
      expect(choice).toBeUndefined();

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.RoundToNearest, variableChoice1.code);
      expect(choice).toBe(variableChoice1);

      variableChoices.push(variableChoice3);

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.MustBeExact, variableChoice3.code);
      expect(choice).toBe(variableChoice3);

      variableChoices.push(variableChoice10);

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.RoundToNearest, 7);
      expect(choice).toBe(variableChoice10);

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.RoundToNearest, 6);
      expect(choice).toBe(variableChoice3);

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.RoundDown, 7);
      expect(choice).toBe(variableChoice3);

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.RoundDown, 0);
      expect(choice).toBe(variableChoice1);

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.RoundUp, 100);
      expect(choice).toBe(variableChoice10);

      choice = Variable.getChoiceByRoundingOption(variableChoices, RoundingOption.RoundUp, 1.00001);
      expect(choice).toBe(variableChoice3);

    });
  });

  describe('VariableValue.same', () => {
    it('should check same() VariableValue', () => {
      const val1 = new VariableValue('name', 1, 'ft', 'vname', '1', '2');
      const val2 = new VariableValue('name', 1, 'ft', 'vname', '1', '2');

      expect(VariableValue.same(val1, val2)).toBe(true);

      val2.drawingId = 'A';
      expect(VariableValue.same(val1, val2)).toBe(false);

      val2.drawingId = '1';
      val2.annotationId = 'B';
      expect(VariableValue.same(val1, val2)).toBe(false);

      val2.annotationId = '2';
      val2.valueName = 'vname2';
      expect(VariableValue.same(val1, val2)).toBe(false);

      val2.valueName = 'vname';
      val2.unit = 'sqft';
      expect(VariableValue.same(val1, val2)).toBe(false);

      val2.unit = 'ft';
      val2.value = 3;
      expect(VariableValue.same(val1, val2)).toBe(false);

      const val1undef = {} as VariableValue;
      const val2undef = {} as VariableValue;

      expect(VariableValue.same(val1undef, val2undef)).toBe(true);
    });
  });
});
