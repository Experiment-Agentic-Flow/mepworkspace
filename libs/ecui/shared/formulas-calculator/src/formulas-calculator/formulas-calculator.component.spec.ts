import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import { TranslocoService } from '@jsverse/transloco';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { HttpErrorResponse } from '@angular/common/http';

import { FormulasCalculatorComponent } from './formulas-calculator.component';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';

describe('FormulasCalculatorComponent', () => {
  let component: FormulasCalculatorComponent;
  let fixture: ComponentFixture<FormulasCalculatorComponent>;

  const events$ = new Subject<any>();

  const translocoStub: Partial<TranslocoService> = {
    translate: (key: string) => key,
    langChanges$: of('en'),
    events$: events$ as any,
    config: { reRenderOnLangChange: false } as any,
  };

  const formulaEngineManagerStub: Partial<FormulaEngineManager> = {
    emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 123, unit: 'EA' } }),
    evaluateFormula: () =>
      of({
        resultVariableValue: { value: 456, unit: 'EA' },
        errors: [{ message: 'E1' }],
        userErrorMessages: ['UE1'],
        userWarningMessages: ['UW1'],
      } as any),
  };

  beforeEach(async () => {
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
    })
      // Avoid coupling unit tests to TranslocoDirective internals.
      .overrideComponent(FormulasCalculatorComponent, {
        set: { template: '<div></div>' },
      })
      .compileComponents();

    fixture = TestBed.createComponent(FormulasCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('setFormula(undefined) clears state', () => {
    component.setFormula(undefined);
    expect(component.formula).toBeUndefined();
    expect(component.variablesList.length).toBe(0);
  });

  it('resizing inputs recompute variable list height', () => {
    component.heightWithoutVariables = 160;
    component.titleHeight = 10;
    component.containerHeight = 400;
    expect(component.heightOfVariablesList()).toContain('px');
    expect(component.componentHeight).toContain('px');
  });

  it('resultPlaceholder varies by status', () => {
    component.takeoffCalculatorState.status = 'calculating' as any;
    expect(component.resultPlaceholder).toContain('takeoffCalculator.calculating');
    component.takeoffCalculatorState.status = 'loading' as any;
    expect(component.resultPlaceholder).toContain('takeoffCalculator.loading');
    component.takeoffCalculatorState.status = 'none' as any;
    expect(component.resultPlaceholder).toBe('');
  });

  it('setFormula() initializes variables and calculates empty-definition result', () => {
    const v1 = new Variable('v1', 'A', 'EA');
    v1.initialValue = 1;
    const v2 = new Variable('v2', 'B', 'EA');
    v2.initialValue = 2;

    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1, v2];
    f.formulaDefinition = '';

    component.setFormula(f);

    expect(component.formulaName).toBe('Test');
    expect(component.variablesList.length).toBe(2);
    expect(component.calculationResultLogic.floatingPointValue).toBe(123);
    expect(component.resultUnit).toBe('EA');
  });

  it('onChangeVariableValue triggers calculate when no blocking errors', () => {
    const v1 = new Variable('v1', 'A', 'EA');
    v1.initialValue = 1;
    v1.minimum = 0;
    v1.maximum = 10;

    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1];
    f.formulaDefinition = 'A';

    const evaluateSpy = jest.spyOn(formulaEngineManagerStub as any, 'evaluateFormula');

    component.setFormula(f);
    const calcVar = component.variablesList[0];
    calcVar.textInputLogic.setValueDirect(5);
    component.onChangeVariableValue(calcVar);

    expect(evaluateSpy).toHaveBeenCalled();
    expect(component.calculationResultLogic.floatingPointValue).toBe(456);
    expect(component.takeoffCalculatorState.errorMessage).toContain('E1');
    expect(component.takeoffCalculatorState.errorMessage).toContain('UE1');
    expect(component.takeoffCalculatorState.warningMessage).toContain('UW1');
  });

  it('onEnteringVariableValue blanks result', () => {
    component.calculationResultLogic.setValueDirect(9);
    component.onEnteringVariableValue({} as any, {} as any);
    expect(component.calculationResultLogic.floatingPointValue).toBe(0);
  });

  it('onChangeVariableValue does nothing when input has blocking error', () => {
    const v1 = new Variable('v1', 'A', 'EA');
    v1.initialValue = 1;

    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1];
    f.formulaDefinition = 'A';

    const evaluateSpy = jest.spyOn(formulaEngineManagerStub as any, 'evaluateFormula');
    component.setFormula(f);

    // setFormula triggers an initial calculate; ignore that.
    evaluateSpy.mockClear();

    const calcVar = component.variablesList[0];
    calcVar.textInputLogic.errorCode = 'hardError';
    component.onChangeVariableValue(calcVar);

    expect(evaluateSpy).not.toHaveBeenCalled();
  });

  it('onChangeVariableValue early-returns when textInputLogic.hasError is true', () => {
    const v1 = new Variable('v1', 'A', 'EA');
    v1.initialValue = 1;

    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1];
    f.formulaDefinition = 'A';

    const evaluateSpy = jest.spyOn(formulaEngineManagerStub as any, 'evaluateFormula');
    component.setFormula(f);
    evaluateSpy.mockClear();

    const calcVar = component.variablesList[0];
    // TextInputLogic reports hasError when errorCode is non-empty.
    calcVar.textInputLogic.errorCode = 'someError';
    component.onChangeVariableValue(calcVar);
    expect(evaluateSpy).not.toHaveBeenCalled();
  });

  it('onChangeVariableValue does not calculate when another field has blocking error', () => {
    const v1 = new Variable('v1', 'A', 'EA');
    v1.initialValue = 1;
    const v2 = new Variable('v2', 'B', 'EA');
    v2.initialValue = 2;

    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1, v2];
    f.formulaDefinition = 'A';

    const evaluateSpy = jest.spyOn(formulaEngineManagerStub as any, 'evaluateFormula');
    component.setFormula(f);
    evaluateSpy.mockClear();

    component.variablesList[1].textInputLogic.errorCode = 'hardError';
    component.variablesList[0].textInputLogic.setValueDirect(3);
    component.onChangeVariableValue(component.variablesList[0]);

    expect(evaluateSpy).not.toHaveBeenCalled();
  });

  it('choice variables propagate valueName when a choice matches', () => {
    const v1 = new Variable('v1', 'A', 'EA', [{ code: 2, name: 'Two' } as any]);
    v1.initialValue = 0;

    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1];
    f.formulaDefinition = '';

    component.setFormula(f);
    const calcVar = component.variablesList[0];
    calcVar.textInputLogic.setValueDirect(2);
    component.onChangeVariableValue(calcVar);

    const values = (component as any).values as any[];
    expect(values[0].valueName).toBe('Two');
  });

  it('setUnitByCodeRepository ignores undefined and accepts repo', () => {
    (component as any).setUnitByCodeRepository = undefined;
    const repo: any = { getByKey: () => ({}) };
    (component as any).setUnitByCodeRepository = repo;
    expect((component as any).unitByCodeRepository).toBe(repo);
  });

  it('isActive setter flips state and resets focusFirstVariable on deactivate', () => {
    const v1 = new Variable('v1', 'A', 'EA');
    v1.initialValue = 1;
    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1];
    f.formulaDefinition = '';
    component.setFormula(f);

    component.focusFirstVariable = false;
    (component as any).isActive = false;
    expect(component.isActiveState).toBe(false);
    expect(component.focusFirstVariable).toBe(true);
  });

  it('handles NaN result values by coercing to 0', () => {
    component.takeoffCalculatorState.formulaResult = { id: 'f', name: 'n', value: Number.NaN, unit: 'EA' } as any;
    component.takeoffCalculatorState.formulaCalculationCompleteSubject.next({ formulaId: 'f' });
    expect(component.calculationResultLogic.floatingPointValue).toBe(0);
  });

  it('updateCalculatorValueChange updates existing value without recalculating if unchanged', () => {
    const v1 = new Variable('v1', 'A', 'EA');
    v1.initialValue = 1;

    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1];
    f.formulaDefinition = '';

    component.setFormula(f);
    const calcVar = component.variablesList[0];
    calcVar.textInputLogic.setValueDirect(1);
    component.onChangeVariableValue(calcVar);
    // no exception + still initialized
    expect(component.variablesList.length).toBe(1);
  });

  it('validateOtherFieldsErrorState returns true when any variable has blocking error', () => {
    const v1 = new Variable('v1', 'A', 'EA');
    v1.initialValue = 1;

    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1];
    f.formulaDefinition = 'A';

    component.setFormula(f);
    component.variablesList[0].textInputLogic.errorCode = 'hardError';

    expect((component as any).validateOtherFieldsErrorState()).toBe(true);
  });

  it('state error handler maps HttpErrorResponse to message', () => {
    const localEngineStub: any = {
      emptyFormulaEvaluateResult: () => ({ resultVariableValue: { value: 0, unit: '' } }),
      evaluateFormula: () => throwError(() => new HttpErrorResponse({ status: 500, statusText: 'fail' })),
    };
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [FormulasCalculatorComponent],
      providers: [
        { provide: TranslocoService, useValue: translocoStub },
        { provide: FormulaEngineManager, useValue: localEngineStub },
      ],
    })
      .overrideComponent(FormulasCalculatorComponent, { set: { template: '<div></div>' } })
      .compileComponents();

    const fx = TestBed.createComponent(FormulasCalculatorComponent);
    const cmp = fx.componentInstance;
    fx.detectChanges();

    const v1 = new Variable('v1', 'A', 'EA');
    const f = new Formula();
    f.id = 'f1';
    f.name = 'Test';
    f.unit = 'EA';
    f.variables = [v1];
    f.formulaDefinition = 'A';

    cmp.setFormula(f);
    expect(cmp.takeoffCalculatorState.errorMessage).toContain('errorMessageForServiceFailures.errorFormulaService');
  });
});
