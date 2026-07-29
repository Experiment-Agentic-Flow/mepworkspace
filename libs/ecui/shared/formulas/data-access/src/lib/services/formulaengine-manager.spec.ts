import { FormulaEngineManager } from './formulaengine-manager';
import {
  Formula,
  Variable,
  VariableValue,
  FormulaMetaData,
  FormulaTools,
} from '@hcworkspace/ecui/shared/formulas/model';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitBase, UnitDto, UnitTypeDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { of } from 'rxjs';

describe('FormulaEngineManager', () => {
  let formulaEngineManager: FormulaEngineManager;
  const unitTypeName = 'Length';
  const unitName = 'Feet';
  const unitCode = 'ft';
  let unitDto: UnitDto;
  let unitTypeDto: UnitTypeDto;
  let variable1: Variable;
  let variable2: Variable;
  let variableValues: VariableValue[];

  let formula: Formula;

  beforeEach(() => {
    jest.resetAllMocks();

    formulaEngineManager = new FormulaEngineManager(undefined, undefined);

    unitDto = new UnitDto();
    unitTypeDto = new UnitTypeDto('1', unitTypeName);
    unitDto.code = unitCode;
    unitDto.name = unitName;
    unitDto.unitTypeId = '1';

    UnitRepository.loadFromUnitsAndTypes([unitDto], [unitTypeDto], 'Number');

    formula = new Formula();
    formula.unit = 'ft';
    formula.formulaDefinition = 'Length of Wall 1 + Length of Wall 2';

    variable1 = new Variable();
    variable1.name = 'Length of Wall 1';
    variable1.unit = 'ft';

    variable2 = new Variable();
    variable2.name = 'Length of Wall 2';
    variable2.unit = 'ft';

    formula.variables = [variable1, variable2];

    variableValues = [
      new VariableValue(variable1.name, 5, variable1.unit),
      new VariableValue(variable2.name, 8, variable2.unit),
    ];
  });

  afterEach(() => {
    jest.restoreAllMocks();
    FormulaEngineManager.unitTesting = false;
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(formulaEngineManager).toBeTruthy();
    });
  });

  describe('errorMessagesToString', () => {
    it('should return just the error message when no line number or column number is provided', () => {
      const error = { message: 'parse failed', lineNumber: 0, columnNumber: 0 };

      const result = FormulaEngineManager.errorMessagesToString(error, undefined);

      expect(result).toBe('parse failed');
    });

    it('should include line number in the prefix when only line number is provided', () => {
      const error = { message: 'parse failed', lineNumber: 55, columnNumber: 0 };

      const result = FormulaEngineManager.errorMessagesToString(error, undefined);

      expect(result).toContain('parse failed');
      expect(result).toContain('55');
      expect(result).not.toContain('88');
    });

    it('should include both line and column numbers in the prefix when both are provided', () => {
      const error = { message: 'parse failed', lineNumber: 55, columnNumber: 88 };

      const result = FormulaEngineManager.errorMessagesToString(error, undefined);

      expect(result).toContain('parse failed');
      expect(result).toContain('55');
      expect(result).toContain('88');
    });

    it('should use the translation function for the prefix when a translation is provided', () => {
      const error = { message: 'parse failed', lineNumber: 55, columnNumber: 88 };
      const translation = { translate: () => 'Error at Line [[lineNumber]], Column [[columnNumber]]:' };

      const result = FormulaEngineManager.errorMessagesToString(error, translation);

      expect(result).toContain('parse failed');
      expect(result).toContain('55');
      expect(result).toContain('88');
      expect(result).toContain('Error at Line');
    });
  });

  describe('cloneFormula', () => {
    it('should clone a formula with the same definition and variable count', () => {
      const formulaCloned = FormulaEngineManager.cloneFormula(formula);

      expect(formulaCloned.formulaDefinition).toBe(formula.formulaDefinition);
      expect(formulaCloned.unit).toBe(formula.unit);
      expect(formulaCloned.variables.length).toBe(formula.variables.length);
    });

    it('should produce independent variable instances so mutations do not affect the original when cloning', () => {
      const formulaCloned = FormulaEngineManager.cloneFormula(formula);

      expect(formulaCloned).not.toBe(formula);
      expect(formulaCloned.variables[0]).not.toBe(formula.variables[0]);
      expect(formulaCloned.variables[1]).not.toBe(formula.variables[1]);
    });

    it('should use the override variables instead of the formula variables when variablesOpt is provided', () => {
      const formulaCloned = FormulaEngineManager.cloneFormula(formula, [variable1]);

      expect(formulaCloned.variables.length).toBe(1);
      expect(formulaCloned.variables[0].name).toBe(variable1.name);
      expect(formulaCloned.formulaDefinition).toBe(formula.formulaDefinition);
    });
  });

  describe('transformForEval', () => {
    it('should replace all variable names with generated identifiers when transforming for evaluation', () => {
      const map = FormulaEngineManager.createVariableNameMap(formula.variables.map((v) => v.name));

      const formulaTransformed = FormulaEngineManager.transformForEval(formula, formula.variables, map);

      const var1Identifier = map[variable1.name];
      const var2Identifier = map[variable2.name];
      expect(formulaTransformed.formulaDefinition).toContain(var1Identifier);
      expect(formulaTransformed.formulaDefinition).toContain(var2Identifier);
      expect(formulaTransformed.formulaDefinition).not.toContain('Length of Wall 1');
      expect(formulaTransformed.formulaDefinition).not.toContain('Length of Wall 2');
    });

    it('should fall back to the formula variables when the variables param is undefined', () => {
      const map = FormulaEngineManager.createVariableNameMap(formula.variables.map((v) => v.name));

      const result = FormulaEngineManager.transformForEval(formula, undefined, map);

      expect(result).toBeDefined();
      expect(result.formulaDefinition).toBeDefined();
    });

    it('should treat undefined formula definition as empty string and return without crashing when formulaDefinition is not set', () => {
      const map = FormulaEngineManager.createVariableNameMap(formula.variables.map((v) => v.name));
      formula.formulaDefinition = undefined;

      const result = FormulaEngineManager.transformForEval(formula, formula.variables, map);

      expect(result).toBeDefined();
    });

    it('should return the formula unchanged without throwing when FormulaTools.replaceStrings raises an error', () => {
      const map = FormulaEngineManager.createVariableNameMap(formula.variables.map((v) => v.name));
      jest.spyOn(FormulaTools, 'replaceStrings').mockImplementation(() => {
        throw new Error('error');
      });

      const result = FormulaEngineManager.transformForEval(formula, formula.variables, map);

      expect(result).toBeDefined();
    });
  });

  describe('evaluateFormulaLocally', () => {
    it('should add an error to the result when the formula produces a runtime evaluation error', () => {
      const units = [new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1))];
      formula.formulaDefinition = 'null.foo';
      formula.variables = [];

      const result = FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, [], (code: string) =>
        units.find((u) => u.code === code)
      );

      expect(result.errors.length).toBe(1);
      expect(result.errors[0].message).toBeDefined();
    });

    it('should return no errors and a defined result when evaluated in unit testing mode', () => {
      const units = [
        new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1)),
        new UnitWithCode('in', new UnitBase('inch', 'Length', 'Length', 1, 1)),
      ];
      FormulaEngineManager.unitTesting = true;

      const result = FormulaEngineManager.evaluateFormulaLocally(
        formula,
        formula.variables,
        variableValues,
        (code: string) => units.find((u) => u.code === code)
      );

      expect(result.errors.length).toBe(0);
      expect(result.resultVariableValue).toBeDefined();
      expect(result.resultVariableValue.unit).toBe(formula.unit);
    });

    it('should return a zero result without errors when the formula definition is blank', () => {
      const units = [new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1))];
      formula.formulaDefinition = ' ';

      const result = FormulaEngineManager.evaluateFormulaLocally(
        formula,
        formula.variables,
        variableValues,
        (code: string) => units.find((u) => u.code === code)
      );

      expect(result.errors.length).toBe(0);
      expect(result.resultVariableValue.value).toBe(0);
      expect(result.resultVariableValue.unit).toBe(formula.unit);
    });

    it('should use the formula variables when the variables param is undefined', () => {
      const units = [new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1))];
      FormulaEngineManager.unitTesting = true;

      const result = FormulaEngineManager.evaluateFormulaLocally(formula, undefined, variableValues, (code: string) =>
        units.find((u) => u.code === code)
      );

      expect(result).toBeDefined();
      expect(result.errors.length).toBe(0);
    });

    it('should return the formula unit and variable value when a single-variable formula exactly matches the variable name', () => {
      const units = [new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1))];
      formula.formulaDefinition = 'Length of Wall 1';
      formula.variables = [variable1];

      const result = FormulaEngineManager.evaluateFormulaLocally(
        formula,
        formula.variables,
        variableValues,
        (code: string) => units.find((u) => u.code === code)
      );

      expect(result.errors.length).toBe(0);
      expect(result.resultVariableValue.unit).toBe(formula.unit);
      expect(result.resultVariableValue.value).toBe(5);
    });

    it('should treat missing variable value as 0', () => {
      const units = [new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1))];
      let variable3 = new Variable();
      variable3.name = 'Length of Wall 3';
      variable3.unit = 'ft';

      formula.formulaDefinition = 'Length of Wall 1 + Length of Wall 3';
      formula.variables = [variable1, variable3];

      const result = FormulaEngineManager.evaluateFormulaLocally(
        formula,
        formula.variables,
        variableValues,
        (code: string) => units.find((u) => u.code === code)
      );

      expect(result.errors.length).toBe(0);
      expect(result.resultVariableValue.unit).toBe(formula.unit);
      expect(result.resultVariableValue.value).toBe(5);
    });

    it('should add error to result when an unexpected exception occurs during evaluation', () => {
      const units = [new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1))];
      formula.formulaDefinition = '{';

      const result = FormulaEngineManager.evaluateFormulaLocally(
        formula,
        formula.variables,
        variableValues,
        (code: string) => units.find((u) => u.code === code)
      );

      expect(result.errors.length).toBe(1);
    });

    it('should skip createVariableNameMap and return direct result when single variable unit matches formula unit', () => {
      const units = [
        new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1)),
        new UnitWithCode('in', new UnitBase('inch', 'Length', 'Length', 1, 1)),
        new UnitWithCode('sqft', new UnitBase('square feet', 'Area', 'Area', 1, 1)),
      ];
      variable1 = new Variable();
      variable1.name = 'Single Variable';
      variable1.unit = 'ft';
      formula.variables = [variable1];
      formula.formulaDefinition = variable1.name;
      formula.unit = variable1.unit;
      variableValues = [new VariableValue(variable1.name, 5, variable1.unit)];

      const spy = jest.spyOn(FormulaEngineManager, 'createVariableNameMap');

      FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, variableValues, (code: string) =>
        units.find((u) => u.code === code)
      );

      expect(spy).toHaveBeenCalledTimes(0);
    });

    it('should call createVariableNameMap when single variable unit differs from formula unit', () => {
      const units = [
        new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1)),
        new UnitWithCode('in', new UnitBase('inch', 'Length', 'Length', 1, 1)),
      ];
      variable1 = new Variable();
      variable1.name = 'Single Variable';
      variable1.unit = 'in';
      formula.variables = [variable1];
      formula.formulaDefinition = variable1.name;
      formula.unit = 'ft';
      variableValues = [new VariableValue(variable1.name, 5, variable1.unit)];

      const spy = jest.spyOn(FormulaEngineManager, 'createVariableNameMap');

      FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, variableValues, (code: string) =>
        units.find((u) => u.code === code)
      );

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should call createVariableNameMap when formula definition is not a bare variable reference', () => {
      const units = [new UnitWithCode('ft', new UnitBase('feet', 'Length', 'Length', 1, 1))];
      variable1 = new Variable();
      variable1.name = 'Single Variable';
      variable1.unit = 'ft';
      formula.variables = [variable1];
      formula.unit = variable1.unit;
      formula.formulaDefinition = variable1.name + '*2';
      variableValues = [new VariableValue(variable1.name, 5, variable1.unit)];

      const spy = jest.spyOn(FormulaEngineManager, 'createVariableNameMap');

      FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, variableValues, (code: string) =>
        units.find((u) => u.code === code)
      );

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('general', () => {
    it('coverage', () => {
      // COVERAGE_ONLY
      const mockFeSvc = <any>{
        validateFormula: () => of({}),
        validateFormulas: () => of({}),
        evaluateFormula: () => of({}),
        evaluateFormulas: () => of([]),
      };
      formulaEngineManager = new FormulaEngineManager(undefined, mockFeSvc);

      expect(formulaEngineManager.validateFormulas([formula], [variable1, variable2])).toBeDefined();
      expect(formulaEngineManager.validateFormula(formula)).toBeDefined();
      expect(formulaEngineManager.validateFormula(new Formula())).toBeDefined();

      formula.formulaMetaData = new FormulaMetaData();
      formula.formulaMetaData.errors = ['error'];
      expect(formulaEngineManager.evaluateFormula(formula, variableValues, undefined)).toBeDefined();
      expect(
        formulaEngineManager.evaluateFormulas([formula], [variable1, variable2], variableValues, undefined)
      ).toBeDefined();

      // else paths/catches
      formulaEngineManager.emptyFormulaEvaluateResult(undefined);

      const errForm = new Formula();
      errForm.formulaMetaData = formula.formulaMetaData;
      formula.formulaMetaData = undefined;
      formulaEngineManager.evaluateFormulas([formula, errForm], [variable1, variable2], variableValues, undefined);

      // const func = FormulaEngineManager.createLocalEvaluateFunction("throw('error')", true);
      // FormulaEngineManager.evaluateWithFunction(func, undefined);
    });
  });
});
