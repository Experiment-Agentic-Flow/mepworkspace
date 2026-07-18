import { UnitTypeTypeName, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { Formula } from './formula';
import { FormulaMetaData } from './formula-meta-data';
import { FormulaTools } from './formula-tools';
import { Variable } from './variable';

// TODO: Fix commented out cases and restore thresholds
describe('FormulaTools', () => {
  let formula: Formula;
  let variable1: Variable;
  let variable2: Variable;

  const unitTypeDisplayName = 'Length';
  const unitTypeDefinition = 'Length';
  const unitName = 'Feet';
  const unitCode = 'ft';

  beforeEach(() => {
    jest.resetAllMocks();

    variable1 = new Variable();
    variable1.name = 'Length';
    variable1.unit = 'ft';

    variable2 = new Variable();
    variable2.name = 'Width';
    variable2.unit = 'ft';

    formula = new Formula();
    formula.id = '1';
    formula.name = 'test';
    formula.variables = [variable1, variable2];
    formula.unit = 'sqft';
    formula.formulaDefinition = 'Length * Width';
  });

  describe('replaceStrings', () => {
    it('should return empty replaced array when input contains no string literals', () => {
      const result = FormulaTools.replaceStrings('no string here');

      expect(result.replaced.length).toBe(0);
      expect(result.result).toBe('no string here');
    });

    it('should replace string literals with placeholders and restore them in a round trip', () => {
      const input = '123"hello"';

      const result = FormulaTools.replaceStrings(input);

      expect(result.replaced[0]).toBe('"hello"');
      expect(result.result).not.toContain('"hello"');

      const output = FormulaTools.restoreStrings(result.result, result.replaced);
      expect(output).toBe(input);
    });
  });

  describe('createAutoFormulaFromFormulaId', () => {
    it('should create auto formula with correct unit and name when unit code is found in repository', () => {
      const unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');
      unitByCodeRepository.addByKey(UnitWithCode.createBasic('sqft', 'Square Feet', 'Area', ''), 'sqft');
      unitByCodeRepository.addByKey(UnitWithCode.createBasic('', 'Number', 'Number', ''), '');
      const formulaId = Formula.autoformulaIdPrefix + 'sqft';

      const result = FormulaTools.createAutoFormulaFromFormulaId(formulaId, (code: string) =>
        unitByCodeRepository.getByKey(code)
      );

      expect(result.unit).toEqual('sqft');
      expect(result.id).toEqual(Formula.composeAutoFormulaId('sqft'));
      expect(result.name).toBe('Area - Square Feet');
      expect(result.variables).toHaveLength(1);
      expect(result.variables[0].unit).toBe('sqft');
      expect(result.formulaDefinition).toBe(result.variables[0].name);
    });

    it('should create auto formula with number unit when unit code is not a known unit', () => {
      const unitByCodeRepository = new RepositoryByKey<UnitWithCode>('code');
      unitByCodeRepository.addByKey(UnitWithCode.createBasic('sqft', 'Square Feet', 'Area', ''), 'sqft');
      unitByCodeRepository.addByKey(UnitWithCode.createBasic('', 'Number', 'Number', ''), '');
      const formulaId = Formula.autoformulaIdPrefix + 'Number';

      const result = FormulaTools.createAutoFormulaFromFormulaId(formulaId, (code: string) =>
        unitByCodeRepository.getByKey(code)
      );

      expect(result.unit).toEqual('Number');
      expect(result.id).toEqual(Formula.composeAutoFormulaId('Number'));
    });
  });

  describe('createAutoFormula', () => {
    it('should name formula as "unitTypeDisplayName - unitName" when both are present', () => {
      const unitWithCode = { code: unitCode, name: unitName, unitTypeDisplayName, unitTypeDefinition };

      const result = FormulaTools.createAutoFormula(unitWithCode.code, () => unitWithCode, '');

      expect(result.name).toBe(`${unitTypeDisplayName} - ${unitName}`);
      expect(result.unit).toBe(unitCode);
      expect(result.id).toBe(Formula.composeAutoFormulaId(unitCode));
      expect(result.variables).toHaveLength(1);
      expect(result.formulaDefinition).toBe(result.variables[0].name);
      expect(result.formulaMetaData.variablesUsed).toEqual([result.variables[0].name]);
    });

    it('should name formula as "unitTypeDisplayName - unitCode" when unit name is empty', () => {
      const unitWithCode = { code: unitCode, name: '', unitTypeDisplayName, unitTypeDefinition };

      const result = FormulaTools.createAutoFormula(unitWithCode.code, () => unitWithCode, '');

      expect(result.name).toBe(`${unitTypeDisplayName} - ${unitCode}`);
      expect(result.unit).toBe(unitCode);
    });

    it('should name formula as "unitTypeDisplayName - unitName" when unit code is empty but name is present', () => {
      const unitWithCode = { code: '', name: unitName, unitTypeDisplayName, unitTypeDefinition };

      const result = FormulaTools.createAutoFormula(unitWithCode.code, () => unitWithCode, '');

      expect(result.name).toBe(`${unitTypeDisplayName} - ${unitName}`);
    });

    it('should name formula as unitName when unitTypeDisplayName is empty and name is present', () => {
      const unitWithCode = { code: unitCode, name: unitName, unitTypeDisplayName: '', unitTypeDefinition };

      const result = FormulaTools.createAutoFormula(unitWithCode.code, () => unitWithCode, '');

      expect(result.name).toBe(unitName);
      expect(result.unit).toBe(unitCode);
    });

    it('should name formula as unitCode when both unitTypeDisplayName and unitName are empty', () => {
      const unitWithCode = { code: unitCode, name: '', unitTypeDisplayName: '', unitTypeDefinition };

      const result = FormulaTools.createAutoFormula(unitWithCode.code, () => unitWithCode, '');

      expect(result.name).toBe(unitCode);
    });

    it('should name formula as Number - unitCode when unit lookup returns undefined', () => {
      const result = FormulaTools.createAutoFormula(unitCode, () => undefined, '');

      expect(result.name).toBe(UnitTypeTypeName.Number + ' - ' + unitCode);
      expect(result.unit).toBe(unitCode);
      expect(result.formulaDefinition).toBe(UnitTypeTypeName.Number);
      expect(result.variables.length).toBe(1);
      expect(result.variables[0].name).toBe(UnitTypeTypeName.Number);      
      expect(result.variables[0].unit).toBe(unitCode);
    });
  });

  describe('unitTypesMatch', () => {
    const units: { code: string; name: string; unitTypeDefinition: string }[] = [
      { code: 'ft', name: 'Foot', unitTypeDefinition: 'Length' },
      { code: 'sqft', name: 'Square Foot', unitTypeDefinition: 'Area' },
    ];

    it('should return false when unit codes have different unit type definitions', () => {
      expect(FormulaTools.unitTypesMatch('ft', 'sqft', units)).toBe(false);
    });

    it('should return false when new unit code is not found in units list', () => {
      expect(FormulaTools.unitTypesMatch('ft', '', units)).toBe(false);
    });

    it('should return false when old unit code is not found in units list', () => {
      expect(FormulaTools.unitTypesMatch('', 'ft', units)).toBe(false);
    });

    it('should return true when both unit codes have the same unit type definition', () => {
      expect(FormulaTools.unitTypesMatch('ft', 'ft', units)).toBe(true);
    });

    it('should return true when both unit codes are empty', () => {
      expect(FormulaTools.unitTypesMatch('', '', units)).toBe(true);
    });
  });

  describe('removeComments', () => {
    it('should remove both block and line comments when they are present in input', () => {
      const text = 'length + width /* comment 1 */ + height // end comment';

      const result = FormulaTools.removeComments(text);

      expect(result).toBe('length + width  + height ');
    });
  });

  describe('toIdentifier', () => {
    it('should replace spaces with underscores when input contains spaces', () => {
      const result = FormulaTools.toIdentifier('length of bar');

      expect(result).toBe('length_of_bar');
    });

    it('should prefix with underscore when input starts with a digit', () => {
      const result = FormulaTools.toIdentifier('1 more time');

      expect(result).toBe('_1_more_time');
    });
  });

  describe('replaceComments', () => {
    it('should replace block and line comments with placeholders and restore them in a round trip', () => {
      const commentDefinition = '/*comment*/ //comment2';

      const comments = FormulaTools.replaceComments(commentDefinition);

      expect(comments.result).toBe('/*[[@@@0@@@]]*/ //[[@@@1@@@]]');
      expect(comments.replaced).toHaveLength(2);

      const restored = FormulaTools.restoreComments(comments.result, comments.replaced);
      expect(restored).toBe(commentDefinition);
    });
  });

  describe('replaceVariableNamesWithShortNames', () => {
    it('should replace variable names with indexed short names and restore them in a round trip', () => {
      const variablesDefinition = 'test test 1 test 12';

      const replaced = FormulaTools.replaceVariableNamesWithShortNames(variablesDefinition, ['test 1', 'test 12']);

      expect(replaced).toBe('test $1 $2');

      const restored = FormulaTools.replaceVariableShortNamesWithNames(replaced, ['test 1', 'test 12']);
      expect(restored).toBe(variablesDefinition);
    });
  });

  describe('renameVariableInDefinition', () => {
    it('should rename a variable in the formula definition when a valid old name is provided', () => {
      const variablesDefinition = 'test test 1 test 12';

      const result = FormulaTools.renameVariableInDefinition(
        ['test 1', 'test 12'],
        [],
        variablesDefinition,
        'test 12',
        'test 11'
      );

      expect(result).toBe('test test 1 test 11');
    });
  });
});
