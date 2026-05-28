import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormulasComponent } from './formulas.component';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { formulaRepositoryStub, formulaServiceStub } from '../components/formula-row/formula-row.component.spec';
import { FormulaRowComponent } from '../components/formula-row/formula-row.component';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { Formula, Variable } from '@hcworkspace/ecui/shared/formulas/model';
import { of } from 'rxjs';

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

      component.columnHeadersLogic.rows = [formula];
      component.resortedRows('');

      expect(component.allFormulas.length).toBe(1);
      expect(component.allFormulas[0]).toBe(formula);
    });
  });

  describe('deleteFormula', () => {
    it('should call repository delete with formula id and remove formula from allFormulas when deleting a formula', () => {
      const formula = new Formula();
      formula.id = '1';
      formula.name = 'test';
      formula.unit = 'acre';

      component.allFormulas.push(formula);
      spyOn(formulaRepositoryStub, 'delete').and.returnValue(of(true));

      component.deleteFormula(formula);

      expect(formulaRepositoryStub.delete).toHaveBeenCalledWith('1');
      expect(formulaRepositoryStub.delete).toHaveBeenCalledTimes(1);
      expect(component.allFormulas).not.toContain(formula);
    });
  });

  describe('duplicatedFormula', () => {
    it('should add a duplicated formula to allFormulas and call repository add twice when duplicatedFormula is called', () => {
      const variable = new Variable();
      variable.id = '1';

      const formula = new Formula();
      formula.id = '1';
      formula.name = 'test';
      formula.unit = 'acre';
      formula.variables = [variable];

      const formula1 = new Formula();
      formula1.id = '2';
      formula1.name = 'Copy of test';
      formula1.unit = 'acre';
      formula1.variables = [variable];

      component.allFormulas.push(formula);
      component.allFormulas.push(formula1);

      spyOn(formulaRepositoryStub, 'add').and.callThrough();

      component.duplicatedFormula(formula);

      expect(formulaRepositoryStub.add).toHaveBeenCalledTimes(2);
      expect(component.allFormulas.length).toBe(3);
      const addedFormula = component.allFormulas.find(f => f.id !== formula.id && f.id !== formula1.id);
      expect(addedFormula).toBeTruthy();
    });
  });

});
