import { Formula } from './formula';
import { FormulaDto } from './formula-dto';
import { FormulaMetaData } from './formula-meta-data';
import { FormulaResult } from './formula-result';
import { Variable } from './variable';
import { VariableValue } from './variable-value';
import { Guid } from 'guid-typescript';

describe('Formula', () => {
  let formula: FormulaDto;
  let variable1: Variable;
  let variable2: Variable;

  beforeEach(() => {
    jest.resetAllMocks();

    variable1 = new Variable();
    variable1.name = 'Length';
    variable1.unit = 'ft';

    variable2 = new Variable();
    variable2.name = 'Width';
    variable2.unit = 'ft';

    formula = new FormulaDto();
    formula.id = '1';
    formula.name = 'test';
    formula.variables = [variable1, variable2];
    formula.unit = 'sqft';
    formula.formulaDefinition = 'Length * Width + support1()';
  });

  describe('FormulaMetaData', () => {
    describe('constructor', () => {
      it('should initialize all fields to defaults when created with no arguments', () => {
        const formulaMetaData = new FormulaMetaData();
        expect(formulaMetaData).toBeTruthy();
        expect(formulaMetaData.hasDefinitionError).toBe(false);
        expect(formulaMetaData.isProcedure).toBe(false);
        expect(formulaMetaData.variablesUsed).toEqual([]);
        expect(formulaMetaData.formulasUsed).toEqual([]);
        expect(formulaMetaData.errors).toEqual([]);
      });

      it('should copy all fields from source when created with an initOpt argument', () => {
        const source = new FormulaMetaData();
        source.hasDefinitionError = true;
        source.isProcedure = true;
        source.variablesUsed = ["one"];
        source.formulasUsed = ["two"];
        source.errors = ["three"];

        const copy = new FormulaMetaData(source);

        expect(copy.hasDefinitionError).toBe(true);
        expect(copy.isProcedure).toBe(true);
        expect(copy.variablesUsed).toEqual(["one"]);
        expect(copy.formulasUsed).toEqual(["two"]);
        expect(copy.errors).toEqual(["three"]);
      });

      it('should create independent arrays when copying from source', () => {
        const source = new FormulaMetaData();
        source.variablesUsed = ["one"];
        source.formulasUsed = ["two"];
        source.errors = ["three"];

        const copy = new FormulaMetaData(source);
        copy.variablesUsed.push("extraVar");
        copy.formulasUsed.push("extraFormula");
        copy.errors.push("extraError");

        expect(source.variablesUsed).toEqual(["one"]);
        expect(source.formulasUsed).toEqual(["two"]);
        expect(source.errors).toEqual(["three"]);
      });
    });

    describe('fromDto', () => {
      it('should return empty FormulaMetaData with default values when called with undefined', () => {
        const formulaMetaData = FormulaMetaData.fromDto(undefined);

        expect(formulaMetaData.variablesUsed).toEqual([]);
        expect(formulaMetaData.formulasUsed).toEqual([]);
        expect(formulaMetaData.errors).toEqual([]);
        expect(formulaMetaData.isProcedure).toBe(false);
        expect(formulaMetaData.hasDefinitionError).toBe(false);
      });

      it('should map all fields from dto when dto is provided', () => {
        const dto = new FormulaMetaData();
        dto.isProcedure = true;
        dto.hasDefinitionError = true;
        dto.variablesUsed = ['Length', 'Width'];
        dto.formulasUsed = ['support1'];
        dto.errors = ['some error'];

        const result = FormulaMetaData.fromDto(dto);

        expect(result.isProcedure).toBe(true);
        expect(result.hasDefinitionError).toBe(true);
        expect(result.variablesUsed).toEqual(['Length', 'Width']);
        expect(result.formulasUsed).toEqual(['support1']);
        expect(result.errors).toEqual(['some error']);
      });
    });

    describe('generateMetaData', () => {
      it('should extract variables used from formula definition when no parent or support formulas are given', () => {
        FormulaMetaData.generateMetaData(formula, undefined, []);

        const formulaMetaData = FormulaMetaData.fromDto(formula.formulaMetaData);

        expect(formulaMetaData.variablesUsed).toContain('Length');
        expect(formulaMetaData.variablesUsed).toContain('Width');
        expect(formulaMetaData.formulasUsed).toEqual([]);
      });

      it('should merge child variables into parent metadata when a parent formula is provided', () => {
        FormulaMetaData.generateMetaData(formula, undefined, []);
        const formulaParent = new FormulaDto();
        formulaParent.formulaMetaData = formula.formulaMetaData;

        formula.formulaMetaData = new FormulaMetaData();
        FormulaMetaData.generateMetaData(formula, formulaParent, []);

        const parentMetaData = FormulaMetaData.fromDto(formulaParent.formulaMetaData);
        expect(parentMetaData.variablesUsed).toContain('Length');
        expect(parentMetaData.variablesUsed).toContain('Width');
      });

      it('should populate formulasUsed only with support formulas that appear in the definition', () => {
        FormulaMetaData.generateMetaData(formula, undefined, []);
        const formulaParent = new FormulaDto();
        formulaParent.formulaMetaData = formula.formulaMetaData;

        formula.formulaMetaData = new FormulaMetaData();
        FormulaMetaData.generateMetaData(formula, formulaParent, ["support1", "support2"]);

        const formulaMetaData = FormulaMetaData.fromDto(formula.formulaMetaData);
        expect(formulaMetaData.formulasUsed).toContain("support1");
        expect(formulaMetaData.formulasUsed).not.toContain("support2");
      });

      it('should mark formula as procedure when definition contains semicolon or return keyword', () => {
        formula.formulaDefinition = 'let x = Length; return x * Width;';
        FormulaMetaData.generateMetaData(formula, undefined, []);

        const formulaMetaData = FormulaMetaData.fromDto(formula.formulaMetaData);
        expect(formulaMetaData.isProcedure).toBe(true);
      });
    });

    describe('getIconInfo', () => {
      it('should return empty icon info when formula definition is empty', () => {
        const info = FormulaMetaData.getIconInfo('', new FormulaMetaData());

        expect(info.iconName).toBe('');
        expect(info.iconColor).toBe('');
      });

      it('should return empty icon info when formula definition is set but metadata is undefined', () => {
        const info = FormulaMetaData.getIconInfo('Wall Length', undefined);

        expect(info.iconName).toBe('');
        expect(info.iconColor).toBe('');
      });

      it('should return error icon when formula has a definition error', () => {
        const formulaMetaData = new FormulaMetaData();
        formulaMetaData.hasDefinitionError = true;

        const info = FormulaMetaData.getIconInfo('Wall Length', formulaMetaData);

        expect(info.iconName).toBe('error');
        expect(info.iconColor).toBe('#CE3C44');
      });

      it('should return check icon when formula definition is set and has no definition error', () => {
        const formulaMetaData = new FormulaMetaData();
        formulaMetaData.hasDefinitionError = false;

        const info = FormulaMetaData.getIconInfo('Wall Length', formulaMetaData);

        expect(info.iconName).toBe('check');
        expect(info.iconColor).toBe('');
      });
    });

    describe('isSame', () => {
      it('should return true when two FormulaMetaData instances have identical values', () => {
        const val1 = new FormulaMetaData();
        const val2 = new FormulaMetaData();
        val1.isProcedure = true;
        val2.isProcedure = true;
        val1.variablesUsed = ["a", "b"];
        val2.variablesUsed = ["a", "b"];
        val1.formulasUsed = ["f1"];
        val2.formulasUsed = ["f1"];
        val1.errors = ["err"];
        val2.errors = ["err"];

        expect(val1.isSame(val2)).toBe(true);
      });

      it('should return false when errors arrays differ', () => {
        const val1 = new FormulaMetaData();
        const val2 = new FormulaMetaData();
        val2.errors = ["error"];

        expect(val1.isSame(val2)).toBe(false);
      });

      it('should return false when formulasUsed arrays differ', () => {
        const val1 = new FormulaMetaData();
        const val2 = new FormulaMetaData();
        val2.formulasUsed = ["formula"];

        expect(val1.isSame(val2)).toBe(false);
      });

      it('should return false when variablesUsed arrays differ', () => {
        const val1 = new FormulaMetaData();
        const val2 = new FormulaMetaData();
        val2.variablesUsed = ["variable"];

        expect(val1.isSame(val2)).toBe(false);
      });

      it('should return false when isProcedure differs', () => {
        const val1 = new FormulaMetaData();
        const val2 = new FormulaMetaData();
        val1.isProcedure = true;
        val2.isProcedure = false;

        expect(val1.isSame(val2)).toBe(false);
      });

      it('should return true when compared to null by treating null as empty metadata', () => {
        const val1 = new FormulaMetaData();

        expect(val1.isSame(null)).toBe(true);
      });
    });

    describe('toDto', () => {
      it('should return a dto with empty arrays when called with undefined', () => {
        const dto = FormulaMetaData.toDto(undefined);

        expect(Array.isArray(dto.variablesUsed)).toBe(true);
        expect(Array.isArray(dto.formulasUsed)).toBe(true);
        expect(Array.isArray(dto.errors)).toBe(true);
        expect(dto.isProcedure).toBe(false);
        expect(dto.hasDefinitionError).toBe(false);
      });

      it('should return a new dto instance with copied values when called with a FormulaMetaData', () => {
        const metaData = new FormulaMetaData();
        metaData.isProcedure = true;
        metaData.variablesUsed = ['Length'];
        metaData.formulasUsed = ['support1'];
        metaData.errors = ['error1'];

        const dto = FormulaMetaData.toDto(metaData);

        expect(dto.isProcedure).toBe(true);
        expect(dto.variablesUsed).toEqual(['Length']);
        expect(dto.formulasUsed).toEqual(['support1']);
        expect(dto.errors).toEqual(['error1']);
      });

      it('should produce arrays independent from the source when toDto is called', () => {
        const metaData = new FormulaMetaData();
        metaData.variablesUsed = ['Length'];
        metaData.formulasUsed = ['support1'];
        metaData.errors = ['error1'];

        const dto = FormulaMetaData.toDto(metaData);
        dto.variablesUsed.push('extra');
        dto.formulasUsed.push('extra');
        dto.errors.push('extra');

        expect(metaData.variablesUsed).toEqual(['Length']);
        expect(metaData.formulasUsed).toEqual(['support1']);
        expect(metaData.errors).toEqual(['error1']);
      });
    });
  });

  describe('Formula', () => {
    describe('composeAutoFormulaId', () => {
      it('should return an id starting with the autoformulaIdPrefix when given a unit', () => {
        const id = Formula.composeAutoFormulaId("ft");

        expect(id.startsWith(Formula.autoformulaIdPrefix)).toBe(true);
        expect(id).toBe(`${Formula.autoformulaIdPrefix}ft`);
      });

      it('should handle undefined unit by appending empty string to prefix', () => {
        const id = Formula.composeAutoFormulaId(undefined);

        expect(id).toBe(Formula.autoformulaIdPrefix);
      });
    });

    describe('constructor', () => {
      it('should initialize all fields to default values when created with no arguments', () => {
        const f = new Formula();

        expect(f).toBeTruthy();
        expect(f.id).toBeNull();
        expect(f.name).toBe('');
        expect(f.variables).toEqual([]);
        expect(f.unit).toBe('');
        expect(f.formulaDefinition).toBe('');
        expect(f.isDeleted).toBe(false);
        expect(f.formulaMetaData).toBeTruthy();
      });
    });

    describe('fromDto', () => {
      it('should map all fields from dto to Formula when dto is fully populated', () => {
        const dto = new FormulaDto();
        dto.name = 'hello';
        dto.variables = [variable1];
        dto.unit = 'sqft';
        dto.formulaDefinition = 'Length * 10';
        dto.isDeleted = false;

        const result = Formula.fromDto(dto);

        expect(result.name).toBe('hello');
        expect(result.variables).toEqual([variable1]);
        expect(result.unit).toBe('sqft');
        expect(result.formulaDefinition).toBe('Length * 10');
      });

      it('should default unit to empty string when dto unit is undefined', () => {
        const dto = new FormulaDto();
        dto.name = 'hello';
        dto.variables = [];
        dto.unit = undefined;

        const result = Formula.fromDto(dto);

        expect(result.unit).toBe('');
      });

      it('should populate formulaMetaData when dto has no formulaMetaData', () => {
        const dto = new FormulaDto();
        dto.name = 'hello';
        dto.variables = [variable1];
        dto.formulaDefinition = 'Length * 5';
        dto.formulaMetaData = undefined;

        const result = Formula.fromDto(dto);

        expect(result.formulaMetaData).toBeTruthy();
        expect(result.formulaMetaData.variablesUsed).toContain('Length');
      });

      it('should use existing formulaMetaData when dto already has formulaMetaData defined', () => {
        const existingMetaData = new FormulaMetaData();
        existingMetaData.isProcedure = true;
        existingMetaData.variablesUsed = ['Length', 'Width'];
        existingMetaData.formulasUsed = ['support1'];
        existingMetaData.hasDefinitionError = true;

        const dto = new FormulaDto();
        dto.name = 'hello';
        dto.variables = [variable1];
        dto.formulaDefinition = 'Length * Width';
        dto.formulaMetaData = FormulaMetaData.toDto(existingMetaData);

        const result = Formula.fromDto(dto);

        expect(result.formulaMetaData.isProcedure).toBe(true);
        expect(result.formulaMetaData.variablesUsed).toEqual(['Length', 'Width']);
        expect(result.formulaMetaData.formulasUsed).toEqual(['support1']);
        expect(result.formulaMetaData.hasDefinitionError).toBe(true);
      });
    });

    describe('toDto', () => {
      it('should map all Formula fields back to a FormulaDto', () => {
        const f = new Formula();
        f.id = 'abc';
        f.name = 'goodbye';
        f.unit = 'ft';
        f.variables = [variable1];
        f.formulaDefinition = 'Length * 2';
        f.isDeleted = true;

        const dto = Formula.toDto(f);

        expect(dto.id).toBe('abc');
        expect(dto.name).toBe('goodbye');
        expect(dto.unit).toBe('ft');
        expect(dto.variables).toEqual([variable1]);
        expect(dto.formulaDefinition).toBe('Length * 2');
        expect(dto.isDeleted).toBe(true);
        expect(dto.formulaMetaData).toBeTruthy();
      });
    });

    describe('isAutoFormula', () => {
      it('should return true when formula id starts with autoformulaIdPrefix', () => {
        const f = new Formula();
        f.id = Formula.composeAutoFormulaId("ft");

        expect(Formula.isAutoFormula(f)).toBe(true);
      });

      it('should return falsy when formula is null', () => {
        expect(Formula.isAutoFormula(null)).toBeFalsy();
      });

      it('should return false when formula id is a regular guid', () => {
        const f = new Formula();
        f.id = Guid.create().toString();

        expect(Formula.isAutoFormula(f)).toBe(false);
      });
    });

    describe('isAutoFormulaId', () => {
      it('should return true when id starts with autoformulaIdPrefix', () => {
        const id = Formula.composeAutoFormulaId("ft");

        expect(Formula.isAutoFormulaId(id)).toBe(true);
      });

      it('should return false when id is a regular guid', () => {
        const id = Guid.create().toString();

        expect(Formula.isAutoFormulaId(id)).toBe(false);
      });

      it('should return falsy when id is null or undefined', () => {
        expect(Formula.isAutoFormulaId(null)).toBeFalsy();
        expect(Formula.isAutoFormulaId(undefined)).toBeFalsy();
      });
    });

    describe('decomposeAutoFormulaId', () => {
      it('should return the unit portion when given a valid auto formula id', () => {
        const id = Formula.composeAutoFormulaId("ft");
        const unit = Formula.decomposeAutoFormulaId(id);

        expect(unit).toBe("ft");
      });
    });
  });

  describe('FormulaResult', () => {
    it('should default all fields to empty/zero when constructed with null arguments', () => {
      const formulaResult = new FormulaResult(null, null, null, null);

      expect(formulaResult.id).toBe("");
      expect(formulaResult.name).toBe("");
      expect(formulaResult.value).toBe(0);
      expect(formulaResult.unit).toBe("");
    });

    it('should default all fields to empty/zero when constructed with no arguments', () => {
      const res = new FormulaResult();

      expect(res.id).toBe("");
      expect(res.name).toBe("");
      expect(res.unit).toBe("");
      expect(res.value).toBe(0);
    });

    it('should store provided values when constructed with explicit arguments', () => {
      const res = new FormulaResult("id1", "Area", 42.5, "sqft");

      expect(res.id).toBe("id1");
      expect(res.name).toBe("Area");
      expect(res.value).toBe(42.5);
      expect(res.unit).toBe("sqft");
    });
  });

  describe('VariableValue', () => {
    it('should store name, value, and unit when constructed with all arguments', () => {
      const res = new VariableValue("test", 5, "ft");

      expect(res.name).toBe("test");
      expect(res.value).toBe(5);
      expect(res.unit).toBe("ft");
    });

    it('should leave optional fields undefined when not provided', () => {
      const res = new VariableValue("test", 5, "ft");

      expect(res.valueName).toBeUndefined();
      expect(res.drawingId).toBeUndefined();
      expect(res.annotationId).toBeUndefined();
    });

    it('should store all optional fields when constructed with all arguments', () => {
      const res = new VariableValue("test", 5, "ft", "choice-name", "drawing-1", "annotation-1");

      expect(res.valueName).toBe("choice-name");
      expect(res.drawingId).toBe("drawing-1");
      expect(res.annotationId).toBe("annotation-1");
    });
  });
});
