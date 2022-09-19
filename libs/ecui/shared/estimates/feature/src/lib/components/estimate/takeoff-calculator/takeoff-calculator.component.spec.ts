import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffCalculatorComponent, TakeoffCalculatorStatus } from './takeoff-calculator.component';
import { TakeoffVariable } from './takeoffVariable';
import { FormulaResult, Variable } from '@hcworkspace/ecui/twine-persist';
import { TextInputLogic, UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { ElementRef, SimpleChange } from '@angular/core';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';

describe('TakeoffCalculatorComponent', () => {
  let component: TakeoffCalculatorComponent;
  let fixture: ComponentFixture<TakeoffCalculatorComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffCalculatorComponent ],
      imports: [RouterTestingModule, MatIconModule, TranslocoTestingModule, UiCommonModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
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
     })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffCalculatorComponent);
    component = fixture.componentInstance;
    const variable = new Variable();
    variable.id = '123';
    variable.name = 'test var';
    variable.initialValue = 0;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(3);
    takeoffVariable.variable = variable;
    component.variablesList = [];
    component.variablesList.push(takeoffVariable);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit onAddResult and onSubtractResult', () => {
    component.quantityResult.value= '12';
    const onAddSpy=  spyOn(component.onAdd,'emit');
    component.onAddClicked();
    expect(onAddSpy).toHaveBeenCalled();

    const onSubSpy=  spyOn(component.onSubtract,'emit');
    component.onSubtractClicked();
    expect(onSubSpy).toHaveBeenCalled();
  });

  it('should emit value on changed quantity result', () => {
    component.setResultValue = new FormulaResult("", "", NaN, "ft");

    component.setResultValue = new FormulaResult("", "", 2, "ft");
    component.setvariablesList = undefined;
    expect(component.setvariablesList).toBeUndefined();
    component.isActive = true;

    const variable = new Variable();
    variable.id = '1';
    variable.name = 'name';
    variable.minimum = 0;
    variable.maximum = 5;
    const takeoffVariable = new TakeoffVariable(variable);
    takeoffVariable.textInputLogic = new TextInputLogic();
    takeoffVariable.textInputLogic.setInitialValue(2);
    takeoffVariable.variable = variable;
    component.setvariablesList = [variable];

    const spy = spyOn(component.onValueChanged,'emit');
    component.onChangeVariableValue(takeoffVariable);

    component.variablesList[0].textInputLogic = new TextInputLogic();
    component.variablesList[0].textInputLogic.setInitialValue(15);
    component.variablesList[0].variable = variable;
    component.isActive = true;
    component.onChangeVariableValue(component.variablesList[0]);
    //component.disableButtons;

    expect(spy).toHaveBeenCalled();
  })

  it('To cover TakeoffVariable and more',() => {
    const variable = new Variable();
    const takeoffVariable = new TakeoffVariable(variable);
    expect(takeoffVariable.toolTip).toEqual('');
    expect(takeoffVariable.id).toEqual('');

    takeoffVariable.textInputLogic.value = 'test';
    takeoffVariable.variable.note = 'note';
    expect(takeoffVariable.toolTip).toEqual('note');

    variable.minimum = 5;
    takeoffVariable.textInputLogic.value = '1';
    takeoffVariable.validateValue();

    component.status = TakeoffCalculatorStatus.Loading;
    expect(component.resultPlaceholder).toBeDefined();
    component.onAddClicked();
    component.status = TakeoffCalculatorStatus.Calculating;
    expect(component.resultPlaceholder).toBeDefined();
    component.onSubtractClicked();
    component.status = TakeoffCalculatorStatus.None;
    component.status = TakeoffCalculatorStatus.None;

    component.setResultValue = undefined;

    const vars = [new Variable(), new Variable()];
    vars[0].id = '1';
    vars[1].id = '2';
    component.setvariablesList = vars;
    component.isActive = true;

    component.variablesList[0].textInputLogic.errorCode = 'other';
    expect(component.disabledAddSubtract).toBeTruthy();
    component.onChangeVariableValue(component.variablesList[0]);
  });

  it('should scroll on focus',() => {
    const variable = new Variable();
    const takeoffVariable = new TakeoffVariable(variable);
    component.onFocus(takeoffVariable);

    takeoffVariable.textInputLogic.value = "25";
    takeoffVariable.textInputLogic.errorCode = "valueAboveMaxError";
    component.variablesList.push(takeoffVariable);
    component.variableField = { nativeElement: {scrollTop: 0, scrollHeight: 5}} as ElementRef;

    component.onFocus(takeoffVariable);
    expect(component.variableField.nativeElement.scrollTop).toEqual(5);
  });

  it('ngOnChanges- On Error message change',()=>{
    component.errorMessage = '';
    component.ngOnChanges({'errorMessage': new SimpleChange('','error',true)});
    expect(component.errorMessage).toEqual('error');

    component.errorMessage = '';
    component.ngOnChanges({'variablesList': new SimpleChange('',[],true)});
    expect(component.errorMessage).toEqual('');
  })
});
