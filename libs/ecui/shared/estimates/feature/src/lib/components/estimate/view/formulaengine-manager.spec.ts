import { FormulaEngineManager } from './formulaengine-manager';
import { Formula, Variable, VariableValue, FormulaMetaData, FormulaTools } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitRepository } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitBase, UnitDto, UnitTypeDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { Estimate, EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { of } from 'rxjs';

describe('formulaEngineManager', () => {
    let estimate: Estimate;
    let formulaEngineManager: FormulaEngineManager;
    //let repository: UnitRepository;
    const unitTypeName = "Length";
    const unitName = "Feet";
    const unitCode = "ft";
    let unitDto: UnitDto;
    let unitTypeDto: UnitTypeDto;
    let estimateItem: EstimateItem;
    let variable1: Variable;
    let variable2: Variable;
    let variableValues: VariableValue[];

    let formula: Formula;

    beforeEach(() => {
        formulaEngineManager = new FormulaEngineManager(undefined, undefined, undefined);

        estimate = new Estimate("", "");
        unitDto = new UnitDto();
        unitTypeDto = new UnitTypeDto("1", unitTypeName);
        unitDto.code = unitCode;
        unitDto.name = unitName;
        unitDto.unitTypeId = "1";

        const repositoryByKey = UnitRepository.loadFromUnitsAndTypes([unitDto], [unitTypeDto], "Number");

        estimateItem = new EstimateItem(estimate, "1");
        estimateItem.estimate.units = repositoryByKey;
        estimateItem.takeoffUnit = "ft";

        formula = new Formula();
        formula.unit = "ft";
        formula.formulaDefinition = "Length of Wall 1 + Length of Wall 2";

        variable1 = new Variable();
        variable1.name = "Length of Wall 1";
        variable1.unit = "ft";

        variable2 = new Variable();
        variable2.name = "Length of Wall 2";
        variable2.unit = "ft";

        formula.variables = [variable1, variable2];

        variableValues = [ new VariableValue(variable1.name, 5, variable1.unit), new VariableValue(variable2.name, 8, variable2.unit) ];
    });

    it('should be created', () => {
        //console.log("formulaEngineManager - create");
        expect(formulaEngineManager).toBeTruthy();
    });

    it('should errorMessagesToString', () => {
        const error: { message: string; lineNumber: number; columnNumber: number;} =  { message: "", lineNumber: 0, columnNumber: 0};
        error.message = "hello";

        let result = FormulaEngineManager.errorMessagesToString(error, undefined);
        let contains = result.includes("hello");
        expect(contains).toBe(true);
        contains = result.includes("55");
        expect(contains).toBe(false);
        contains = result.includes("88");
        expect(contains).toBe(false);
        FormulaEngineManager.errorMessagesToString(error, {translate: () => 'Error at Line [[lineNumber]], Column [[columnNumber]]:'});

        error.lineNumber = 55;

        result = FormulaEngineManager.errorMessagesToString(error, undefined);
        contains = result.includes("hello");
        expect(contains).toBe(true);
        contains = result.includes("55");
        expect(contains).toBe(true);
        contains = result.includes("88");
        expect(contains).toBe(false);
        FormulaEngineManager.errorMessagesToString(error, {translate: () => 'Error at Line [[lineNumber]], Column [[columnNumber]]:'});

        error.columnNumber = 88;

        result = FormulaEngineManager.errorMessagesToString(error, undefined);
        contains = result.includes("hello");
        expect(contains).toBe(true);
        contains = result.includes("55");
        expect(contains).toBe(true);
        contains = result.includes("88");
        expect(contains).toBe(true);
        FormulaEngineManager.errorMessagesToString(error, {translate: () => 'Error at Line [[lineNumber]], Column [[columnNumber]]:'});
    });

    it('should clone', () => {
        let formulaCloned = FormulaEngineManager.cloneFormula(formula);
        expect(formulaCloned.formulaDefinition).toBe(formula.formulaDefinition);
        expect(formulaCloned.variables.length).toBe(formula.variables.length);
    });

    // Problems:
    // 1. toIdentifier not found (in createVariableNameMap)
    // 2. Test hangs

    // it('should transformForEval', () => {
    //     let formulaCloned = FormulaEngineManager.cloneFormula(formula);
    //     let map = FormulaEngineManager.createVariableNameMap(formulaCloned.variables.map(v => v.name));
    //     let fomulaTransformed = FormulaEngineManager.transformForEval(formulaCloned, map);
    //     let newName = "";
    //     Object.keys(map).forEach(key => { if (map[key] == formulaCloned.variables[0].name) newName = key;});
    //     console.log("transformForEval: " + newName);

    //     expect(fomulaTransformed.formulaDefinition.indexOf(newName)).toBeGreaterThanOrEqual(0);
    // });


    // it('should evaluateFormulaLocally', () => {
    //     const units = [];
    //     units.push(new UnitWithCode("ft", new UnitBase("feet", "Length", 1, 1)));
    //     units.push(new UnitWithCode("in", new UnitBase("inch", "Length", 1, 1)));
    //     units.push(new UnitWithCode("sqft", new UnitBase("square feet", "Area", 1, 1)));

    //     const result = FormulaEngineManager.evaluateFormulaLocally(formula, [], (code: string) => units.firstOrDefault(unit => unit.code === code));
    //     expect(result.errors.length).toBe(0);

    // });

    it('should clone', () => {
        let formulaCloned = FormulaEngineManager.cloneFormula(formula);
        expect(formulaCloned.formulaDefinition).toBe(formula.formulaDefinition);
        expect(formulaCloned.variables.length).toBe(formula.variables.length);
    });

    // Problems:
    // 1. toIdentifier not found (in createVariableNameMap)
    // 2. Test hangs

    it('should transformForEval', () => {
        let map = FormulaEngineManager.createVariableNameMap(formula.variables.map(v => v.name));
        let fomulaTransformed = FormulaEngineManager.transformForEval(formula, formula.variables, map);
        let newName = Object.values(map)[0];
        expect(fomulaTransformed.formulaDefinition.indexOf(newName)).toBeGreaterThanOrEqual(0);

        // else paths
        FormulaEngineManager.transformForEval(formula, undefined, map);

        const backup = formula.formulaDefinition;
        formula.formulaDefinition = undefined;
        FormulaEngineManager.transformForEval(formula, formula.variables, map);
        formula.formulaDefinition = backup;

        spyOn(FormulaTools, 'replaceStrings').and.throwError('error');
        FormulaEngineManager.transformForEval(formula, formula.variables, map);
    });

    it('should evaluateFormulaLocally', () => {
        const units = [];
        units.push(new UnitWithCode("ft", new UnitBase("feet", "Length", "Length", 1, 1)));
        units.push(new UnitWithCode("in", new UnitBase("inch", "Length", "Length", 1, 1)));
        units.push(new UnitWithCode("sqft", new UnitBase("square feet", "Area", "Area", 1, 1)));

        FormulaEngineManager.unitTesting = true;
        const result = FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, variableValues, (code: string) => units.firstOrDefault(unit => unit.code === code));
        expect(result.errors.length).toBe(0);
        FormulaEngineManager.unitTesting = false;

        // else paths
        FormulaEngineManager.evaluateFormulaLocally(formula, undefined, variableValues, (code: string) => units.firstOrDefault(unit => unit.code === code));

        spyOn(FormulaEngineManager, 'evaluateWithFunction').and.returnValue({ result: 0, error: "error" } as any);
        FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, variableValues, (code: string) => units.firstOrDefault(unit => unit.code === code));

        formula.formulaDefinition = ' ';
        FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, variableValues, (code: string) => units.firstOrDefault(unit => unit.code === code));
        FormulaEngineManager.canEvaluateLocally(formula);
    });

    it('should evaluateFormulaLocally return result of resultVariableValue unit as formula unit when there is only one variable used in the formula definition', () => {
      const units = [];
      units.push(new UnitWithCode("ft", new UnitBase("feet", "Length", "Length", 1, 1)));

      formula.formulaDefinition = "Length of Wall 1";
      formula.variables = [variable1];

      const result = FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, variableValues, (code: string) => units.firstOrDefault(unit => unit.code === code));
      expect(result.resultVariableValue.unit).toBe(formula.unit);
      
      // else path
      formula.variables.push(variable2);
      spyOn(FormulaEngineManager, 'evaluateWithFunction').and.throwError('error');
      FormulaEngineManager.evaluateFormulaLocally(formula, formula.variables, variableValues, (code: string) => units.firstOrDefault(unit => unit.code === code));
    });

    // it('should getFormulaFromEstItem', () => {

    //     console.log("formulaEngineManager - getFormulaFromEstItem");

    //     let observable$ = formulaEngineManager.getFormulaFromEstItem(estimateItem);
    //     expect(observable$).toBeTruthy();
    //     /*
    //     observable$.subscribe(formula => {
    //           expect(formula).toBeTruthy();
    //       });
    //     */
    //     //estimateItem.formulaDefinition = "";

    //     //formulaEngineManager.getFormulaFromEstItem(estimateItem).subscribe(formula => {
    //     //    expect(formula.formulaDefinition).toBe(unitTypeName);
    //     //});

    // });

    // it('should evaluate item', () => {
    //     console.log("formulaEngineManager - evaluate item");

    //     let values = [{ name: variable1.name, unit: variable1.unit, value: 4 }, { name: variable2.name, unit: variable2.unit, value: 12 }];
    //     let observable$ = formulaEngineManager.evaluate(estimateItem, values);

    //     expect(observable$).toBeTruthy();
    //     /*
    //     observable$.subscribe(results => {
    //         expect(results.length).toBe(1);
    //         expect(results[0].resultVariableValue.value).toBe(4+12);
    //     });
    //     */
    // });

    // it('should evaluate assembly', () => {
    //     console.log("formulaEngineManager - evaluate assembly");
    //     let values = [{ name: variable1.name, unit: variable1.unit, value: 4 }, { name: variable2.name, unit: variable2.unit, value: 12 }];
    //     let member = new EstimateItemParentHeader(estimate, "2");

    //     estimateItem.assemblyHeaderId = "99";

    //     member.description = "member";
    //     member.takeoffUnit = "ft";
    //     member.assemblyHeaderId = "99";
    //     member.assemblyMemberId = "150";
    //     member.parentItemId = "1";
    //     member.parentItems = [estimateItem];
    //     //member.formulaDefinition = estimateItem.formulaDefinition;// variable1.name + " + 1";
    //     //member.formulaUnit = estimateItem.formulaUnit;
    //     //member.formulaVariables = estimateItem.formulaVariables;

    //     estimateItem.childItems = [member];

    //     let observable$ = formulaEngineManager.evaluate(estimateItem, values);
    //     expect(observable$).toBeTruthy();
    //     /*
    //     observable$.subscribe(results => {
    //           expect(results.length).toBe(2);
    //           expect(results[0].resultVariableValue.value).toBe(4+12);
    //           expect(results[1].resultVariableValue.value).toBe(4+12);
    //       });
    //     */
    // });

    it('coverage', () => {
        const mockFeSvc = <any> {
            validateFormula: () => of({}), validateFormulas: () => of({}),
            evaluateFormula: () => of({}), evaluateFormulas: () => of([])
        };
        formulaEngineManager = new FormulaEngineManager(undefined, undefined, mockFeSvc);

        expect(formulaEngineManager.validateFormulas([formula], [variable1, variable2])).toBeDefined();
        expect(formulaEngineManager.validateFormula(formula)).toBeDefined();
        expect(formulaEngineManager.validateFormula(new Formula())).toBeDefined();

        formula.formulaMetaData = new FormulaMetaData();
        formula.formulaMetaData.errors = ['error'];
        expect(formulaEngineManager.evaluateFormula(formula, variableValues, undefined)).toBeDefined();
        expect(formulaEngineManager.evaluateFormulas([formula], [variable1, variable2], variableValues, undefined)).toBeDefined();

        // else paths/catches
        formulaEngineManager.emptyFormulaEvaluateResult(undefined);

        const errForm = new Formula();
        errForm.formulaMetaData = formula.formulaMetaData;
        formula.formulaMetaData = undefined;
        formulaEngineManager.evaluateFormulas([formula, errForm], [variable1, variable2], variableValues, undefined);

        // const func = FormulaEngineManager.createLocalEvaluateFunction("throw('error')", true);
        // FormulaEngineManager.evaluateWithFunction(func, undefined);
    })
});
