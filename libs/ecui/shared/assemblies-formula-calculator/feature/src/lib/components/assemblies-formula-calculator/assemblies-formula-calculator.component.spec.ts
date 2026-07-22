import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, Subject, throwError } from 'rxjs';

import { TranslocoService } from '@jsverse/transloco';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula, Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import { SuggestionSelection, CodeNumberAndNameSearchType } from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';

import { AssembliesFormulaCalculatorComponent } from './assemblies-formula-calculator.component';
import { AssembliesFormulaCalculatorStatus } from '@hcworkspace/ecui/shared/assemblies-formula-calculator/model';
import { AssembliesFormulaCalculatorVariable } from './assemblies-formula-calculator-variable';

describe('AssembliesFormulaCalculatorComponent', () => {
  let component: AssembliesFormulaCalculatorComponent;
  let fixture: ComponentFixture<AssembliesFormulaCalculatorComponent>;

  const events$ = new Subject<any>();

  const translocoStub: Partial<TranslocoService> = {
    translate: (<T = string>(key: any) => key as T) as any,
    langChanges$: of('en'),
    events$: events$ as any,
    config: { reRenderOnLangChange: false } as any,
  };

  const formulaEngineManagerStub: Partial<FormulaEngineManager> = {
    emptyFormulaEvaluateResult: jest.fn() as any,
    evaluateFormula: jest.fn() as any,
  };

  const createFormula = (overrides: Partial<Formula> = {}): Formula => {
    const formula = new Formula();
    formula.id = 'formula-1';
    formula.name = 'Test Formula';
    formula.unit = 'EA';
    formula.formulaDefinition = 'A + B';
    formula.variables = [];
    Object.assign(formula, overrides);
    if (formula.variables?.length) {
      formula.formulaMetaData.variablesUsed = formula.variables.map((v) => v.name);
    }
    return formula;
  };

  const createVariable = (overrides: Partial<Variable> = {}): Variable => {
    const variable = new Variable('var-1', 'Length', 'FT');
    variable.initialValue = 10;
    variable.minimum = 0;
    variable.maximum = 100;
    variable.order = 0;
    Object.assign(variable, overrides);
    return variable;
  };

  const createVariableWithChoices = (): Variable => {
    const variable = new Variable('var-choice', 'Size', 'IN');
    variable.initialValue = 1;
    variable.order = 0;
    const small = new VariableChoice();
    small.code = 1;
    small.name = 'Small';
    small.order = 1;

    const medium = new VariableChoice();
    medium.code = 2;
    medium.name = 'Medium';
    medium.order = 2;

    const large = new VariableChoice();
    large.code = 3;
    large.name = 'Large';
    large.order = 3;

    variable.choices = [small, medium, large];
    return variable;
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    (formulaEngineManagerStub.emptyFormulaEvaluateResult as jest.Mock).mockImplementation((_: any) => ({
      resultVariableValue: { value: 123, unit: 'EA' },
    }));
    (formulaEngineManagerStub.evaluateFormula as jest.Mock).mockImplementation(() =>
      of({
        resultVariableValue: { value: 456, unit: 'EA' },
        errors: [],
        userErrorMessages: [],
        userWarningMessages: [],
      } as any)
    );

    await TestBed.configureTestingModule({
      imports: [AssembliesFormulaCalculatorComponent],
      providers: [
        { provide: TranslocoService, useValue: translocoStub },
        { provide: FormulaEngineManager, useValue: formulaEngineManagerStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AssembliesFormulaCalculatorComponent);
    component = fixture.componentInstance;

    const defaultFormula = createFormula();
    const mockUnit = { code: 'EA', name: 'Each', id: '1', symbol: 'ea' } as any as UnitWithCode;
    const mockRepo = new RepositoryByKey<UnitWithCode>('code');
    mockRepo.add(mockUnit);

    fixture.componentRef.setInput('formula', defaultFormula);
    fixture.componentRef.setInput('unitByCodeRepository', mockRepo);

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('isEditMember', () => {
    it('should default isEditMember to false when no input is provided', () => {
      expect(component.isEditMember()).toBe(false);
    });

    it('should reflect isEditMember as true when set to true', () => {
      fixture.componentRef.setInput('isEditMember', true);
      fixture.detectChanges();
      expect(component.isEditMember()).toBe(true);
    });
  });

  describe('resultPlaceholder', () => {
    it('should return calculating text when status is Calculating', () => {
      component.assembliesFormulaCalculatorState.setStatus(AssembliesFormulaCalculatorStatus.Calculating);
      expect(component.resultPlaceholder()).toBe('takeoffCalculator.calculating');
    });

    it('should return loading text when status is Loading', () => {
      component.assembliesFormulaCalculatorState.setStatus(AssembliesFormulaCalculatorStatus.Loading);
      expect(component.resultPlaceholder()).toBe('takeoffCalculator.loading');
    });

    it('should return empty string when status is None', () => {
      component.assembliesFormulaCalculatorState.setStatus(AssembliesFormulaCalculatorStatus.None);
      expect(component.resultPlaceholder()).toBe('');
    });
  });

  describe('setFormula', () => {
    it('should complete calculation when formula variables are set', () => {
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();
      const variable = createVariable({ name: 'Length', initialValue: 5 });
      const formula = createFormula({
        name: 'Area Calculator',
        variables: [variable],
        formulaDefinition: 'Length * 2',
        unit: 'SF',
      });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(evaluateSpy).toHaveBeenCalledWith(formula, expect.any(Array), expect.any(Function));
      expect(component.assembliesFormulaCalculatorState.formulaResult().name).toBe('Area Calculator');
      expect(component.assembliesFormulaCalculatorVariablesList.length).toBe(1);
      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
      expect(component.assembliesFormulaCalculatorState.formulaResult().value).toBe(456);
    });

    it('should create variable controls for each variable when multiple variables are provided', () => {
      const length = createVariable({ id: 'v1', name: 'Length', initialValue: 10 });
      const width = createVariable({ id: 'v2', name: 'Width', initialValue: 5 });
      const height = createVariable({ id: 'v3', name: 'Height', initialValue: 2 });
      const formula = createFormula({
        variables: [length, width, height],
        formulaDefinition: 'Length * Width * Height',
      });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.assembliesFormulaCalculatorVariablesList.length).toBe(3);
      expect(component.assembliesFormulaCalculatorState.valuesList().length).toBe(3);
    });

    it('should set status to None when formula is set and has a definition', () => {
      const formula = createFormula();
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });

    it('should mark variable as having choices when formula variable has choices defined', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size * 10' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.assembliesFormulaCalculatorVariablesList.length).toBe(1);
      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      expect(calcVar.hasChoices()).toBe(true);
      expect(calcVar.choicesSearchProvider).toBeTruthy();
    });

    it('should store empty name in formula result when formula name is empty', () => {
      const formula = createFormula({ name: '', formulaDefinition: 'X * Y' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.assembliesFormulaCalculatorState.formulaResult().name).toBe('');
    });

    it('should produce empty variable list when formula has no variables', () => {
      const formula = createFormula({ variables: [], formulaDefinition: 'C + D' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.assembliesFormulaCalculatorVariablesList).toEqual([]);
      expect(component.assembliesFormulaCalculatorState.variablesList().length).toBe(0);
    });

    it('should call emptyFormulaEvaluateResult when formula has no definition', () => {
      const emptyFormulaSpy = formulaEngineManagerStub.emptyFormulaEvaluateResult as jest.Mock;

      const formula = createFormula({
        formulaDefinition: '',
        id: 'empty-formula',
        name: 'Empty Formula',
        unit: 'SF',
      });

      emptyFormulaSpy.mockClear();
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(emptyFormulaSpy).toHaveBeenCalledWith(formula);
      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
      expect(component.assembliesFormulaCalculatorState.formulaResult().name).toBe('Empty Formula');
    });

    it('should default to empty name in formula result when formula name is undefined', () => {
      const formula = createFormula({ formulaDefinition: 'P / Q' });
      formula.name = undefined as any;
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.assembliesFormulaCalculatorState.formulaResult().name).toBe('');
    });

    it('should call formulaLoaded on state when formula changes', () => {
      const formula = createFormula({ formulaDefinition: 'X * Y' });
      const formulaLoadedSpy = jest.spyOn(component.assembliesFormulaCalculatorState, 'formulaLoaded');

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(formulaLoadedSpy).toHaveBeenCalledWith(formula);
    });

    it('should create variable controls matching formula variables when formula is set', () => {
      const variable1 = createVariable({ id: 'v1', name: 'Length' });
      const variable2 = createVariable({ id: 'v2', name: 'Width' });
      const formula = createFormula({
        variables: [variable1, variable2],
        formulaDefinition: 'Length + Width',
      });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.assembliesFormulaCalculatorVariablesList.length).toBe(2);
      expect(component.assembliesFormulaCalculatorVariablesList[0].variable.name).toBe('Length');
      expect(component.assembliesFormulaCalculatorVariablesList[1].variable.name).toBe('Width');
    });

    it('should create values list with name and initial value for each variable when formula is set', () => {
      const variable = createVariable({ name: 'TestVar', initialValue: 15 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'TestVar + 5' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const values = component.assembliesFormulaCalculatorState.valuesList();
      expect(values.length).toBe(1);
      expect(values[0].name).toBe('TestVar');
      expect(values[0].value).toBe(15);
    });

    it('should automatically call calculate when all variables have initial values', () => {
      const variable1 = createVariable({ name: 'Length', initialValue: 10 });
      const variable2 = createVariable({ name: 'Width', initialValue: 5 });
      const variable3 = createVariable({ name: 'Height', initialValue: 2 });
      const formula = createFormula({
        variables: [variable1, variable2, variable3],
        formulaDefinition: 'Length * Width * Height',
        unit: 'CF',
      });

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(evaluateSpy).toHaveBeenCalled();
      expect(component.assembliesFormulaCalculatorVariablesList.length).toBe(3);
      expect(component.assembliesFormulaCalculatorVariablesList.every((v) => v.textInputLogic.hasValue)).toBe(true);
    });
  });

  describe('onEnteringVariableValue', () => {
    it('should reset formula result value to 0 when a keypress event occurs in a variable field', () => {
      const variable = new AssembliesFormulaCalculatorVariable(createVariable());
      const event = new KeyboardEvent('keypress');
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();

      component.assembliesFormulaCalculatorState.setFormulaResultValue(100);
      component.onEnteringVariableValue(event, variable);
      fixture.detectChanges();

      expect(component.assembliesFormulaCalculatorState.formulaResult().value).toBe(0);
      expect(evaluateSpy).not.toHaveBeenCalled();
    });
  });

  describe('onChangeVariableValue', () => {
    let assemblyCalcVariable: AssembliesFormulaCalculatorVariable;
    const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;

    beforeEach(() => {
      const variable = createVariable({ name: 'TestVar', initialValue: 10 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'TestVar * 3' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();
      assemblyCalcVariable = component.assembliesFormulaCalculatorVariablesList[0];
      evaluateSpy.mockClear();
    });

    it('should return early if textInputLogic has error', () => {
      assemblyCalcVariable.textInputLogic.errorCode = 'someError';
      component.onChangeVariableValue(assemblyCalcVariable);
      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should validate the variable', () => {
      const validateSpy = jest.spyOn(assemblyCalcVariable, 'validateValue');
      assemblyCalcVariable.textInputLogic.setValueDirect(20);
      component.onChangeVariableValue(assemblyCalcVariable);
      expect(validateSpy).toHaveBeenCalled();
    });

    it('should return early when validateVariable reports blocking error', () => {
      const updateSpy = jest.spyOn(component.assembliesFormulaCalculatorState, 'updateValueChange');
      assemblyCalcVariable.textInputLogic.setValueDirect(20);
      assemblyCalcVariable.textInputLogic.errorCode = 'blockingError';
      component.onChangeVariableValue(assemblyCalcVariable);
      expect(updateSpy).not.toHaveBeenCalled();
      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should update value in state and trigger calculation when value changes without error', () => {
      assemblyCalcVariable.textInputLogic.setValueDirect(25);
      evaluateSpy.mockClear();
      component.onChangeVariableValue(assemblyCalcVariable);

      const updatedValue = component.assembliesFormulaCalculatorState.valuesList().find((v) => v.name === 'TestVar');
      expect(updatedValue?.value).toBe(25);
      expect(evaluateSpy).toHaveBeenCalled();
      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });

    it('should not trigger calculation when value has blocking error', () => {
      assemblyCalcVariable.textInputLogic.errorCode = 'someBlockingError';
      component.onChangeVariableValue(assemblyCalcVariable);
      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should skip calculation when another field has an error', () => {
      const variable1 = createVariable({ id: 'v1', name: 'Length', initialValue: 10 });
      const variable2 = createVariable({ id: 'v2', name: 'Width', initialValue: 5 });
      const formula = createFormula({ variables: [variable1, variable2], formulaDefinition: 'Length + Width' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      evaluateSpy.mockClear();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      const otherVar = component.assembliesFormulaCalculatorVariablesList[1];
      otherVar.textInputLogic.errorCode = 'someError';

      calcVar.textInputLogic.setValueDirect(12);
      component.onChangeVariableValue(calcVar);

      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should allow calculation with warning-only errors (valueBelowMinWarn)', () => {
      const formula = createFormula({
        variables: [createVariable({ name: 'TestVar', minimum: 5, maximum: 100, initialValue: 10 })],
        formulaDefinition: 'TestVar * 2',
      });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(2); // Below minimum
      evaluateSpy.mockClear();
      component.onChangeVariableValue(calcVar);

      expect(calcVar.textInputLogic.errorCode).toBe(AssembliesFormulaCalculatorVariable.valueBelowMinWarnCode);
      expect(evaluateSpy).toHaveBeenCalled();
    });

    it('should allow calculation with warning-only errors (valueAboveMaxWarn)', () => {
      const formula = createFormula({
        variables: [createVariable({ name: 'TestVar', minimum: 5, maximum: 100, initialValue: 10 })],
        formulaDefinition: 'TestVar * 2',
      });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(150); // Above maximum
      evaluateSpy.mockClear();
      component.onChangeVariableValue(calcVar);

      expect(calcVar.textInputLogic.errorCode).toBe(AssembliesFormulaCalculatorVariable.valueAboveMaxWarnCode);
      expect(evaluateSpy).toHaveBeenCalled();
    });

    it('should set choiceName when variable has matching choice', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size * 2' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(2); // Medium choice code
      component.onChangeVariableValue(calcVar);

      const updatedValue = component.assembliesFormulaCalculatorState.valuesList().find((v) => v.name === 'Size');
      expect(updatedValue?.valueName).toBe('Medium');
    });

    it('should handle updating existing value with valueName', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size * 2' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(3); // Large choice
      component.onChangeVariableValue(calcVar);

      const updatedValue = component.assembliesFormulaCalculatorState.valuesList().find((v) => v.name === 'Size');
      expect(updatedValue?.valueName).toBe('Large');
      expect(updatedValue?.value).toBe(3);
    });

    it('should handle variable without choices when updating value', () => {
      const variable = createVariable({ name: 'TestVar', initialValue: 10 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'TestVar * 2' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(50);
      component.onChangeVariableValue(calcVar);

      const updatedValue = component.assembliesFormulaCalculatorState.valuesList().find((v) => v.name === 'TestVar');
      expect(updatedValue?.value).toBe(50);
      expect(updatedValue?.valueName).toBeUndefined();
    });

    it('should not update value when choice code does not match any choice', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size * 2' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(999);
      component.onChangeVariableValue(calcVar);

      const updatedValue = component.assembliesFormulaCalculatorState.valuesList().find((v) => v.name === 'Size');
      expect(updatedValue?.value).toBe(999);
      expect(updatedValue?.valueName).toBeUndefined();
    });
  });

  describe('onVariableChoiceSelected', () => {
    it('should set textInputLogic value to selected choice code when a choice is selected', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size / 2' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      const selection = new SuggestionSelection();
      selection.suggestion = new CodeNumberAndNameSearchType({ code: 3, name: 'Large', order: 3 }, '');

      component.onVariableChoiceSelected(selection, calcVar);

      expect(calcVar.textInputLogic.floatingPointValue).toBe(3);
    });

    it('should update state with selected choice and trigger calculation when a valid choice is selected', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size + 1' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      const selection = new SuggestionSelection();
      selection.suggestion = new CodeNumberAndNameSearchType({ code: 2, name: 'Medium', order: 2 }, '');
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();

      component.onVariableChoiceSelected(selection, calcVar);

      const updatedValue = component.assembliesFormulaCalculatorState.valuesList().find((v) => v.name === 'Size');
      expect(calcVar.textInputLogic.floatingPointValue).toBe(2);
      expect(updatedValue?.valueName).toBe('Medium');
      expect(evaluateSpy).toHaveBeenCalled();
    });

    it('should not update state or trigger calculation when no matching choice is found', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size - 1' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      jest.spyOn(calcVar.choicesSearchProvider, 'getSelectedObject').mockReturnValue(null as any);
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();

      const selection = new SuggestionSelection();
      component.onVariableChoiceSelected(selection, calcVar);

      expect(evaluateSpy).not.toHaveBeenCalled();
    });
  });

  describe('onVariableChoiceEntered', () => {
    it('should clear error code and set noMatchesFound if no match', () => {
      const variableWithChoices = createVariableWithChoices();
      const calcVar = new AssembliesFormulaCalculatorVariable(variableWithChoices);
      calcVar.textInputLogic.setValueDirect(999); // Non-existent choice
      calcVar.textInputLogic.errorCode = 'previousError';

      component.onVariableChoiceEntered(calcVar);

      expect(calcVar.textInputLogic.errorCode).toBe('noMatchesFound');
    });

    it('should update state and trigger calculation when a valid choice code is entered', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size ^ 2' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(2); // Medium choice code
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();

      component.onVariableChoiceEntered(calcVar);

      const updatedValue = component.assembliesFormulaCalculatorState.valuesList().find((v) => v.name === 'Size');
      expect(calcVar.textInputLogic.errorCode).toBe('');
      expect(updatedValue?.valueName).toBe('Medium');
      expect(evaluateSpy).toHaveBeenCalled();
    });
  });

  describe('unitByCodeRepository', () => {
    it('should pass unitByCodeRepository to calculate when changed', () => {
      const mockUnit = { code: 'EA', name: 'Each', id: '1', symbol: 'ea' } as any as UnitWithCode;
      const mockRepo = new RepositoryByKey<UnitWithCode>('code');
      mockRepo.add(mockUnit);

      fixture.componentRef.setInput('unitByCodeRepository', mockRepo);
      fixture.detectChanges();

      expect(component.unitByCodeRepository()).toBe(mockRepo);
    });
  });

  describe('languageChanged', () => {
    it('should not throw when assembliesFormulaCalculatorVariablesList is undefined during language change', () => {
      component.assembliesFormulaCalculatorVariablesList = undefined as any;
      expect(() => {
        events$.next({ type: 'translationLoadSuccess', payload: { langName: 'jp' } });
      }).not.toThrow();
    });

    it('should update calculationResultLabel when language changes', () => {
      events$.next({ type: 'translationLoadSuccess', payload: { langName: 'fr' } });
      expect(component.calculationResultLabel()).toBe('takeoffCalculator.result');
    });

    it('should call localeChanged on calculationResultLogic when language changes', () => {
      const localeChangedSpy = jest.spyOn(component.calculationResultLogic, 'localeChanged');
      events$.next({ type: 'translationLoadSuccess', payload: { langName: 'de' } });
      expect(localeChangedSpy).toHaveBeenCalled();
    });

    it('should call localeChanged on all variable textInputLogic instances when language changes', () => {
      const variable = createVariable();
      const formula = createFormula({ variables: [variable], formulaDefinition: 'Length * Width' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      const localeChangedSpy = jest.spyOn(calcVar.textInputLogic, 'localeChanged');

      events$.next({ type: 'translationLoadSuccess', payload: { langName: 'es' } });

      expect(localeChangedSpy).toHaveBeenCalled();
    });
  });

  describe('calculate', () => {
    it('should call emptyFormulaEvaluateResult when formula has no definition and calculate is triggered', () => {
      const emptyFormulaSpy = formulaEngineManagerStub.emptyFormulaEvaluateResult as jest.Mock;
      emptyFormulaSpy.mockReturnValue({ resultVariableValue: { value: 999, unit: 'SF' } });

      const variable = createVariable({ name: 'TestVar', initialValue: 5 });
      const formula = createFormula({
        formulaDefinition: '',
        id: 'auto-formula',
        name: 'Auto Formula',
        unit: 'SF',
        variables: [variable],
      });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      emptyFormulaSpy.mockClear();

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(10);
      component.onChangeVariableValue(calcVar);

      expect(emptyFormulaSpy).toHaveBeenCalledWith(formula);
      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
      expect(component.assembliesFormulaCalculatorState.formulaResult().value).toBe(999);
      expect(component.assembliesFormulaCalculatorState.formulaResult().unit).toBe('SF');
    });

    it('should update formula result value when calculation succeeds', () => {
      const formula = createFormula({
        variables: [createVariable({ name: 'X', initialValue: 5 })],
        formulaDefinition: 'X * 100',
      });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
      expect(component.assembliesFormulaCalculatorState.formulaResult().value).toBe(456);
      expect(component.assembliesFormulaCalculatorState.errorMessage()).toBe('');
    });

    it('should handle result with errors array', () => {
      const variable = createVariable({ name: 'X', initialValue: 5 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'X + 10' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(
        of({
          resultVariableValue: { value: 15, unit: 'EA' },
          errors: [{ message: 'Calculation error 1' }, { message: 'Calculation error 2' }],
          userErrorMessages: [],
          userWarningMessages: [],
        } as any)
      );

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(10);
      component.onChangeVariableValue(calcVar);

      const errorMessage = component.assembliesFormulaCalculatorState.errorMessage();
      expect(errorMessage).toContain('Calculation error 1');
      expect(errorMessage).toContain('Calculation error 2');
      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });

    it('should handle result with userErrorMessages array', () => {
      const variable = createVariable({ name: 'Y', initialValue: 3 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'Y * 5' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(
        of({
          resultVariableValue: { value: 15, unit: 'EA' },
          errors: [],
          userErrorMessages: ['User error 1', 'User error 2'],
          userWarningMessages: [],
        } as any)
      );

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(6);
      component.onChangeVariableValue(calcVar);

      const errorMessage = component.assembliesFormulaCalculatorState.errorMessage();
      expect(errorMessage).toContain('User error 1');
      expect(errorMessage).toContain('User error 2');
      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });

    it('should handle result with userWarningMessages array', () => {
      const variable = createVariable({ name: 'Z', initialValue: 7 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'Z / 2' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(
        of({
          resultVariableValue: { value: 3.5, unit: 'EA' },
          errors: [],
          userErrorMessages: [],
          userWarningMessages: ['Warning 1', 'Warning 2'],
        } as any)
      );

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(14);
      component.onChangeVariableValue(calcVar);

      const warningMessage = component.assembliesFormulaCalculatorState.warningMessage();
      expect(warningMessage).toContain('Warning 1');
      expect(warningMessage).toContain('Warning 2');
      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });

    it('should handle result with both errors and warnings', () => {
      const variable = createVariable({ name: 'A', initialValue: 2 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'A ^ 2' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(
        of({
          resultVariableValue: { value: 4, unit: 'EA' },
          errors: [{ message: 'Error message' }],
          userErrorMessages: ['User error'],
          userWarningMessages: ['User warning'],
        } as any)
      );

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(3);
      component.onChangeVariableValue(calcVar);

      const errorMessage = component.assembliesFormulaCalculatorState.errorMessage();
      const warningMessage = component.assembliesFormulaCalculatorState.warningMessage();
      expect(errorMessage).toContain('Error message');
      expect(errorMessage).toContain('User error');
      expect(warningMessage).toContain('User warning');
      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
    });

    it('should handle null/undefined result from evaluateFormula', () => {
      const variable = createVariable({ name: 'B', initialValue: 5 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'B + 1' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(of(null as any));

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(10);
      component.onChangeVariableValue(calcVar);

      // Should return early from the next callback, status remains Calculating
      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.Calculating);
    });

    it('should handle HttpErrorResponse with status text in catchError', () => {
      const errorResponse = new HttpErrorResponse({
        error: 'Server error',
        status: 500,
        statusText: 'Internal Server Error',
        url: 'http://test.com/api/formula',
      });

      const variable = createVariable({ name: 'X', initialValue: 5 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'X + 10' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(throwError(() => errorResponse));

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(10);
      component.onChangeVariableValue(calcVar);

      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
      expect(component.assembliesFormulaCalculatorState.formulaResult().value).toBe(0);

      const errorMessage = component.assembliesFormulaCalculatorState.errorMessage();
      expect(errorMessage).toContain('errorMessageForServiceFailures.errorFormulaService');
    });

    it('should handle HttpErrorResponse without status text in catchError', () => {
      const errorResponse = new HttpErrorResponse({
        error: 'Network error',
        status: 0,
        statusText: '',
      });

      const variable = createVariable({ name: 'Y', initialValue: 3 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'Y * 5' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(throwError(() => errorResponse));

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(6);
      component.onChangeVariableValue(calcVar);

      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
      expect(component.assembliesFormulaCalculatorState.formulaResult().value).toBe(0);
      expect(component.assembliesFormulaCalculatorState.errorMessage()).toBeTruthy();
    });

    it('should handle generic error (non-HttpErrorResponse) in catchError', () => {
      const genericError = { message: 'Something went wrong', code: 'ERR_UNKNOWN' };

      const variable = createVariable({ name: 'Z', initialValue: 7 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'Z / 2' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(throwError(() => genericError));

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(14);
      component.onChangeVariableValue(calcVar);

      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
      expect(component.assembliesFormulaCalculatorState.formulaResult().value).toBe(0);

      const errorMessage = component.assembliesFormulaCalculatorState.errorMessage();
      expect(errorMessage).toContain('Something went wrong');
      expect(errorMessage).toContain('ERR_UNKNOWN');
    });

    it('should handle string error in catchError', () => {
      const stringError = 'Simple error message';

      const variable = createVariable({ name: 'A', initialValue: 2 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'A ^ 3' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(throwError(() => stringError));

      const calcVar = component.assembliesFormulaCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(4);
      component.onChangeVariableValue(calcVar);

      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.None);
      expect(component.assembliesFormulaCalculatorState.formulaResult().value).toBe(0);
      expect(component.assembliesFormulaCalculatorState.errorMessage()).toBe('"Simple error message"');
    });

    it('should return early when calculate runs without formula', () => {
      jest.spyOn(component, 'formula').mockReturnValue(undefined as any);

      component.assembliesFormulaCalculatorState.setStatus(AssembliesFormulaCalculatorStatus.Calculating);
      (component as any).calculate();

      expect(component.assembliesFormulaCalculatorState.status()).toBe(AssembliesFormulaCalculatorStatus.Calculating);
    });

    it('should fall back to default values for empty formula result', () => {
      const emptyFormulaSpy = formulaEngineManagerStub.emptyFormulaEvaluateResult as jest.Mock;
      emptyFormulaSpy.mockReturnValue({ resultVariableValue: {} });

      const formula = createFormula({ formulaDefinition: '', id: 'empty-fallback', unit: 'SF' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      (component as any).calculate();

      expect(component.assembliesFormulaCalculatorState.formulaResult().value).toBe(0);
      expect(component.assembliesFormulaCalculatorState.formulaResult().unit).toBe('');
    });
  });
});
