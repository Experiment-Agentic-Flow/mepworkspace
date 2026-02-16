import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, Subject, throwError } from 'rxjs';

import { TranslocoService } from '@jsverse/transloco';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula, Variable, VariableChoice } from '@hcworkspace/ecui/shared/formulas/model';
import { SuggestionSelection, CodeNumberAndNameSearchType } from '@hcworkspace/ecui/ui-common';
import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';

import { FormulasCalculatorComponent } from './formulas-calculator.component';
import { FormulasCalculatorStatus } from '@hcworkspace/ecui/shared/formulas-calculator/model';
import { FormulasCalculatorVariable } from './formulas-calculator-variable';

describe('FormulasCalculatorComponent', () => {
  let component: FormulasCalculatorComponent;
  let fixture: ComponentFixture<FormulasCalculatorComponent>;

  const events$ = new Subject<any>();

  const translocoStub: Partial<TranslocoService> = {
    translate: (<T = string>(key: any) => key as T) as any,
    langChanges$: of('en'),
    events$: events$ as any,
    config: { reRenderOnLangChange: false } as any,
  };

  const formulaEngineManagerStub: Partial<FormulaEngineManager> = {
    emptyFormulaEvaluateResult: jest.fn((_: any) => ({ resultVariableValue: { value: 123, unit: 'EA' } })) as any,
    evaluateFormula: jest.fn(() =>
      of({
        resultVariableValue: { value: 456, unit: 'EA' },
        errors: [],
        userErrorMessages: [],
        userWarningMessages: [],
      } as any)
    ) as any,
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
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [FormulasCalculatorComponent],
      providers: [
        {
          provide: TranslocoService,
          useValue: translocoStub,
        },
        {
          provide: FormulaEngineManager,
          useValue: formulaEngineManagerStub,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FormulasCalculatorComponent);
    component = fixture.componentInstance;

    // Set required inputs before first detectChanges
    const defaultFormula = createFormula();
    const mockUnit = { code: 'EA', name: 'Each', id: '1', symbol: 'ea' } as any as UnitWithCode;
    const mockRepo = new RepositoryByKey<UnitWithCode>('code');
    mockRepo.add(mockUnit);
    
    fixture.componentRef.setInput('formula', defaultFormula);
    fixture.componentRef.setInput('unitByCodeRepository', mockRepo);
    
    fixture.detectChanges();
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });
  });

  describe('isLoading computed signal', () => {
    it('should return true when status is Loading', () => {
      component.formulaCalculatorState.setStatus(FormulasCalculatorStatus.Loading);
      expect(component.isLoading()).toBe(true);
    });

    it('should return false when status is None', () => {
      component.formulaCalculatorState.setStatus(FormulasCalculatorStatus.None);
      expect(component.isLoading()).toBe(false);
    });

    it('should return false when status is Calculating', () => {
      component.formulaCalculatorState.setStatus(FormulasCalculatorStatus.Calculating);
      expect(component.isLoading()).toBe(false);
    });
  });

  describe('resultPlaceholder computed signal', () => {
    it('should return calculating text when status is Calculating', () => {
      component.formulaCalculatorState.setStatus(FormulasCalculatorStatus.Calculating);
      expect(component.resultPlaceholder()).toBe('takeoffCalculator.calculating');
    });

    it('should return loading text when status is Loading', () => {
      component.formulaCalculatorState.setStatus(FormulasCalculatorStatus.Loading);
      expect(component.resultPlaceholder()).toBe('takeoffCalculator.loading');
    });

    it('should return empty string when status is None', () => {
      component.formulaCalculatorState.setStatus(FormulasCalculatorStatus.None);
      expect(component.resultPlaceholder()).toBe('');
    });
  });

  describe('setFormula', () => {
     it('should complete calculation when formula variables are set', () => {
      const variable = createVariable({ name: 'Length', initialValue: 5 });
      const formula = createFormula({
        name: 'Area Calculator',
        variables: [variable],
        formulaDefinition: 'Length * 2',
        unit: 'SF'
      });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.formulaCalculatorState.formulaResult().name).toBe('Area Calculator');
      expect(component.formulasCalculatorVariablesList.length).toBe(1);
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should handle multiple variables', () => {
      const length = createVariable({ id: 'v1', name: 'Length', initialValue: 10 });
      const width = createVariable({ id: 'v2', name: 'Width', initialValue: 5 });
      const height = createVariable({ id: 'v3', name: 'Height', initialValue: 2 });
      const formula = createFormula({
        variables: [length, width, height],
        formulaDefinition: 'Length * Width * Height'
      });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.formulasCalculatorVariablesList.length).toBe(3);
      expect(component.formulaCalculatorState.valuesList().length).toBe(3);
    });

    it('should call setResultValue when status becomes None', () => {
      const formula = createFormula();
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should handle variable with choices correctly', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size * 10' }); // Unique definition

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.formulasCalculatorVariablesList.length).toBe(1);
      const calcVar = component.formulasCalculatorVariablesList[0];
      expect(calcVar.hasChoices()).toBe(true);
      expect(calcVar.choicesSearchProvider).toBeTruthy();
    });

    it('should handle formula with empty name', () => {
      const formula = createFormula({ name: '', formulaDefinition: 'X * Y' }); // Unique definition
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      expect(component.formulaCalculatorState.formulaResult().name).toBe('');
    });

    it('should handle formula with empty variables', () => {
      const formula = createFormula({ variables: [], formulaDefinition: 'C + D' }); // Unique definition
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();
      expect(component.formulasCalculatorVariablesList).toEqual([]);
    });

    it('should handle formula without definition (auto-formula)', () => {
      // When a formula has no definition, it uses emptyFormulaEvaluateResult
      const emptyFormulaSpy = formulaEngineManagerStub.emptyFormulaEvaluateResult as jest.Mock;
      
      const formula = createFormula({ 
        formulaDefinition: '',  
        id: 'empty-formula',
        name: 'Empty Formula',
        unit: 'SF' // Different unit to ensure effect triggers
      });
      
      emptyFormulaSpy.mockClear();
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Verify component handles empty formula without crashing
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
      expect(component.formulaCalculatorState.formulaResult().name).toBe('Empty Formula');
    });

    it('should call emptyFormulaEvaluateResult when formula has no definition and calculate is triggered', () => {
      const emptyFormulaSpy = formulaEngineManagerStub.emptyFormulaEvaluateResult as jest.Mock;
      emptyFormulaSpy.mockReturnValue({ resultVariableValue: { value: 999, unit: 'SF' } });

      const variable = createVariable({ name: 'TestVar', initialValue: 5 });
      const formula = createFormula({ 
        formulaDefinition: '',  // Empty definition triggers auto-formula path
        id: 'auto-formula',
        name: 'Auto Formula',
        unit: 'SF',
        variables: [variable]
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      emptyFormulaSpy.mockClear();

      // Trigger calculate by changing variable value
      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(10);
      component.onChangeVariableValue(calcVar);
      
      // Verify emptyFormulaEvaluateResult was called instead of evaluateFormula
      expect(emptyFormulaSpy).toHaveBeenCalledWith(formula);
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
      expect(component.formulaCalculatorState.formulaResult().value).toBe(999);
      expect(component.formulaCalculatorState.formulaResult().unit).toBe('SF');
    });

    it('should not crash when variableControls is undefined during language change', () => {
      component.formulasCalculatorVariablesList = undefined as any;
      expect(() => {
        events$.next({ type: 'translationLoadSuccess', payload: { langName: 'jp' } });
      }).not.toThrow();
    });

    it('should handle updating existing value with valueName', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size * 2' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      // Set to a value with a matching choice
      calcVar.textInputLogic.setValueDirect(3); // Large choice

      component.onChangeVariableValue(calcVar);

      const updatedValue = component.formulaCalculatorState.valuesList().find(v => v.name === 'Size');
      expect(updatedValue?.valueName).toBe('Large');
      expect(updatedValue?.value).toBe(3);
    });

    it('should handle variable without choices when updating value', () => {
      const variable = createVariable({ name: 'TestVar', initialValue: 10 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'TestVar * 2' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(50);

      component.onChangeVariableValue(calcVar);
      
      const updatedValue = component.formulaCalculatorState.valuesList().find(v => v.name === 'TestVar');
      expect(updatedValue?.value).toBe(50);
      expect(updatedValue?.valueName).toBeUndefined(); // valueName is undefined for non-choice variables
    });

    it('should not update value when choice code does not match any choice', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size * 2' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      // Set to a value that doesn't match any choice code
      calcVar.textInputLogic.setValueDirect(999);

      component.onChangeVariableValue(calcVar);

      const updatedValue = component.formulaCalculatorState.valuesList().find(v => v.name === 'Size');
      // Value should be updated but valueName should be undefined (no matching choice)
      expect(updatedValue?.value).toBe(999);
      expect(updatedValue?.valueName).toBeUndefined();
    });

    it('should handle setFormula with undefined formula name', () => {
      const formula = createFormula({ formulaDefinition: 'P / Q' }); // Unique definition
      formula.name = undefined as any;
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();
      expect(component.formulaCalculatorState.formulaResult().name).toBe('');
    });

    it('should call formulaLoaded on state when formula changes', () => {
      const formula = createFormula({ formulaDefinition: 'X * Y' }); // Different definition than default
      const formulaLoadedSpy = jest.spyOn(component.formulaCalculatorState, 'formulaLoaded');

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(formulaLoadedSpy).toHaveBeenCalledWith(formula);
    });

    it('should create variableControls from formula variables', () => {
      const variable1 = createVariable({ id: 'v1', name: 'Length' });
      const variable2 = createVariable({ id: 'v2', name: 'Width' });
      const formula = createFormula({ 
        variables: [variable1, variable2],
        formulaDefinition: 'Length + Width' // Different from default
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      expect(component.formulasCalculatorVariablesList.length).toBe(2);
      expect(component.formulasCalculatorVariablesList[0].variable.name).toBe('Length');
      expect(component.formulasCalculatorVariablesList[1].variable.name).toBe('Width');
    });

    it('should create values array from formula variables', () => {
      const variable = createVariable({ name: 'TestVar', initialValue: 15 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'TestVar + 5' }); // Different definition to trigger effect

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const values = component.formulaCalculatorState.valuesList();
      expect(values.length).toBe(1);
      expect(values[0].name).toBe('TestVar');
      expect(values[0].value).toBe(15);
    });

    it('should call calculate method which uses formulaCalculatorState', () => {
      const formula = createFormula({ formulaDefinition: 'X + Y' });
      
      // Verify the state status changes during calculation flow
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should automatically call calculate when all variables have initial values', () => {
      const variable1 = createVariable({ name: 'Length', initialValue: 10 });
      const variable2 = createVariable({ name: 'Width', initialValue: 5 });
      const variable3 = createVariable({ name: 'Height', initialValue: 2 });
      const formula = createFormula({ 
        variables: [variable1, variable2, variable3],
        formulaDefinition: 'Length * Width * Height',
        unit: 'CF'
      });

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      // Verify that calculate was called automatically since all variables have initial values
      expect(evaluateSpy).toHaveBeenCalled();
      expect(component.formulasCalculatorVariablesList.length).toBe(3);
      expect(component.formulasCalculatorVariablesList.every(v => v.textInputLogic.hasValue)).toBe(true);
    });
  });

  describe('onEnteringVariableValue', () => {
    it('should set formula result value to 0', () => {
      const variable = new FormulasCalculatorVariable(createVariable());
      const event = new KeyboardEvent('keypress');

      component.formulaCalculatorState.setFormulaResultValue(100);
      
      component.onEnteringVariableValue(event, variable);
      
      fixture.detectChanges();

      // After the effect runs, calculationResultLogic should be updated
      expect(component.formulaCalculatorState.formulaResult().value).toBe(0);
    });
  });

  describe('onChangeVariableValue', () => {
    let formulaCalcVariable: FormulasCalculatorVariable;
    const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;

    beforeEach(() => {
      const variable = createVariable({ name: 'TestVar', initialValue: 10 });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'TestVar * 3' }); // Unique definition
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();
      formulaCalcVariable = component.formulasCalculatorVariablesList[0];
      
      evaluateSpy.mockClear(); // Clear calls from auto-calculate
    });

    it('should return early if textInputLogic has error', () => {
      // Set errorCode to simulate hasError being true (hasError is a getter based on errorCode)
      formulaCalcVariable.textInputLogic.errorCode = 'someError';
     
      component.onChangeVariableValue(formulaCalcVariable);

      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should validate the variable', () => {
      const validateSpy = jest.spyOn(formulaCalcVariable, 'validateValue');
      formulaCalcVariable.textInputLogic.setValueDirect(20);

      component.onChangeVariableValue(formulaCalcVariable);

      expect(validateSpy).toHaveBeenCalled();
    });

    it('should return early when validateVariable reports blocking error', () => {
      const updateSpy = jest.spyOn(component.formulaCalculatorState, 'updateValueChange');
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;

      // Set a blocking error (not a warning code)
      formulaCalcVariable.textInputLogic.setValueDirect(20);
      formulaCalcVariable.textInputLogic.errorCode = 'blockingError';
      
      component.onChangeVariableValue(formulaCalcVariable);

      expect(updateSpy).not.toHaveBeenCalled();
      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should update value and trigger calculation on valid change', () => {
      const formula = createFormula({ variables: [createVariable({ name: 'TestVar', initialValue: 10 })], formulaDefinition: 'TestVar * 2' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(25);

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();
      component.onChangeVariableValue(calcVar);

      expect(evaluateSpy).toHaveBeenCalled();
    });

    it('should not trigger calculation when value has blocking error', () => {
      formulaCalcVariable.textInputLogic.errorCode = 'someBlockingError';
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;

      component.onChangeVariableValue(formulaCalcVariable);

      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should skip calculation when another field has an error', () => {
      const variable1 = createVariable({ id: 'v1', name: 'Length', initialValue: 10 });
      const variable2 = createVariable({ id: 'v2', name: 'Width', initialValue: 5 });
      const formula = createFormula({ variables: [variable1, variable2], formulaDefinition: 'Length + Width' });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();

      const calcVar = component.formulasCalculatorVariablesList[0];
      const otherVar = component.formulasCalculatorVariablesList[1];
      otherVar.textInputLogic.errorCode = 'someError';

      calcVar.textInputLogic.setValueDirect(12);
      component.onChangeVariableValue(calcVar);

      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should allow calculation with warning-only errors (valueBelowMinWarn)', () => {
      const formula = createFormula({ variables: [createVariable({ name: 'TestVar', minimum: 5, maximum: 100, initialValue: 10 })], formulaDefinition: 'TestVar * 2' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      // First set a new value that's different from the initial to trigger the change
      calcVar.textInputLogic.setValueDirect(2); // Below minimum

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();
      component.onChangeVariableValue(calcVar);

      // validateValue sets the warning error code, then calculation should still happen
      expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueBelowMinWarnCode);
      expect(evaluateSpy).toHaveBeenCalled();
    });

    it('should allow calculation with warning-only errors (valueAboveMaxWarn)', () => {
      const formula = createFormula({ variables: [createVariable({ name: 'TestVar', minimum: 5, maximum: 100, initialValue: 10 })], formulaDefinition: 'TestVar * 2' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      // First set a new value that's different from the initial to trigger the change
      calcVar.textInputLogic.setValueDirect(150); // Above maximum

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();
      component.onChangeVariableValue(calcVar);
      
      // validateValue sets the warning error code, then calculation should still happen
      expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueAboveMaxWarnCode);
      expect(evaluateSpy).toHaveBeenCalled();
    });

    it('should set choiceName when variable has matching choice', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size * 2' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(2); // Medium choice code

      component.onChangeVariableValue(calcVar);
      
      const updatedValue = component.formulaCalculatorState.valuesList().find(v => v.name === 'Size');
      expect(updatedValue?.valueName).toBe('Medium');
    });
  });

  describe('onVariableChoiceSelected', () => {
    it('should update textInputLogic with selected choice code', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size / 2' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      const selection = new SuggestionSelection();
      selection.suggestion = new CodeNumberAndNameSearchType({ code: 3, name: 'Large', order: 3 }, "");

      component.onVariableChoiceSelected(selection, calcVar);

      expect(calcVar.textInputLogic.floatingPointValue).toBe(3);
    });

    it('should trigger onChangeVariableValue after selection', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size + 1' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      const selection = new SuggestionSelection();
      selection.suggestion = new CodeNumberAndNameSearchType({ code: 2, name: 'Medium', order: 2 }, "");

      const onChangeSpy = jest.spyOn(component, 'onChangeVariableValue');
      component.onVariableChoiceSelected(selection, calcVar);

      expect(onChangeSpy).toHaveBeenCalledWith(calcVar);
    });

    it('should not call onChangeVariableValue if no choice is found', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size - 1' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      // Mock getSelectedObject to return null
      jest.spyOn(calcVar.choicesSearchProvider, 'getSelectedObject').mockReturnValue(null as any);

      const selection = new SuggestionSelection();
      const onChangeSpy = jest.spyOn(component, 'onChangeVariableValue');

      component.onVariableChoiceSelected(selection, calcVar);

      expect(onChangeSpy).not.toHaveBeenCalled();
    });
  });

  describe('onVariableChoiceEntered', () => {
    it('should clear error code and set noMatchesFound if no match', () => {
      const variableWithChoices = createVariableWithChoices();
      const calcVar = new FormulasCalculatorVariable(variableWithChoices);
      calcVar.textInputLogic.setValueDirect(999); // Non-existent choice
      calcVar.textInputLogic.errorCode = 'previousError';

      component.onVariableChoiceEntered(calcVar);

      expect(calcVar.textInputLogic.errorCode).toBe('noMatchesFound');
    });

    it('should trigger onChangeVariableValue if valid choice is entered', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices], formulaDefinition: 'Size ^ 2' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(2); // Medium choice code

      const onChangeSpy = jest.spyOn(component, 'onChangeVariableValue');
      component.onVariableChoiceEntered(calcVar);
      
      expect(calcVar.textInputLogic.errorCode).toBe('');
      expect(onChangeSpy).toHaveBeenCalledWith(calcVar);
    });

    it('should set noMatchesFound when value exists but does not match any choice', () => {
      const variableWithChoices = createVariableWithChoices();
      const calcVar = new FormulasCalculatorVariable(variableWithChoices);
      // Setting a value that doesn't match any choice
      calcVar.textInputLogic.setValueDirect(999);
      calcVar.textInputLogic.errorCode = 'previousError';

      component.onVariableChoiceEntered(calcVar);

      expect(calcVar.textInputLogic.errorCode).toBe('noMatchesFound');
    });
  });

  describe('unitByCodeRepository', () => {
    it('should pass unitByCodeRepository to calculate when changed', () => {
      const mockUnit = { code: 'EA', name: 'Each', id: '1', symbol: 'ea' } as any as UnitWithCode;
      const mockRepo = new RepositoryByKey<UnitWithCode>('code');
      mockRepo.add(mockUnit);

      fixture.componentRef.setInput('unitByCodeRepository', mockRepo);
      
      fixture.detectChanges();

      // The repository should be used in calculations
      expect(component.unitByCodeRepository()).toBe(mockRepo);
    });
  });

  describe('Language change handling', () => {
    it('should update labels when language changes', () => {
      events$.next({ type: 'translationLoadSuccess', payload: { langName: 'fr' } });

      // Labels should still be the translation keys (mock returns key)
      expect(component.calculationResultLabel()).toBe('takeoffCalculator.result');
    });

    it('should call localeChanged on calculationResultLogic', () => {
      const localeChangedSpy = jest.spyOn(component.calculationResultLogic, 'localeChanged');
      events$.next({ type: 'translationLoadSuccess', payload: { langName: 'de' } });

      expect(localeChangedSpy).toHaveBeenCalled();
    });

    it('should call localeChanged on all variableControls items', () => {
      const variable = createVariable();
      const formula = createFormula({ variables: [variable], formulaDefinition: 'Length * Width' });
      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      const calcVar = component.formulasCalculatorVariablesList[0];
      const localeChangedSpy = jest.spyOn(calcVar.textInputLogic, 'localeChanged');

      events$.next({ type: 'translationLoadSuccess', payload: { langName: 'es' } });
      

      expect(localeChangedSpy).toHaveBeenCalled();
    });
  });

  describe('calculate()', () => {
    it('should handle calculation without crashing', () => {
      // Test that component handles formulas with definitions properly
      const formula = createFormula({ 
        variables: [createVariable({ name: 'X', initialValue: 5 })],
        formulaDefinition: 'X * 100'
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Component should complete calculation without errors
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
      expect(component).toBeTruthy();
    });

    it('should handle result with errors array', () => {
      const variable = createVariable({ name: 'X', initialValue: 5 });
      const formula = createFormula({ 
        variables: [variable],
        formulaDefinition: 'X + 10'
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Mock result with errors
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(of({
        resultVariableValue: { value: 15, unit: 'EA' },
        errors: [{ message: 'Calculation error 1' }, { message: 'Calculation error 2' }],
        userErrorMessages: [],
        userWarningMessages: []
      } as any));

      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(10);
      component.onChangeVariableValue(calcVar);

      const errorMessage = component.formulaCalculatorState.errorMessage();
      expect(errorMessage).toContain('Calculation error 1');
      expect(errorMessage).toContain('Calculation error 2');
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should handle result with userErrorMessages array', () => {
      const variable = createVariable({ name: 'Y', initialValue: 3 });
      const formula = createFormula({ 
        variables: [variable],
        formulaDefinition: 'Y * 5'
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Mock result with userErrorMessages
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(of({
        resultVariableValue: { value: 15, unit: 'EA' },
        errors: [],
        userErrorMessages: ['User error 1', 'User error 2'],
        userWarningMessages: []
      } as any));

      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(6);
      component.onChangeVariableValue(calcVar);

      const errorMessage = component.formulaCalculatorState.errorMessage();
      expect(errorMessage).toContain('User error 1');
      expect(errorMessage).toContain('User error 2');
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should handle result with userWarningMessages array', () => {
      const variable = createVariable({ name: 'Z', initialValue: 7 });
      const formula = createFormula({ 
        variables: [variable],
        formulaDefinition: 'Z / 2'
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Mock result with userWarningMessages
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(of({
        resultVariableValue: { value: 3.5, unit: 'EA' },
        errors: [],
        userErrorMessages: [],
        userWarningMessages: ['Warning 1', 'Warning 2']
      } as any));

      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(14);
      component.onChangeVariableValue(calcVar);

      const warningMessage = component.formulaCalculatorState.warningMessage();
      expect(warningMessage).toContain('Warning 1');
      expect(warningMessage).toContain('Warning 2');
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should handle result with both errors and warnings', () => {
      const variable = createVariable({ name: 'A', initialValue: 2 });
      const formula = createFormula({ 
        variables: [variable],
        formulaDefinition: 'A ^ 2'
      });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      // Mock result with both errors and warnings
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(of({
        resultVariableValue: { value: 4, unit: 'EA' },
        errors: [{ message: 'Error message' }],
        userErrorMessages: ['User error'],
        userWarningMessages: ['User warning']
      } as any));

      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(3);
      component.onChangeVariableValue(calcVar);

      const errorMessage = component.formulaCalculatorState.errorMessage();
      const warningMessage = component.formulaCalculatorState.warningMessage();
      expect(errorMessage).toContain('Error message');
      expect(errorMessage).toContain('User error');
      expect(warningMessage).toContain('User warning');
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    });

    it('should handle null/undefined result from evaluateFormula', () => {
      const variable = createVariable({ name: 'B', initialValue: 5 });
      const formula = createFormula({ 
        variables: [variable],
        formulaDefinition: 'B + 1'
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Mock result as null
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(of(null as any));

      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(10);
      component.onChangeVariableValue(calcVar);

      // Should return early from the next callback, status remains Calculating
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.Calculating);
    });

    it('should handle HttpErrorResponse with status text in catchError', () => {
      const errorResponse = new HttpErrorResponse({
        error: 'Server error',
        status: 500,
        statusText: 'Internal Server Error',
        url: 'http://test.com/api/formula'
      });

      const variable = createVariable({ name: 'X', initialValue: 5 });
      const formula = createFormula({ 
        variables: [variable],
        formulaDefinition: 'X + 10'
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Mock error after formula is set
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(throwError(() => errorResponse));

      // Trigger calculation by changing variable
      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(10);
      component.onChangeVariableValue(calcVar);

      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
      expect(component.formulaCalculatorState.formulaResult().value).toBe(0);

      const errorMessage = component.formulaCalculatorState.errorMessage();
      expect(errorMessage).toContain('errorMessageForServiceFailures.errorFormulaService');
    });

    it('should handle HttpErrorResponse without status text in catchError', () => {
      const errorResponse = new HttpErrorResponse({
        error: 'Network error',
        status: 0,
        statusText: '',
      });

      const variable = createVariable({ name: 'Y', initialValue: 3 });
      const formula = createFormula({ 
        variables: [variable],
        formulaDefinition: 'Y * 5'
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Mock error after formula is set
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(throwError(() => errorResponse));

      // Trigger calculation by changing variable
      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(6);
      component.onChangeVariableValue(calcVar);

      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
      expect(component.formulaCalculatorState.formulaResult().value).toBe(0);
      expect(component.formulaCalculatorState.errorMessage()).toBeTruthy();
    });

    it('should handle generic error (non-HttpErrorResponse) in catchError', () => {
      const genericError = { message: 'Something went wrong', code: 'ERR_UNKNOWN' };

      const variable = createVariable({ name: 'Z', initialValue: 7 });
      const formula = createFormula({ 
        variables: [variable],
        formulaDefinition: 'Z / 2'
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Mock error after formula is set
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(throwError(() => genericError));

      // Trigger calculation by changing variable
      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(14);
      component.onChangeVariableValue(calcVar);

      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
      expect(component.formulaCalculatorState.formulaResult().value).toBe(0);

      const errorMessage = component.formulaCalculatorState.errorMessage();
      expect(errorMessage).toContain('Something went wrong');
      expect(errorMessage).toContain('ERR_UNKNOWN');
    });

    it('should handle string error in catchError', () => {
      const stringError = 'Simple error message';

      const variable = createVariable({ name: 'A', initialValue: 2 });
      const formula = createFormula({ 
        variables: [variable],
        formulaDefinition: 'A ^ 3'
      });

      fixture.componentRef.setInput('formula', formula);
      
      fixture.detectChanges();

      // Mock error after formula is set
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockReturnValueOnce(throwError(() => stringError));

      // Trigger calculation by changing variable
      const calcVar = component.formulasCalculatorVariablesList[0];
      calcVar.textInputLogic.setValueDirect(4);
      component.onChangeVariableValue(calcVar);
      
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
      expect(component.formulaCalculatorState.formulaResult().value).toBe(0);

      const errorMessage = component.formulaCalculatorState.errorMessage();
      expect(errorMessage).toBe('"Simple error message"');
    });

    it('should return early when calculate runs without formula', () => {
      jest.spyOn(component, 'formula').mockReturnValue(undefined as any);

      component.formulaCalculatorState.setStatus(FormulasCalculatorStatus.Calculating);
      (component as any).calculate();

      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.Calculating);
    });

    it('should fall back to default values for empty formula result', () => {
      const emptyFormulaSpy = formulaEngineManagerStub.emptyFormulaEvaluateResult as jest.Mock;
      emptyFormulaSpy.mockReturnValue({ resultVariableValue: {} });

      const formula = createFormula({ formulaDefinition: '', id: 'empty-fallback', unit: 'SF' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      (component as any).calculate();

      expect(component.formulaCalculatorState.formulaResult().value).toBe(0);
      expect(component.formulaCalculatorState.formulaResult().unit).toBe('');
    });
  });
  //   it('should handle changes to existing variable value', () => {
  //     const variable = createVariable({ name: 'TestVar', initialValue: 10 });
  //     const formula = createFormula({ variables: [variable], formulaDefinition: 'TestVar / 2' }); // Unique definition
  //     fixture.componentRef.setInput('formula', formula);
      
  //     fixture.detectChanges();

  //     const calcVar = component.formulasCalculatorVariablesList[0];
      
  //     // Clear the spy after the initial formula load calculation
  //     const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
  //     evaluateSpy.mockClear();

  //     // Change to a different value
  //     calcVar.textInputLogic.setValueDirect(20);
  //     component.onChangeVariableValue(calcVar);

  //     // Should trigger calculation when value changes
  //     expect(evaluateSpy).toHaveBeenCalled();
  //   });

  //   it('should handle multiple consecutive formula changes', () => {
  //     const formula1 = createFormula({ name: 'Formula 1', id: 'f1', formulaDefinition: 'A1 + B1' });
  //     const formula2 = createFormula({ name: 'Formula 2', id: 'f2', formulaDefinition: 'C2 + D2' });

  //     fixture.componentRef.setInput('formula', formula1);
      
  //     fixture.detectChanges();

  //     expect(component.formulaCalculatorState.formulaResult().name).toBe('Formula 1');

  //     fixture.componentRef.setInput('formula', formula2);
      
  //     fixture.detectChanges();

  //     expect(component.formulaCalculatorState.formulaResult().name).toBe('Formula 2');
  //   });

  //   it('should handle state transition from Calculating to None', () => {
  //     const formula = createFormula({ formulaDefinition: 'A2 * 2' }); // Unique definition
  //     fixture.componentRef.setInput('formula', formula);
      
  //     fixture.detectChanges();

  //     // After calculation completes, status should be None
  //     expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
  //   });

  //   it('should handle onEnteringVariableValue with different keyboard events', () => {
  //     const variable = new FormulasCalculatorVariable(createVariable());
      
  //     component.formulaCalculatorState.setFormulaResultValue(999);
      
  //     fixture.detectChanges();

  //     const event1 = new KeyboardEvent('keypress', { key: 'a' });
  //     component.onEnteringVariableValue(event1, variable);
      
  //     fixture.detectChanges();
  //     expect(component.formulaCalculatorState.formulaResult().value).toBe(0);

  //     component.formulaCalculatorState.setFormulaResultValue(888);
      
  //     fixture.detectChanges();
      
  //     const event2 = new KeyboardEvent('keydown', { key: 'Enter' });
  //     component.onEnteringVariableValue(event2, variable);
      
  //     fixture.detectChanges();
  //     expect(component.formulaCalculatorState.formulaResult().value).toBe(0);
  //   });

  //   it('should validate value and keep warning code when below minimum', () => {
  //     const variable = createVariable({ name: 'TestVar', minimum: 10, maximum: 100, initialValue: 50 });
  //     const formula = createFormula({ variables: [variable], formulaDefinition: 'TestVar + 10' }); // Unique definition
  //     fixture.componentRef.setInput('formula', formula);
      
  //     fixture.detectChanges();

  //     const calcVar = component.formulasCalculatorVariablesList[0];
  //     calcVar.textInputLogic.setValueDirect(5); // Below minimum

  //     component.onChangeVariableValue(calcVar);

  //     expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueBelowMinWarnCode);
  //   });

  //   it('should validate value and keep warning code when above maximum', () => {
  //     const variable = createVariable({ name: 'TestVar', minimum: 10, maximum: 100, initialValue: 50 });
  //     const formula = createFormula({ variables: [variable], formulaDefinition: 'TestVar - 5' }); // Unique definition
  //     fixture.componentRef.setInput('formula', formula);
      
  //     fixture.detectChanges();

  //     const calcVar = component.formulasCalculatorVariablesList[0];
  //     calcVar.textInputLogic.setValueDirect(150); // Above maximum

  //     component.onChangeVariableValue(calcVar);

  //     expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueAboveMaxWarnCode);
  //   });
  // });
});
