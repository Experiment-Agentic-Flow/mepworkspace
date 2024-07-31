import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Variable } from '@hcworkspace/ecui/shared/formulas/model';
import {
  UnitOfMeasureAndMetadata,
  UnitRepository
} from '@hcworkspace/ecui/shared/units/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';
import { EditVariableComponent } from './edit-variable.component';
//import { UnitSearchType, SuggestionSelection } from 'libs/ui-common/src/lib/components/autoComplete/SearchProviders';
//import { TextInputLogic } from 'libs/ui-common/src/lib/components/textinput/logic/TextInputLogic';
import { FormsModule } from '@angular/forms';
import { UnitDto, UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { AutoCompleteComponent, InputLabelComponent, MoreComponent, SuggestionSelection, TabComponent, TabsComponent, TextInputComponent, TextInputErrorComponent, TextInputLogic, UnitSearchType } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';

describe('EditVariableComponent', () => {
  let component: EditVariableComponent;
  let fixture: ComponentFixture<EditVariableComponent>;
  const units = new UnitOfMeasureAndMetadata();
  let unit = new UnitDto();
  unit.code =  'sqft';
  units.uom = new Array<UnitDto>();
  units.uom.push(unit);
  unit = new UnitDto();
  unit.code =  'meter';
  units.uom.push(unit);
  const unitsFromUnitRepository = units.uom.map(dto => new UnitWithCode(dto.code, undefined));
  //   const unitsFacadeStub = <any>{
  //     get allUnitOfMeasureAndMetadata$() {
  //       return of(units);
  //     },
  //     loadAllUnitOfMeasureAndMetadata() {}
  //   };

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of(unitsFromUnitRepository);
    }
  };

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [
        EditVariableComponent, 
        MockComponent(MoreComponent), 
        TextInputComponent, 
        AutoCompleteComponent, 
        TabsComponent, 
        TabComponent,
        InputLabelComponent,
        TextInputErrorComponent,
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule, FormsModule 
      ],
      providers: [
        //{ provide: UnitsFacade, useFactory: () => unitsFacadeStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditVariableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const variable = new Variable();
    variable.name = 'name';
    variable.note = 'note';
    variable.unit = 'unit';
    variable.minimum = 2;
    variable.maximum = 5;
    variable.initialValue = 2;
    //variable.variableType = 0;
    component.variableToEdit = variable;
    component.allVariables = [variable];
    component.autoSelectNameOnLoad = true;
    component.ngOnChanges({
      allVariables: new SimpleChange(null, component.allVariables, null),
      autoSelectNameOnLoad: new SimpleChange(null, component.autoSelectNameOnLoad, null),
      variableToEdit: new SimpleChange(null, component.variableToEdit, null)
    });
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('set undefined value', () => {
    const variable = new Variable();
    variable.name = 'name';
    variable.note = 'note';
    variable.unit = 'unit';
    variable.minimum = 2;
    variable.maximum = 5;
    variable.initialValue = 2;
    //variable.variableType = 0;
    component.variables = undefined;
    component.variableToEdit = variable;
    fixture.detectChanges();

    expect(component.variables).toBeUndefined();
  });

  it('On variable name and note change', () => {
    component.variableToEdit = new Variable();
    fixture.detectChanges();
    component.variableNameLogic = new TextInputLogic();
    component.variableNameLogic.value = 'name';
    component.variable = new Variable();
    component.variable.name = 'old name';
    component.variable.note = 'old note';
    const spy = spyOn(component.fieldChanged, 'emit');
    component.onNameChange();
    expect(spy).toHaveBeenCalled();

    component.note = 'note';
    component.variableToEdit.note = 'note';
    component.onNoteFocusOut();
    expect(spy).toHaveBeenCalled();

    component.note = 'note1';
    component.onNoteFocusOut();

    component.note = undefined;
    component.variableToEdit.note = undefined;
    component.onNoteFocusOut();
    expect(spy).toHaveBeenCalled();

    component.minimumLogic.value = 'minimum';
    component.onMinimumChange();
    expect(spy).toHaveBeenCalled();

    component.maximumLogic.value = '5';
    component.onMaximumChange();
    expect(spy).toHaveBeenCalled();

    component.initialValueLogic.value = '1';
    component.onInitialValueChange();
    expect(spy).toHaveBeenCalled();

    component.minimumLogic.value = '10';
    component.onMinimumChange();

    component.maximumLogic.value = '15';
    component.onMaximumChange();
    expect(spy).toHaveBeenCalled();
  });

  it('on Suggestion Selected', () => {
    const u1 = new UnitDto();
    u1.name = 'sqft';
    u1.code =  'sqft';
    const u2 = new UnitDto();
    u1.name = 'm2';
    u2.code =  'm2';

    const selection = new SuggestionSelection();
    const v = new UnitDto();
    v.name = 'sqft';
    v.code =  'sqft';
    selection.suggestion = new UnitSearchType(v, v.code);
    component.unitSearchProvider.setItems([u1, u2]);

    component.onFocus();
    expect(component.unitSearchProvider.suggestions.length).toBe(2);

    component.onUnitSelected(selection);
    expect(component.variableUnitLogic.hasError).toBeFalsy();
  });

  it('onUnitEntered', () => {
    const u1 = new UnitDto();
    u1.code =  'sqft';
    const u2 = new UnitDto();
    u2.code =  'm2';
    component.unitSearchProvider.setItems([u1, u2]);
    component.onUnitEntered();

    component.variableUnitLogic.value = 'sqft';
    component.onUnitEntered();
    expect(component.variableUnitLogic.hasError).toBeFalsy();

    component.variableUnitLogic.value = 'aaa';
    component.onUnitEntered();
    expect(component.variableUnitLogic.hasError).toBeTruthy();
  });

  it('validate variable on blur', () => {
    component.variableToEdit = new Variable();
    component.variableToEdit.name = "name";
    fixture.detectChanges();
    component.variableNameLogic = new TextInputLogic();
    expect(component.variableNameLogic.validatorBlur).toBeFalsy();
    component.validateVariableNameBlur();
    expect(component.variableNameLogic.errorCode).toBe('fieldIsRequired');

    component.variableNameLogic.value = 'name';
    component.validateVariableNameBlur();
    expect(component.variableNameLogic.errorCode).toBe('');

    component.variableNameLogic.value =
      'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
    component.validateVariableNameBlur();
    expect(component.variableNameLogic.errorCode).toBe('fieldMustBeFewerChars');
    //  expect(component.variableNameLogic.validateBlur()).toBeFalsy();

    const variable = new Variable();
    variable.id = '2';
    variable.name = 'name1';
    component.allVariables = [];
    component.allVariables.push(variable);

    component.variableNameLogic.value = 'name1';
    component.validateVariableNameBlur();
    expect(component.variableNameLogic.errorCode).toBe('variableNameAlreadyExists');

    component.variableNameLogic.value = 'name1';
    component.variableToEdit.name = "name1";
    component.validateVariableNameBlur();
    expect(component.variableNameLogic.errorCode).toBe('variableNameAlreadyExists');
  });

  it('validate variable on key', () => {
    component.variableNameLogic.value = '';
    component.validateVariableNameKey();

    component.variableNameLogic.value = 'name';
    component.validateVariableNameKey();
    expect(component.variableNameLogic.errorCode).toBe('');

    component.variableNameLogic.value =
      'very Large value to test Name validation abcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcdefghijklmnopqrstuvwxyzABCDEFGHIJabcddsdsdsd';
    component.validateVariableNameKey();
    expect(component.variableNameLogic.errorCode).toBe('fieldMustBeFewerChars');
  });

  it('else part with ngOnInit', () => {
    //const spy = spyOnProperty(unitsFacadeStub, 'allUnitOfMeasureAndMetadata$').and.returnValue(of(undefined));
    //const spy = spyOnProperty(unitRepositoryStub, 'getUnits').and.returnValue(of(undefined));
    //component.ngOnInit()
    //expect(spy).toHaveBeenCalled();
  });

  it('get tooltip', () => {
    component.variableNameLogic.value = 'variableName';
    component.maximumLogic.value = '';
    component.minimumLogic.value = '';
    component.note = 'note';
    component.variableUnitLogic.value = 'variableUnit';
    component.initialValueLogic.value = 'initValue';

    expect(component.toolTipMaximum).toEqual('');
    expect(component.toolTipMinimum).toEqual('');
    expect(component.toolTipVariableName).toEqual('variableName');
    expect(component.toolTipInitialValue).toEqual('initValue');
    expect(component.toolTipVariableUnitLogic).toEqual('variableUnit');
    expect(component.toolTipNote).toEqual('note');

    component.initialValueLogic.value = undefined;
    expect(component.toolTipInitialValue).toEqual('');
  });

  it('should set field values', () => {
    const variable = new Variable();
    variable.name = 'var 1';
    variable.note = 'var 1';
    variable.unit = 'sqft';
    variable.minimum = 1;
    variable.maximum = 3;
    variable.initialValue = 3;

    component.autoSelectNameOnLoad = true;
    component.setFieldValues(variable);

    // For else part
    component.autoSelectNameOnLoad = false;
    component.setFieldValues(variable);

    expect(component.variableNameLogic.value).toBe(variable.name);
    expect(component.variableUnitLogic.value).toBe(variable.unit);
    expect(component.note).toBe(variable.note);
    expect(component.minimumLogic.integerValue).toBe(variable.minimum);
    expect(component.maximumLogic.integerValue).toBe(variable.maximum);
    expect(component.initialValueLogic.integerValue).toBe(variable.initialValue);

    variable.note = undefined
    component.setFieldValues(variable);
    expect(component.note).toBe('');
  });

  it('Else part for Changes on name, max, initial', () => {
    component.variable = new Variable();
    component.variable.name = 'old name';
    component.variableNameLogic = new TextInputLogic();
    component.variableNameLogic.errorCode = 'error';
    component.variableNameLogic.value = 'test';
    component.onNameChange();

    component.initialValueLogic = new TextInputLogic();
    component.initialValueLogic.setInitialValue(1);

    component.variable = new Variable();
    component.variable.initialValue = 1;
    fixture.detectChanges();
    component.onInitialValueChange();

    component.maximumLogic = new TextInputLogic();
    component.maximumLogic.setInitialValue(1);

    component.variable = new Variable();
    component.variable.maximum = 1;
    fixture.detectChanges();

    const onChangeSpy = spyOn(component, 'onChange');
    component.onMaximumChange();
    expect(onChangeSpy).not.toHaveBeenCalled();
  });

  // TextInput has its own number validation
  // it('should validate Number field on key',()=>{
  //   const textInput = new TextInputLogic(TextInputLogicMode.FloatingPoint);
  //   textInput.value = "1k";
  //   expect(component.validateNumberOnKey(textInput)).toBeTruthy();

  //   textInput.value = "1";
  //   component.validateNumberOnKey(textInput);
  //   expect(textInput.hasError).toBeFalsy();

  //   component.initialValueLogic= new TextInputLogic(TextInputLogicMode.FloatingPoint);
  //   component.initialValueLogic.value = "1234567890123456";
  //   component.validateNumberOnKey(component.initialValueLogic);
  //   expect(component.initialValueLogic.hasError).toBeFalsy();
  // })
});
