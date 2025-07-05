import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { DataEntryMode, DataType } from "@hcworkspace/ecui/utils-common-model";

import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { AutoCompleteComponent } from '@hcworkspace/ecui/ui-common';
import { SearchProvider, SuggestionSelection, UnitSearchType } from '@hcworkspace/ecui/ui-common';
import { BsCheckBoxComboBoxComponent } from '@hcworkspace/ecui/ui-common';
import { BsComboBoxComponent } from '@hcworkspace/ecui/ui-common';
import { CustomCheckBoxComponent } from '@hcworkspace/ecui/ui-common';
import { InputLabelComponent } from '@hcworkspace/ecui/ui-common';
import { TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';
import { TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { TextInputComponent } from '@hcworkspace/ecui/ui-common';
import { DataEntryInfo, DataEntryLogic } from './data-entry-logic';
import { DataEntryComponent } from './data-entry.component';
import { Formula } from '@hcworkspace/ecui/shared/formulas/model';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { TextInputRules, TextInputRulesCharacterTest } from "@hcworkspace/ecui/utils-common";

describe(DataEntryComponent.name, () => {
  let component: DataEntryComponent;
  let fixture: ComponentFixture<DataEntryComponent>;
  function dataChanged(id: string, fieldName: string, dataType: DataType, value: any): void {}
  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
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
        DataEntryComponent,
        BsCheckBoxComboBoxComponent,
        TextInputComponent,
        AutoCompleteComponent,
        InputLabelComponent,
        BsComboBoxComponent,
        CustomCheckBoxComponent,
        TextInputErrorComponent,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DataEntryComponent);
    component = fixture.componentInstance;
    const dataType: DataType = undefined;
    const dataInfo = new DataEntryInfo(2, 'fieldName', dataType, 'fieldDisplayName', 60, 'left', 'format');
    component.logic = new DataEntryLogic('1', 'name', dataInfo, dataChanged);
    component.logic.autoCompleteProvider = new SearchProvider();
    component.logic.autoCompleteProvider.suggestions = new Array<any>();
    component.logic.textInputLogic = new TextInputLogic();
    component.logic.dataEntryInfo.textInputRules = new TextInputRules(2, 5);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('dataentry logic', () => {
    const formula = new Formula();
    formula.id = '1';
    formula.name = 'test',
    formula.unit = 'acre'

    const formulas: Formula[] = [];
    formulas.push(formula);
    component.logic.setUpFormulas(formulas)
    component.logic.fieldLostFocus = ()=>true;
    component.logic.onFocusOut('a')
    component.logic.fieldLostFocus = undefined;
    component.logic.onFocusOut('a')
    component.logic.setUpFormulas(undefined)
    expect(component.logic.autoCompleteProvider).toBeTruthy();
  });

  it('shoudl be textInput', () => {
    fixture.detectChanges();
    const dataMode: DataEntryMode = undefined;
    const dataType: DataType = undefined;
    const dataInfo = new DataEntryInfo(dataMode, 'fieldName', dataType, 'fieldDisplayName', 60, 'left', 'format');
    component.logic = new DataEntryLogic('1', 'name', dataInfo, component.logic.dataChanged);
    component.checkValidLogic();
    expect(component.checkValidLogic).toBeTruthy();
    const isSpacer = component.isSpacer;
    expect(isSpacer).toBeFalsy();
    component.logic.dataEntryInfo.fieldDisplayName = '1';
    const label = component.label;
    const isTextInput = component.isTextInput;
    expect(component.logic.dataEntryInfo.fieldDisplayName).toEqual('1');
    expect(component.checkValidLogic).toBeTruthy();
  });

  it('should work with checkValidLogic if dataEntryInfo is undefined', () => {
    fixture.detectChanges();
    const dataMode: DataEntryMode = undefined;
    const dataType: DataType = undefined;
    const dataInfo = new DataEntryInfo(dataMode, 'fieldName', dataType, 'fieldDisplayName', 60, 'left', 'format');
    component.logic = new DataEntryLogic('1', 'name', dataInfo, component.logic.dataChanged);
    component.logic.dataEntryInfo = undefined;
    component.checkValidLogic();
    expect(component.logic.dataEntryInfo).toBeUndefined();
  });

  it('should work when logic is undefined', () => {
    component.logic = undefined;
    const label = component.label;
    const isTextInput = component.isTextInput;
    expect(isTextInput).toBeFalsy();
    const isAutoComplete = component.isAutoComplete;
    expect(isAutoComplete).toBeFalsy();
    const isComboBox = component.isComboBox;
    expect(isAutoComplete).toBeFalsy();
    const isCheckBoxComboBox = component.isCheckBoxComboBox;
    expect(component.isCheckBoxComboBox).toBeFalsy();
    const isSpacer = component.isSpacer;
    expect(component.isSpacer).toBeFalsy();
    const checkValidLogic = component.checkValidLogic;
    expect(component.logic).toBeUndefined();
  });

  it('verify isCheckBoxComboBox, isComboBox & checkValidLogic', () => {
    const dataMode: DataEntryMode = undefined;
    const dataType: DataType = undefined;
    const dataInfo = new DataEntryInfo(dataMode, 'fieldName', dataType, 'fieldDisplayName', 60, 'left', 'format');
    component.logic.dataChanged = () => {};
    component.logic = new DataEntryLogic('1', 'name', dataInfo, component.logic.dataChanged);
    component.logic.dataEntryInfo.fieldDisplayName = '2';
    component.checkValidLogic();
    const isAutoComplete = component.isAutoComplete;
    expect(component.logic.dataEntryInfo.fieldDisplayName).toEqual('2');
    expect(component.checkValidLogic).toBeTruthy();

    component.logic.dataEntryInfo.fieldDisplayName = '3';
    const isComboBox = component.isComboBox;
    expect(component.logic.dataEntryInfo.fieldDisplayName).toEqual('3');

    component.logic.dataEntryInfo.fieldDisplayName = '4';
    const isCheckBoxComboBox = component.isCheckBoxComboBox;
    expect(component.logic.dataEntryInfo.fieldDisplayName).toEqual('4');
  });

  // TODO: Fix
  it('should verify checkValidLogic, disabled & isReadOnly', () => {
    const dataMode: DataEntryMode = undefined;
    const dataType: DataType = undefined;
    const dataInfo = new DataEntryInfo(dataMode, 'fieldName', dataType, 'fieldDisplayName', 60, 'left', 'format');
    component.logic.dataChanged = () => {};
    component.logic = new DataEntryLogic('1', 'name', dataInfo, component.logic.dataChanged);
    component.logic.dataEntryInfo.fieldDisplayName = '2';
    // component.logic.item = new ItemVM();
    const isNewItem = component.logic.isNewItem;
    component.logic.required = false;
    component.checkValidLogic();
    const isReadOnly = component.isReadOnly;
    let disabled = component.disabled;
    expect(disabled).toBeFalsy();

    component.logic.disabled = true;
    expect(component.disabled).toBeTruthy();

    component.logic.disabled = false;
    // component.logic.item = new ItemVM();
    // component.logic.item.code = undefined;
    component.logic.required = false;
    disabled = component.disabled;
    expect(component.disabled).toBeFalsy();
  });

  it('DataEntryLogic', () => {
    let rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isControlCharacterFree);
    const textInput = new DataEntryLogic(
      '1',
      5,
      new DataEntryInfo(DataEntryMode.TextInput, 'code', DataType.Number, 'Code','75%','center', '', TextInputLogicMode.Text, rules),
      null
    );

    textInput.dataChanged =() => {
      return dataChanged;
    };
    textInput.autoCompleteProvider = new SearchProvider();


    textInput.textInputLogic= new TextInputLogic();
    textInput.textInputLogic.value = '';

    textInput.update(10);
    textInput.textInputLogic.value= '1';
    textInput.validateTextInputOnKey();
    textInput.validateTextInputOnBlur();
    expect(textInput.textInputLogic.errorCode).toBe('fieldMustBeMoreChars')

    textInput.textInputLogic.value= '   \n';
    textInput.validateTextInputOnKey();
    textInput.validateTextInputOnBlur();
    //let seachProvider = TestBed.inject(SearchProvider);
    spyOn(textInput.autoCompleteProvider,'getEnteredValue').and.callThrough().and.returnValue('hi' as any);
    textInput.textInputLogic.value= '123';
    textInput.onSuggestionEntered('1');

    textInput.textInputLogic.value= '';
    textInput.onSuggestionEntered('1');

    expect(textInput.width).toBe('100%');
    textInput.onEditCompleted('1', true);

    expect(textInput.value).toBe(5);
    textInput.update('5');

    rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isAlphaNumericSpecials);
    let comboBox = new DataEntryLogic(
      '1',
      5,
      new DataEntryInfo(DataEntryMode.ComboBox, 'code', DataType.String, 'Code', '', 'center', '', TextInputLogicMode.Text, rules),
      null
    );
    comboBox.textInputLogic = new TextInputLogic(TextInputLogicMode.Text, '',null, textInput.validateTextInputOnBlur);
    comboBox.errorStateChanged = ()=>{};
    comboBox = new DataEntryLogic(
      '1',
      5,
      new DataEntryInfo(DataEntryMode.ComboBox, 'code', DataType.String, 'Code', '', 'center', '', TextInputLogicMode.Text, rules),
      null
    );

    comboBox.comboBoxSource= [{'id':'1'},{ 'id':'2'}];
    comboBox.dataChanged =() => {
      return dataChanged;
    };
    comboBox.textInputLogic = new TextInputLogic(TextInputLogicMode.Text, '',null, textInput.validateTextInputOnBlur);

    comboBox.autoCompleteProvider = new SearchProvider();
    comboBox.dataEntryInfo.dataType = DataType.Boolean;
    comboBox.onComboChanged({id:'true', name:'name'});
    comboBox.onComboChanged({id:'1', name:'name'});

    comboBox.dataEntryInfo.dataType = DataType.Array;
    comboBox.onComboChanged({id:'1', name:'name'});

    comboBox.dataEntryInfo.fieldName = undefined;
    comboBox.onComboChanged({id:'1', name:'name'});

    comboBox.comboBoxSelectedId = undefined;
    expect(comboBox.comboBoxText).toBe("");

    comboBox.comboBoxSelectedId = '1';
    expect(comboBox.comboBoxText).toBe("");

    comboBox.dataEntryInfo.fieldName = "isTaxable";
    comboBox.isCustomCheckBoxChecked = false;
    comboBox.onCustomCheckbox();
    expect(comboBox.isCustomCheckBoxChecked).toBeTruthy();

    comboBox.isCustomCheckBoxChecked = true;
    comboBox.onCustomCheckbox();
    expect(comboBox.isCustomCheckBoxChecked).toBeFalsy();

    comboBox.setUpBooleanFieldComboBox([{id: true.toString(), name:"Yes"}, {id: false.toString(), name:"No"}]);
    expect(comboBox.comboBoxSource.length).toBe(2);
    comboBox.setUpBooleanFieldComboBox([]);

    comboBox.update(undefined);
    comboBox.update('1');
    comboBox.update(1);

    comboBox.textInputLogic.value = "jhf";
    comboBox.validateTextInputOnBlur();

    comboBox.validateTextInputOnKey();
    comboBox.textInputLogic.value = "?{}}";

    comboBox.validateTextInputOnKey();
    comboBox.validateTextInputOnBlur();

    comboBox.onEditCompleted('1', true);
    comboBox.onEditCompleted('1', false);

    expect(comboBox.comboBoxText).toBe("");

    rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isAlphaNumericSpecials1);
    const checkBoxComboBox = new DataEntryLogic(
      '1',
      5,
      new DataEntryInfo(DataEntryMode.CheckboxComboBox, 'code', DataType.Array, 'Code', '', 'center', '', TextInputLogicMode.Text, rules),
      null
    );

    checkBoxComboBox.dataChanged =() => {
      return dataChanged;
    };
    checkBoxComboBox.textInputLogic= new TextInputLogic();
    // checkBoxComboBox.textInputLogic.value.isAlphaNumericSpecials1=()=>{
    //   return false;
    // }
    checkBoxComboBox.textInputLogic.value = '5';
    checkBoxComboBox.update('01');
    checkBoxComboBox.autoCompleteProvider = new SearchProvider();
    checkBoxComboBox.textInputLogic.value = "dfgiegqi";

    checkBoxComboBox.errorStateChanged = ()=>{}
    checkBoxComboBox.validateTextInputOnBlur();
    checkBoxComboBox.validateTextInputOnKey();

    checkBoxComboBox.textInputLogic.value="?{}}";
    checkBoxComboBox.validateTextInputOnKey();
    checkBoxComboBox.validateTextInputOnBlur();
    checkBoxComboBox.onCheckboxComboChanged({'id': 1});

    checkBoxComboBox.dataEntryInfo.fieldName = undefined;
    checkBoxComboBox.onCheckboxComboChanged({'id': 1});

    checkBoxComboBox.onButtonClicked(true);
    checkBoxComboBox.dataEntryInfo.fieldName = 'code';
    expect(checkBoxComboBox.checkBoxComboBoxTexts).toBe('');

    expect(checkBoxComboBox.hasValue).toBeTruthy();
    expect(checkBoxComboBox.isLocked).toBeFalsy();

    checkBoxComboBox.checkBoxComboBoxHasOkCancel = true;
    checkBoxComboBox.checkBoxComboBoxSelectedIds=['1'];
    const checkBoxComboBoxSelectedIds = checkBoxComboBox.checkBoxComboBoxSelectedIds;
    checkBoxComboBox.onButtonClicked(true);
    checkBoxComboBox.comboBoxSource= [{'id':'1'},{ 'id':'2'}];
    expect(checkBoxComboBox.checkBoxComboBoxTexts).toBe('');

    rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isAlphaNumericSpecials2);
    const autoComplete = new DataEntryLogic(
      '1',
      5,
      new DataEntryInfo(DataEntryMode.AutoComplete, 'code', DataType.String, 'Code', '', 'center', '', TextInputLogicMode.Text, rules),
      null
    );
    autoComplete.dataChanged =() => {
      return dataChanged;
    };
    autoComplete.textInputLogic= new TextInputLogic();
    autoComplete.autoCompleteProvider = new SearchProvider();
    autoComplete.errorStateChanged = ()=>{}
    autoComplete.update('auto');
    autoComplete.textInputLogic.value="new";

    autoComplete.validateTextInputOnKey();
    autoComplete.validateTextInputOnBlur();

    autoComplete.textInputLogic.value="?{}";

    autoComplete.validateTextInputOnKey();
    autoComplete.validateTextInputOnBlur();
    autoComplete.setupByCodeAutoComplete(undefined);

    const unit = UnitWithCode.createBasic("sqft", "sqft", "Area", "Length^2");
    const unit1 = UnitWithCode.createBasic("metre", "metre", "Length", "Length");
    autoComplete.setupByCodeAutoComplete([unit, unit1]);

    const selection = new UnitSearchType(unit,'value');
    const suggestion= new SuggestionSelection();
    suggestion.suggestion = selection;
    autoComplete.onSuggestionSelected(suggestion);
    autoComplete.errorStateChanged = undefined;
    autoComplete.onSuggestionSelected(suggestion);

    autoComplete.onSuggestionEntered('1');

    autoComplete.textInputLogic.value='';
    autoComplete.onSuggestionEntered('1');

    rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isAlphaNumericSpecials3);
    let  none= new DataEntryLogic(
      '1',
      5,
      new DataEntryInfo(DataEntryMode.None, 'code', DataType.String, 'Code', '', 'center', '', TextInputLogicMode.Text, rules),
      null
    );

    none.dataChanged =() => {
      return dataChanged;
    };
    none.textInputLogic= new TextInputLogic();
    none.autoCompleteProvider = new SearchProvider();


    none.update('auto');
    none.textInputLogic.value ="fhgdugof";
    expect(none.validateTextInputOnBlur()).toBeFalsy();
    expect(none.validateTextInputOnKey()).toBeFalsy();

    none.textInputLogic.value ="{}>?}";
    expect(none.validateTextInputOnKey()).toBeFalsy();
    expect(none.validateTextInputOnBlur()).toBeFalsy();

    rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.None);
    none= new DataEntryLogic(
      '1',
      5,
      new DataEntryInfo(DataEntryMode.TextInput, 'unit', DataType.Number, 'Unit', '', 'center', '', TextInputLogicMode.Text, rules),
      null
    );

    none.dataChanged =() => {
      return dataChanged;
    };

    none.textInputLogic= new TextInputLogic();
    none.autoCompleteProvider = new SearchProvider();

    none.update('auto');
    none.textInputLogic.value ="fhg";
    expect(none.validateTextInputOnKey()).toBeTruthy();
    expect(none.textInputLogic.errorCode).toBe("");
  });


  it('should initialize DataEntryLogic datepicker', () => {
    let changedValue;
    let logic = new DataEntryLogic(
      '1',
      new Date(),
      new DataEntryInfo(DataEntryMode.DateTimePicker, 'date', DataType.Date, 'date'),
      null
    );

    expect(logic.dateTimeValue instanceof Date).toBe(true);

    logic = new DataEntryLogic(
      '1',
      new Date().toISOString(),
      new DataEntryInfo(DataEntryMode.DateTimePicker, 'date', DataType.Date, 'date'),
      null
      );
    expect(logic.dateTimeValue instanceof Date).toBe(true);

    logic = new DataEntryLogic(
      '1',
      "",
      new DataEntryInfo(DataEntryMode.DateTimePicker, 'date', DataType.Date, 'date'),
      null
      );

    expect(logic.dateTimeValue).toBeUndefined();

    changedValue = undefined;
    logic.dataChanged = (id: string, fieldName: string, dataType: DataType, value: any) => {
      changedValue = value;
    };
    const spyChanged = spyOn(logic, 'dataChanged').and.callThrough();
    const dateToChangeTo = new Date();
    logic.onDateValueChanged(dateToChangeTo);
    expect(spyChanged).toHaveBeenCalled();
    expect(changedValue).toBe(dateToChangeTo.toISOString());
  });

  it('should be isAutoComplete', () => {
    component.logic = new DataEntryLogic(
      '1',
      new Date(),
      new DataEntryInfo(DataEntryMode.AutoComplete, 'field', DataType.String, 'field'),
      null
    );

    expect(component.isAutoComplete).toBe(true);

    component.logic = new DataEntryLogic(
      '1',
      new Date(),
      new DataEntryInfo(DataEntryMode.UnitAutoComplete, 'field', DataType.String, 'field'),
      null
    );

    expect(component.isAutoComplete).toBe(true);

    component.logic = new DataEntryLogic(
      '1',
      new Date(),
      new DataEntryInfo(DataEntryMode.ComboBox, 'field', DataType.String, 'field'),
      null
    );

    expect(component.isAutoComplete).toBe(false);

  });


  it("should check for button",()=>{
    component.logic = undefined;
    expect(component.isButton).toBeFalsy();

    const dataMode: DataEntryMode = undefined;
    const dataType: DataType = undefined;
    const dataInfo = new DataEntryInfo(dataMode, 'fieldName', dataType, 'fieldDisplayName', 60, 'left', 'format');
    component.logic = new DataEntryLogic('1', 'name', dataInfo, ()=>{});
    
    expect(component.isButton).toBeFalsy();
  })

  // it is not the job of DataEntryLogic to do number validation, TextInputComponent does it
  /*
  it('should throw error on entering string in number fields',()=>{
    const rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.None);
    let  none= new DataEntryLogic(
      '1',
      5,
      new DataEntryInfo(DataEntryMode.None, 'code', DataType.String, 'Code', '', 'center', '', rules),
      null
    );

    none.textInputLogic= new TextInputLogic();
    none.autoCompleteProvider = new SearchProvider();

    none.update('auto');
    none.textInputLogic.value ="fhgdugof";
    //expect(none.validateNumberTextInputOnKey()).toBeTruthy();

    none= new DataEntryLogic(
      '1',
      5,
      new DataEntryInfo(DataEntryMode.TextInput, 'unit', DataType.Number, 'Unit', '', 'center', '', rules),
      null
    );

    none.dataChanged =() => {
      return dataChanged;
    };

    none.textInputLogic= new TextInputLogic();
    none.autoCompleteProvider = new SearchProvider();

    none.update('auto');
    none.textInputLogic.value ="fhgdugof";
    expect(none.validateNumberTextInputOnKey()).toBeFalsy();
    expect(none.textInputLogic.errorCode).toBe("fieldMustBeNumeric");

    none.textInputLogic.value ="1";
    expect(none.validateNumberTextInputOnKey()).toBeTruthy();
  })
  */
  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
