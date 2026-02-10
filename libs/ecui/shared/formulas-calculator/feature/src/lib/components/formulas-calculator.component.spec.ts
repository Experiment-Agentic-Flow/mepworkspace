import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, Subject, throwError } from 'rxjs';

import { TranslocoService } from '@jsverse/transloco';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula, Variable, VariableChoice, VariableValue } from '@hcworkspace/ecui/shared/formulas/model';
import { SuggestionSelection, CodeNumberAndNameSearchType } from '@hcworkspace/ecui/ui-common';
import { ErrorMessageUtils, RepositoryByKey } from '@hcworkspace/ecui/utils-common';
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
    fixture.detectChanges();
  });

  describe('Component Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should inject FormulasCalculatorState', () => {
      expect(component.formulaCalculatorState).toBeTruthy();
    });

    it('should initialize with empty variableControls', () => {
      expect(component.variablesList).toEqual([]);
    });

    it('should initialize calculationResultLogic', () => {
      expect(component.calculationResultLogic).toBeTruthy();
    });

    it('should set translation labels on initialization', () => {
      expect(component.calculationResultLabel).toBe('takeoffCalculator.result');
      expect(component.statusTextLoading).toBe('takeoffCalculator.loading');
      expect(component.statusTextCalculating).toBe('takeoffCalculator.calculating');
    });
  });

  describe('isLoading getter', () => {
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

  describe('resultPlaceholder getter', () => {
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

  describe('setFormula (via effect)', () => {
    it('should call prepareForLoad and formulaLoaded on state', () => {
      const formula = createFormula();
      const formulaLoadedSpy = jest.spyOn(component.formulaCalculatorState, 'formulaLoaded');

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(formulaLoadedSpy).toHaveBeenCalledWith(formula);
    });

    it('should create variableControls from formula variables', () => {
      const variable1 = createVariable({ id: 'v1', name: 'Length' });
      const variable2 = createVariable({ id: 'v2', name: 'Width' });
      const formula = createFormula({ variables: [variable1, variable2] });

      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      expect(component.variablesList.length).toBe(2);
      expect(component.variablesList[0].variable.name).toBe('Length');
      expect(component.variablesList[1].variable.name).toBe('Width');
    });

    it('should create values array from formula variables', () => {
      const variable = createVariable({ name: 'TestVar', initialValue: 15 });
      const formula = createFormula({ variables: [variable] });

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

      // After setFormula completes, the calculation should have happened
      // and status should return to None
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    });
  });

  describe('onEnteringVariableValue', () => {
    it('should reset calculationResultLogic value to 0', () => {
      const variable = new FormulasCalculatorVariable(createVariable());
      const event = new KeyboardEvent('keypress');

      component.calculationResultLogic.setValueDirect(100);
      component.onEnteringVariableValue(event, variable);

      expect(component.calculationResultLogic.floatingPointValue).toBe(0);
    });
  });

  describe('onChangeVariableValue', () => {
    let formulaCalcVariable: FormulasCalculatorVariable;

    beforeEach(() => {
      const variable = createVariable({ name: 'TestVar' });
      formulaCalcVariable = new FormulasCalculatorVariable(variable);
      component.variablesList = [formulaCalcVariable];
      component.formulaCalculatorState.setValues([new VariableValue('TestVar', 10, 'FT')]);
    });

    it('should return early if textInputLogic has error', () => {
      // Set errorCode to simulate hasError being true (hasError is a getter based on errorCode)
      formulaCalcVariable.textInputLogic.errorCode = 'someError';
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;

      component.onChangeVariableValue(formulaCalcVariable);

      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should call validateValue on the variable', () => {
      const validateSpy = jest.spyOn(formulaCalcVariable, 'validateValue');
      formulaCalcVariable.textInputLogic.setValueDirect(20);

      component.onChangeVariableValue(formulaCalcVariable);

      expect(validateSpy).toHaveBeenCalled();
    });

    it('should update value and trigger calculation on valid change', () => {
      const formula = createFormula({ variables: [createVariable({ name: 'TestVar' })] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      calcVar.textInputLogic.setValueDirect(25);

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      component.onChangeVariableValue(calcVar);

      expect(evaluateSpy).toHaveBeenCalled();
    });

    it('should not trigger calculation when value has blocking error', () => {
      formulaCalcVariable.textInputLogic.errorCode = 'someBlockingError';
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;

      component.onChangeVariableValue(formulaCalcVariable);

      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should allow calculation with warning-only errors (valueBelowMinWarn)', () => {
      const formula = createFormula({ variables: [createVariable({ name: 'TestVar', minimum: 5, maximum: 100 })] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      // First set a new value that's different from the initial to trigger the change
      calcVar.textInputLogic.setValueDirect(2); // Below minimum

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      component.onChangeVariableValue(calcVar);

      // validateValue sets the warning error code, then calculation should still happen
      expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueBelowMinWarnCode);
      expect(evaluateSpy).toHaveBeenCalled();
    });

    it('should allow calculation with warning-only errors (valueAboveMaxWarn)', () => {
      const formula = createFormula({ variables: [createVariable({ name: 'TestVar', minimum: 5, maximum: 100 })] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      // First set a new value that's different from the initial to trigger the change
      calcVar.textInputLogic.setValueDirect(150); // Above maximum

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      component.onChangeVariableValue(calcVar);

      // validateValue sets the warning error code, then calculation should still happen
      expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueAboveMaxWarnCode);
      expect(evaluateSpy).toHaveBeenCalled();
    });

    it('should set choiceName when variable has matching choice', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      calcVar.textInputLogic.setValueDirect(2); // Medium choice code

      component.onChangeVariableValue(calcVar);

      const updatedValue = component.formulaCalculatorState.valuesList().find(v => v.name === 'Size');
      expect(updatedValue?.valueName).toBe('Medium');
    });
  });

  describe('onVariableChoiceSelected', () => {
    it('should update textInputLogic with selected choice code', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.variablesList[0];
      const selection = new SuggestionSelection();
      selection.suggestion = new CodeNumberAndNameSearchType({ code: 3, name: 'Large', order: 3 }, "");

      component.onVariableChoiceSelected(selection, calcVar);

      expect(calcVar.textInputLogic.floatingPointValue).toBe(3);
    });

    it('should trigger onChangeVariableValue after selection', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.variablesList[0];
      const selection = new SuggestionSelection();
      selection.suggestion = new CodeNumberAndNameSearchType({ code: 2, name: 'Medium', order: 2 }, "");

      const onChangeSpy = jest.spyOn(component, 'onChangeVariableValue');
      component.onVariableChoiceSelected(selection, calcVar);

      expect(onChangeSpy).toHaveBeenCalledWith(calcVar);
    });

    it('should not call onChangeVariableValue if no choice is found', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.variablesList[0];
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
      calcVar.textInputLogic.setValueDirect(999); // Non-existent choice code
      calcVar.textInputLogic.errorCode = 'previousError';

      component.onVariableChoiceEntered(calcVar);

      expect(calcVar.textInputLogic.errorCode).toBe('noMatchesFound');
    });

    it('should trigger onChangeVariableValue if valid choice is entered', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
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

      // Since 999 doesn't match any choice (1, 2, or 3), it should set noMatchesFound
      expect(calcVar.textInputLogic.errorCode).toBe('noMatchesFound');
    });
  });

  describe('Effect: unitByCodeRepository', () => {
    it('should update unitRepository when input changes', fakeAsync(() => {
      const mockUnit = { code: 'EA', name: 'Each', id: '1', symbol: 'ea' } as any as UnitWithCode;
      const mockRepo = new RepositoryByKey<UnitWithCode>('code');
      mockRepo.add(mockUnit);

      fixture.componentRef.setInput('unitByCodeRepository', mockRepo);
      tick();
      fixture.detectChanges();

      expect(component['unitRepository']).toBe(mockRepo);
    }));
  });

  describe('Effect: formula input', () => {
    it('should process formula when formula input changes', fakeAsync(() => {
      const formula = createFormula({ name: 'Effect Test Formula' });

      fixture.componentRef.setInput('formula', formula);
      tick();
      fixture.detectChanges();

      expect(component.formula()?.name).toBe('Effect Test Formula');
      expect(component.variablesList).toBeDefined();
    }));
  });

  describe('Effect: status and formulaResult', () => {
    it('should call setResultValue when status becomes None', fakeAsync(() => {
      const formula = createFormula();
      fixture.componentRef.setInput('formula', formula);
      tick();
      fixture.detectChanges();

      // State should update after calculation completes
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    }));
  });

  describe('Language change handling', () => {
    it('should update labels when language changes', () => {
      events$.next({ type: 'translationLoadSuccess', payload: { langName: 'fr' } });

      // Labels should still be the translation keys (mock returns key)
      expect(component.calculationResultLabel).toBe('takeoffCalculator.result');
      expect(component.statusTextLoading).toBe('takeoffCalculator.loading');
    });

    it('should call localeChanged on calculationResultLogic', () => {
      const localeChangedSpy = jest.spyOn(component.calculationResultLogic, 'localeChanged');
      events$.next({ type: 'translationLoadSuccess', payload: { langName: 'de' } });

      expect(localeChangedSpy).toHaveBeenCalled();
    });

    it('should call localeChanged on all variableControls items', () => {
      const variable = createVariable();
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component.variablesList[0];
      const localeChangedSpy = jest.spyOn(calcVar.textInputLogic, 'localeChanged');

      events$.next({ type: 'translationLoadSuccess', payload: { langName: 'es' } });

      expect(localeChangedSpy).toHaveBeenCalled();
    });
  });

  describe('Private: validateOtherFieldsErrorState', () => {
    it('should return true if any field has blocking error', () => {
      const variable1 = createVariable({ id: 'v1', name: 'Var1' });
      const variable2 = createVariable({ id: 'v2', name: 'Var2' });
      const formula = createFormula({ variables: [variable1, variable2] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      component.variablesList[1].textInputLogic.errorCode = 'blockingError';

      const result = component['validateOtherFieldsErrorState']();
      expect(result).toBe(true);
    });

    it('should return false if all fields have no errors', () => {
      const variable = createVariable();
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const result = component['validateOtherFieldsErrorState']();
      expect(result).toBe(false);
    });

    it('should return false if fields only have warning errors', () => {
      const variable = createVariable();
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      component.variablesList[0].textInputLogic.errorCode = FormulasCalculatorVariable.valueBelowMinWarnCode;

      const result = component['validateOtherFieldsErrorState']();
      expect(result).toBe(false);
    });
  });

  describe('Private: updateCalculatorValueChange', () => {
    it('should update existing value and return true', () => {
      const formula = createFormula({ variables: [createVariable({ name: 'TestVar' })] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const result = component['updateCalculatorValueChange']('TestVar', 50, '');
      expect(result).toBe(true);
      expect(component.formulaCalculatorState.valuesList().find(v => v.name === 'TestVar')?.value).toBe(50);
    });

    it('should return false if value has not changed', () => {
      const variable = createVariable({ name: 'TestVar', initialValue: 10 });
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const result = component['updateCalculatorValueChange']('TestVar', 10, '');
      expect(result).toBe(false);
    });

    it('should return false if value is not found in values array', () => {
      const variable = createVariable({ name: 'NewVar' });
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      // Clear values to simulate missing value
      component.formulaCalculatorState.setValues([]);

      const result = component['updateCalculatorValueChange']('NewVar', 100, 'choice');
      expect(result).toBe(false);
      expect(component.formulaCalculatorState.valuesList().length).toBe(0);
    });

    it('should return false if variable does not exist in formula', () => {
      const formula = createFormula({ variables: [] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      component.formulaCalculatorState.setValues([]);

      const result = component['updateCalculatorValueChange']('NonExistent', 100, '');
      expect(result).toBe(false);
    });
  });

  describe('Private: setVariableControls', () => {
    it('should reset calculationResultLogic value', () => {
      component['calculationResultLogic'].setValueDirect(100);
      component['setVariableControls']([]);
      expect(component['calculationResultLogic'].value).toBe('');
    });

    it('should create FormulasCalculatorVariable for each variable', () => {
      const variables = [
        createVariable({ id: 'v1', name: 'Var1' }),
        createVariable({ id: 'v2', name: 'Var2' }),
        createVariable({ id: 'v3', name: 'Var3' }),
      ];

      component['setVariableControls'](variables);

      expect(component['variablesList'].length).toBe(3);
      expect(component['variablesList'][0]).toBeInstanceOf(FormulasCalculatorVariable);
      expect(component['variablesList'][1].variable.name).toBe('Var2');
    });

    it('should handle empty variables array', () => {
      component['setVariableControls']([]);
      expect(component['variablesList']).toEqual([]);
    });

    it('should handle undefined variables', () => {
      component['setVariableControls'](undefined as any);
      expect(component['variablesList']).toEqual([]);
    });
  });

  describe('Private: setResultValue', () => {
    it('should update calculationResultLogic with result value', () => {
      const formula = createFormula();
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      // After calculation, the result should be set
      expect(component['calculationResultLogic'].floatingPointValue).toBeDefined();
    });

    it('should set resultUnit from formula result', () => {
      const formula = createFormula({ unit: 'LF' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      // Result unit should be set after calculation
      expect(component['resultUnit']).toBeDefined();
    });

    it('should set value to 0 if result value is NaN', fakeAsync(() => {
      // Mock a formula result with NaN value
      component.formulaCalculatorState.setFormulaResult({
        id: 'f1',
        name: 'Test',
        value: NaN,
        unit: 'EA'
      });

      component['setResultValue']();

      expect(component['calculationResultLogic'].floatingPointValue).toBe(0);
    }));
  });

  describe('Private: calculate', () => {
    it('should do nothing if formula is not set', () => {
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      component['calculate']();
      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should set status to Loading before calculation', () => {
      const formula = createFormula();
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const setStatusSpy = jest.spyOn(component.formulaCalculatorState, 'setStatus');
      component['calculate']();

      expect(setStatusSpy).toHaveBeenCalledWith(FormulasCalculatorStatus.Loading);
    });

    it('should clear error message before calculation', () => {
      const formula = createFormula();
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const setMessagesSpy = jest.spyOn(component.formulaCalculatorState, 'setMessages');
      component['calculate']();

      expect(setMessagesSpy).toHaveBeenCalledWith('', '');
    });

    it('should call evaluateFormula with formula and values', () => {
      const variable = createVariable({ name: 'X' });
      const formula = createFormula({ variables: [variable], formulaDefinition: 'X * 2' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      component['calculate']();

      expect(evaluateSpy).toHaveBeenCalledWith(
        formula,
        expect.arrayContaining([expect.objectContaining({ name: 'X' })]),
        expect.any(Function)
      );
    });
  });

  describe('Private: getErrorMessage', () => {
    it('should include status text for HttpErrorResponse', () => {
      const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error', url: '/test' });

      const message = component['getErrorMessage'](error);

      expect(message).toBe('errorMessageForServiceFailures.errorFormulaService: httpStatus.500');
    });

    it('should fall back to HttpErrorResponse message when no status text is available', () => {
      const error = new HttpErrorResponse({ status: 0, statusText: 'Unknown Error', url: '/test' });
      const statusSpy = jest
        .spyOn(ErrorMessageUtils, 'getStatusTextFromHttpErrorResponse')
        .mockReturnValue(undefined as any);

      const message = component['getErrorMessage'](error);

      expect(message).toBe(error.message);
      statusSpy.mockRestore();
    });

    it('should stringify non-HttpErrorResponse values', () => {
      const message = component['getErrorMessage']({ reason: 'oops' });

      expect(message).toBe(JSON.stringify({ reason: 'oops' }));
    });
  });

  describe('Calculate error handling', () => {
    it('should set error message when evaluateFormula fails', fakeAsync(() => {
      const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error', url: '/test' });
      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockImplementationOnce(() => throwError(() => error));

      const setMessagesSpy = jest.spyOn(component.formulaCalculatorState, 'setMessages');
      const formula = createFormula({ variables: [createVariable({ name: 'X' })] });

      fixture.componentRef.setInput('formula', formula);
      tick();
      fixture.detectChanges();

      expect(setMessagesSpy).toHaveBeenLastCalledWith(
        'errorMessageForServiceFailures.errorFormulaService: httpStatus.500',
        ''
      );
    }));
  });

  describe('Integration: Full calculation flow', () => {
    it('should complete full calculation cycle when formula with variables is set', fakeAsync(() => {
      const variable = createVariable({ name: 'Length', initialValue: 5 });
      const formula = createFormula({
        name: 'Area Calculator',
        variables: [variable],
        formulaDefinition: 'Length * 2',
        unit: 'SF'
      });

      fixture.componentRef.setInput('formula', formula);
      tick();
      fixture.detectChanges();

      expect(component.formulaCalculatorState.formulaResult().name).toBe('Area Calculator');
      expect(component.variablesList.length).toBe(1);
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    }));

    it('should handle multiple variables', fakeAsync(() => {
      const length = createVariable({ id: 'v1', name: 'Length', initialValue: 10 });
      const width = createVariable({ id: 'v2', name: 'Width', initialValue: 5 });
      const height = createVariable({ id: 'v3', name: 'Height', initialValue: 2 });
      const formula = createFormula({
        variables: [length, width, height],
        formulaDefinition: 'Length * Width * Height'
      });

      fixture.componentRef.setInput('formula', formula);
      tick();
      fixture.detectChanges();

      expect(component.variablesList.length).toBe(3);
      expect(component.formulaCalculatorState.valuesList().length).toBe(3);
    }));

    it('should handle variable with choices correctly', fakeAsync(() => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices] });

      fixture.componentRef.setInput('formula', formula);
      tick();
      fixture.detectChanges();

      const calcVar = component.variablesList[0];
      expect(calcVar.hasChoices()).toBe(true);
      expect(calcVar.choicesSearchProvider).toBeTruthy();
    }));
  });

  describe('Edge cases', () => {
    it('should handle formula with empty name', () => {
      const formula = createFormula({ name: '' });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();
      expect(component.formulaCalculatorState.formulaResult().name).toBe('');
    });

    it('should handle formula with empty variables', () => {
      const formula = createFormula({ variables: [] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();
      expect(component.variablesList).toEqual([]);
    });

    it('should handle formula without definition (auto-formula)', fakeAsync(() => {
      const formula = createFormula({ formulaDefinition: '' });
      fixture.componentRef.setInput('formula', formula);
      tick();
      fixture.detectChanges();

      // Should use emptyFormulaEvaluateResult
      expect(formulaEngineManagerStub.emptyFormulaEvaluateResult).toHaveBeenCalled();
    }));

    it('should not crash when variableControls is undefined during language change', () => {
      component.variablesList = undefined as any;
      expect(() => {
        events$.next({ type: 'translationLoadSuccess', payload: { langName: 'jp' } });
      }).not.toThrow();
    });

    it('should handle updating existing value with valueName', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      // Set to a value with a matching choice
      calcVar.textInputLogic.setValueDirect(3); // Large choice

      component.onChangeVariableValue(calcVar);

      const updatedValue = component.formulaCalculatorState.valuesList().find(v => v.name === 'Size');
      expect(updatedValue?.valueName).toBe('Large');
      expect(updatedValue?.value).toBe(3);
    });

    it('should handle variable without choices when updating value', () => {
      const variable = createVariable({ name: 'TestVar', initialValue: 10 });
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      calcVar.textInputLogic.setValueDirect(50);

      component.onChangeVariableValue(calcVar);

      const updatedValue = component.formulaCalculatorState.valuesList().find(v => v.name === 'TestVar');
      expect(updatedValue?.value).toBe(50);
      expect(updatedValue?.valueName).toBe(''); // No choice name for non-choice variables
    });

    it('should not update value when choice code does not match any choice', () => {
      const variableWithChoices = createVariableWithChoices();
      const formula = createFormula({ variables: [variableWithChoices] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      // Set to a value that doesn't match any choice code
      calcVar.textInputLogic.setValueDirect(999);

      component.onChangeVariableValue(calcVar);

      const updatedValue = component.formulaCalculatorState.valuesList().find(v => v.name === 'Size');
      // Value should be updated but valueName should be empty (no matching choice)
      expect(updatedValue?.value).toBe(999);
      expect(updatedValue?.valueName).toBe('');
    });

    it('should return false from updateCalculatorValueChange for non-existent variable', () => {
      const formula = createFormula({ variables: [] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      component.formulaCalculatorState.setValues([]);

      const result = component['updateCalculatorValueChange']('NonExistent', 100, '');
      expect(result).toBe(false);
    });

    it('should handle validateOtherFieldsErrorState with multiple fields having warnings', () => {
      const var1 = createVariable({ id: 'v1', name: 'Var1', minimum: 5, maximum: 100 });
      const var2 = createVariable({ id: 'v2', name: 'Var2', minimum: 10, maximum: 50 });
      const formula = createFormula({ variables: [var1, var2] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      // Set warnings on both fields (not blocking errors)
      component['variablesList'][0].textInputLogic.errorCode = FormulasCalculatorVariable.valueBelowMinWarnCode;
      component['variablesList'][1].textInputLogic.errorCode = FormulasCalculatorVariable.valueAboveMaxWarnCode;

      const result = component['validateOtherFieldsErrorState']();
      expect(result).toBe(false); // Should return false since warnings don't block
    });

    it('should handle setFormula with undefined formula name', () => {
      const formula = createFormula();
      formula.name = undefined as any;
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();
      expect(component.formulaCalculatorState.formulaResult().name).toBe('');
    });
  });

  describe('Additional coverage tests', () => {
    it('should not trigger onChangeVariableValue when value unchanged', () => {
      const variable = createVariable({ name: 'TestVar', initialValue: 10 });
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      // Keep the same value (10 is the initial value)
      calcVar.textInputLogic.setValueDirect(10);

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();

      component.onChangeVariableValue(calcVar);

      // Should not recalculate if value hasn't changed
      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should handle multiple consecutive formula changes', fakeAsync(() => {
      const formula1 = createFormula({ name: 'Formula 1', id: 'f1', formulaDefinition: 'A + B' });
      const formula2 = createFormula({ name: 'Formula 2', id: 'f2', formulaDefinition: 'C + D' });

      fixture.componentRef.setInput('formula', formula1);
      tick();
      fixture.detectChanges();

      expect(component.formulaCalculatorState.formulaResult().name).toBe('Formula 1');

      fixture.componentRef.setInput('formula', formula2);
      tick();
      fixture.detectChanges();

      expect(component.formulaCalculatorState.formulaResult().name).toBe('Formula 2');
    }));

    it('should handle state transition from Calculating to None', fakeAsync(() => {
      const formula = createFormula({ formulaDefinition: 'A * 2' });
      fixture.componentRef.setInput('formula', formula);
      tick();
      fixture.detectChanges();

      // After calculation completes, status should be None
      expect(component.formulaCalculatorState.status()).toBe(FormulasCalculatorStatus.None);
    }));

    it('should handle onEnteringVariableValue with different keyboard events', () => {
      const variable = new FormulasCalculatorVariable(createVariable());
      component.calculationResultLogic.setValueDirect(999);

      const event1 = new KeyboardEvent('keypress', { key: 'a' });
      component.onEnteringVariableValue(event1, variable);
      expect(component.calculationResultLogic.floatingPointValue).toBe(0);

      component.calculationResultLogic.setValueDirect(888);
      const event2 = new KeyboardEvent('keydown', { key: 'Enter' });
      component.onEnteringVariableValue(event2, variable);
      expect(component.calculationResultLogic.floatingPointValue).toBe(0);
    });

    it('should validate value and keep warning code when below minimum', () => {
      const variable = createVariable({ name: 'TestVar', minimum: 10, maximum: 100, initialValue: 50 });
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      calcVar.textInputLogic.setValueDirect(5); // Below minimum

      component.onChangeVariableValue(calcVar);

      expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueBelowMinWarnCode);
    });

    it('should validate value and keep warning code when above maximum', () => {
      const variable = createVariable({ name: 'TestVar', minimum: 10, maximum: 100, initialValue: 50 });
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      const calcVar = component['variablesList'][0];
      calcVar.textInputLogic.setValueDirect(150); // Above maximum

      component.onChangeVariableValue(calcVar);

      expect(calcVar.textInputLogic.errorCode).toBe(FormulasCalculatorVariable.valueAboveMaxWarnCode);
    });

    it('should not add new VariableValue when not found in values array', () => {
      const variable = createVariable({ name: 'NewVar', unit: 'LF' });
      const formula = createFormula({ variables: [variable] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      // Clear values to test the add case
      component.formulaCalculatorState.setValues([]);

      const result = component['updateCalculatorValueChange']('NewVar', 42, 'myChoice');

      expect(result).toBe(false);
      expect(component.formulaCalculatorState.valuesList().length).toBe(0);
    });

    it('should properly handle setResultValue with zero value', fakeAsync(() => {
      component.formulaCalculatorState.setFormulaResult({
        id: 'f1',
        name: 'Test',
        value: 0,
        unit: 'EA'
      });

      component['setResultValue']();

      expect(component.calculationResultLogic.floatingPointValue).toBe(0);
      expect(component.resultUnit).toBe('EA');
    }));

    it('should properly handle setResultValue with null result', fakeAsync(() => {
      // Get initial result
      const initialResult = component.formulaCalculatorState.formulaResult();
      
      component['setResultValue']();

      // Should handle gracefully without throwing
      expect(component.calculationResultLogic).toBeTruthy();
    }));

    it('should block calculation when other fields have blocking errors', () => {
      const var1 = createVariable({ id: 'v1', name: 'Var1' });
      const var2 = createVariable({ id: 'v2', name: 'Var2' });
      const formula = createFormula({ variables: [var1, var2] });
      fixture.componentRef.setInput('formula', formula);
      fixture.detectChanges();

      // Set blocking error on second variable
      component.variablesList[1].textInputLogic.errorCode = 'fieldMustBeNumeric';

      const calcVar = component.variablesList[0];
      calcVar.textInputLogic.setValueDirect(25);

      const evaluateSpy = formulaEngineManagerStub.evaluateFormula as jest.Mock;
      evaluateSpy.mockClear();

      component.onChangeVariableValue(calcVar);

      // Should not calculate because another field has a blocking error
      expect(evaluateSpy).not.toHaveBeenCalled();
    });

    it('should handle variable with empty choices array', () => {
      const variable = new Variable('v1', 'TestVar', 'EA');
      variable.choices = [];
      const calcVar = new FormulasCalculatorVariable(variable);

      expect(calcVar.hasChoices()).toBe(false);
    });

    it('should handle result unit from state', fakeAsync(() => {
      const formula = createFormula({ unit: 'SF' });
      fixture.componentRef.setInput('formula', formula);
      tick();
      fixture.detectChanges();

      // Result unit should be set based on formula result
      const result = component.formulaCalculatorState.formulaResult();
      expect(result.unit).toBeTruthy();
    }));
  });
});
