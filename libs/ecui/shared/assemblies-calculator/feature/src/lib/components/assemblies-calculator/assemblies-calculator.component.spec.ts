import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';

import { RepositoryByKey } from '@hcworkspace/ecui/utils-common';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { FormulaEngineManager } from '@hcworkspace/ecui/shared/formulas/data-access';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { TranslocoService } from '@jsverse/transloco';

import { AssembliesCalculatorComponent } from './assemblies-calculator.component';

describe('AssembliesCalculatorComponent', () => {
  let component: AssembliesCalculatorComponent;
  let fixture: ComponentFixture<AssembliesCalculatorComponent>;

  const events$ = new Subject<any>();
  const translocoStub: Partial<TranslocoService> = {
    translate: ((key: any) => key) as any,
    langChanges$: of('en'),
    events$: events$ as any,
    config: { reRenderOnLangChange: false } as any,
  };

  const formulaEngineManagerStub: Partial<FormulaEngineManager> = {
    emptyFormulaEvaluateResult: jest.fn((_: any) => ({ resultVariableValue: { value: 0, unit: 'EA' } })) as any,
    evaluateFormula: jest.fn(() =>
      of({
        resultVariableValue: { value: 0, unit: 'EA' },
        errors: [],
        userErrorMessages: [],
        userWarningMessages: [],
      } as any)
    ) as any,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssembliesCalculatorComponent],
      providers: [
        { provide: TranslocoService, useValue: translocoStub },
        { provide: FormulaEngineManager, useValue: formulaEngineManagerStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AssembliesCalculatorComponent);
    component = fixture.componentInstance;

    const formula = new Formula();
    formula.id = 'assembly-formula';
    formula.name = 'Assembly Calculator';
    formula.unit = 'EA';
    formula.variables = [];

    const unitRepo = new RepositoryByKey<UnitWithCode>('code');

    fixture.componentRef.setInput('formula', formula);
    fixture.componentRef.setInput('unitByCodeRepository', unitRepo);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
