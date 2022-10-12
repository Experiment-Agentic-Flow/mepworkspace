import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormulasComponent } from './formulas.component';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { Formula, Variable } from '@hcworkspace/ecui/twine-persist';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
//import { FormulaService } from '../services/formula.service';
//import { formulaServiceStub } from '../components/formula-row/formula-row.component.spec';
import { FormulaRepository, FormulaService } from '@hcworkspace/ecui/shared/formulas/data-access';
import { formulaRepositoryStub, formulaServiceStub } from '../components/formula-row/formula-row.component.spec';
import { FormulaRowComponent } from '../components/formula-row/formula-row.component';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { MockMatIconComponent } from '../components/edit-formula/edit-formula.component.spec';

describe('FormulasComponent', () => {
  let component: FormulasComponent;
  let fixture: ComponentFixture<FormulasComponent>;

  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [
        FormulasComponent, FormulaRowComponent
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormulaRepository, useFactory: () => formulaRepositoryStub },
        { provide: FormulaService, useFactory: () => formulaServiceStub }
      ]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormulasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add formula', () => {
    component.addFormula();

    //TODO: change expect after add code to actually add a formula

    expect(component).toBeTruthy();
  });

  it('resortedRows',()=> {
    const formula = new Formula();
    formula.id = '1';
    formula.name = 'test',
    formula.unit = 'acre'

    const formulas: Formula[] = [];
    formulas.push(formula);

    component.columnHeadersLogic.rows = formulas;
    component.resortedRows('');
    expect(component.allFormulas.length).toBeGreaterThanOrEqual(1);
  });

  it('delete Formula row',()=> {
    const formula = new Formula();
    formula.id = '1';
    formula.name = 'test',
    formula.unit = 'acre'

    const spy = spyOn(component, 'showSnackbar');
    component.deleteFormula(formula);
    expect(spy).toHaveBeenCalled();
  });

  it('duplicate Formula', ()=> {
    let variable = new Variable();
    variable.id = '1';    

    const formula = new Formula();
    formula.id = '1';
    formula.name = 'test',
    formula.unit = 'acre'
    formula.variables = [variable];    

    const formula1 = new Formula();
    formula1.id = '1';
    formula1.name = 'Copy of test',
    formula1.unit = 'acre'
    formula1.variables = [variable]; 

    component.allFormulas.push(formula);
    component.allFormulas.push(formula1);

    component.duplicatedFormula(formula);
    expect(component.allFormulas.length).toBe(3);
  });
  
});
