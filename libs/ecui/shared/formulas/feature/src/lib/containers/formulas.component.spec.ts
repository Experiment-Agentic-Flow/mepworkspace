import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormulasComponent } from './formulas.component';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
//import { FormulaService } from '../services/formula.service';
//import { formulaServiceStub } from '../components/formula-row/formula-row.component.spec';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { formulaRepositoryStub, formulaServiceStub } from '../components/formula-row/formula-row.component.spec';
import { FormulaRowComponent } from '../components/formula-row/formula-row.component';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { Formula, Variable } from '@hcworkspace/ecui/shared/formulas/model';

describe('FormulasComponent', () => {
  let component: FormulasComponent;
  let fixture: ComponentFixture<FormulasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [
        FormulasComponent, FormulaRowComponent
      ],
      providers: [
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormulasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('addFormula', () => {
    it('should call addFormula when adding a formula', () => { // COVERAGE_ONLY
      component.addFormula();

      //TODO: change expect after add code to actually add a formula

      expect(component).toBeTruthy();
    });
  });

  describe('resortedRows', () => {
    it('should copy sorted rows into allFormulas when resortedRows is called', () => {
      const formula = new Formula();
      formula.id = '1';
      formula.name = 'test';
      formula.unit = 'acre';

      const formulas: Formula[] = [];
      formulas.push(formula);

      component.columnHeadersLogic.rows = formulas;
      component.resortedRows('');
      expect(component.allFormulas.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('deleteFormula', () => {
    it('should call showSnackbar when deleting a formula', () => {
      const formula = new Formula();
      formula.id = '1';
      formula.name = 'test';
      formula.unit = 'acre';

      const spy = spyOn(component, 'showSnackbar');
      component.deleteFormula(formula);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('duplicatedFormula', () => {
    it('should add a duplicated formula when duplicatedFormula is called', () => {
      let variable = new Variable();
      variable.id = '1';

      const formula = new Formula();
      formula.id = '1';
      formula.name = 'test';
      formula.unit = 'acre';
      formula.variables = [variable];

      const formula1 = new Formula();
      formula1.id = '1';
      formula1.name = 'Copy of test';
      formula1.unit = 'acre';
      formula1.variables = [variable];

      component.allFormulas.push(formula);
      component.allFormulas.push(formula1);

      component.duplicatedFormula(formula);
      expect(component.allFormulas.length).toBe(3);
    });
  });

});
