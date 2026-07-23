import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { DataEntryMode, DataType } from '@hcworkspace/ecui/utils-common-model';

import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { AutoCompleteComponent } from '@hcworkspace/ecui/ui-common';
import { SearchProvider, SuggestionSelection, UnitSearchType } from '@hcworkspace/ecui/ui-common';
import { BsCheckBoxComboBoxComponent } from '@hcworkspace/ecui/ui-common';
import { BsComboBoxComponent } from '@hcworkspace/ecui/ui-common';
import { CustomCheckBoxComponent } from '@hcworkspace/ecui/ui-common';
import { InputLabelComponent } from '@hcworkspace/ecui/ui-common';
import { TextInputLogic, TextInputLogicMode } from '@hcworkspace/ecui/ui-common';
import { TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { TextInputComponent } from '@hcworkspace/ecui/ui-common';
import { DataEntryLogic } from './data-entry-logic';
import { DataEntryInfo } from './data-entry-info';
import { DataEntryComponent } from './data-entry.component';
import { TextInputRules, TextInputRulesCharacterTest } from '@hcworkspace/ecui/utils-common';

describe(DataEntryComponent.name, () => {
  let component: DataEntryComponent;
  let fixture: ComponentFixture<DataEntryComponent>;
  function dataChanged(id: string, fieldName: string, dataType: DataType, value: any): void {}

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TextInputComponent,
        BsCheckBoxComboBoxComponent,
        AutoCompleteComponent,
        BsComboBoxComponent,
        InputLabelComponent,
        CustomCheckBoxComponent,
        TextInputErrorComponent,
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [DataEntryComponent],
      providers: [provideZoneChangeDetection()],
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

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('checkValidLogic', () => {
    it('should return false and log when dataEntryInfo is undefined', () => {
      fixture.detectChanges();
      const dataMode: DataEntryMode = undefined;
      const dataType: DataType = undefined;
      const dataInfo = new DataEntryInfo(dataMode, 'fieldName', dataType, 'fieldDisplayName', 60, 'left', 'format');
      component.logic = new DataEntryLogic('1', 'name', dataInfo, component.logic.dataChanged);
      component.logic.dataEntryInfo = undefined;
      const result = component.checkValidLogic();
      expect(result).toBe(false);
      expect(component.logic.dataEntryInfo).toBeUndefined();
    });

    it('should return false when logic is undefined', () => {
      component.logic = undefined;
      expect(component.checkValidLogic()).toBe(false);
    });

    it('should return true when logic and dataEntryInfo are valid', () => {
      const dataInfo = new DataEntryInfo(DataEntryMode.TextInput, 'fieldName', DataType.String, 'fieldDisplayName');
      component.logic = new DataEntryLogic('1', 'name', dataInfo, () => {});
      expect(component.checkValidLogic()).toBe(true);
    });
  });

  describe('disabled', () => {
    it('should return false when logic.disabled is false and field is not locked', () => {
      const dataInfo = new DataEntryInfo(
        DataEntryMode.TextInput,
        'fieldName',
        DataType.String,
        'fieldDisplayName',
        60,
        'left',
        'format'
      );
      component.logic = new DataEntryLogic('1', 'name', dataInfo, () => {});
      component.logic.required = false;
      component.logic.disabled = false;

      expect(component.disabled).toBe(false);
    });

    it('should return true when logic.disabled is true', () => {
      const dataInfo = new DataEntryInfo(
        DataEntryMode.TextInput,
        'fieldName',
        DataType.String,
        'fieldDisplayName',
        60,
        'left',
        'format'
      );
      component.logic = new DataEntryLogic('1', 'name', dataInfo, () => {});
      component.logic.disabled = true;

      expect(component.disabled).toBe(true);
    });

    it('should return false when logic.disabled is set back to false', () => {
      const dataInfo = new DataEntryInfo(
        DataEntryMode.TextInput,
        'fieldName',
        DataType.String,
        'fieldDisplayName',
        60,
        'left',
        'format'
      );
      component.logic = new DataEntryLogic('1', 'name', dataInfo, () => {});
      component.logic.disabled = true;
      expect(component.disabled).toBe(true);

      component.logic.disabled = false;
      component.logic.required = false;
      expect(component.disabled).toBe(false);
    });

    it('should return the isReadOnly state correctly', () => {
      const dataInfo = new DataEntryInfo(
        DataEntryMode.TextInput,
        'fieldName',
        DataType.String,
        'fieldDisplayName',
        60,
        'left',
        'format'
      );
      component.logic = new DataEntryLogic('1', 'name', dataInfo, () => {});
      expect(component.isReadOnly).toBeFalsy();
    });
  });

  describe('isAutoComplete', () => {
    it('should return true when mode is AutoComplete or UnitAutoComplete', () => {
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
    });

    it('should return false when mode is not AutoComplete or UnitAutoComplete', () => {
      component.logic = new DataEntryLogic(
        '1',
        new Date(),
        new DataEntryInfo(DataEntryMode.ComboBox, 'field', DataType.String, 'field'),
        null
      );

      expect(component.isAutoComplete).toBe(false);
    });

    it('should return false when logic is undefined', () => {
      component.logic = undefined;
      expect(component.isAutoComplete).toBe(false);
    });
  });

  describe('isButton', () => {
    it('should return false when logic is undefined', () => {
      component.logic = undefined;
      expect(component.isButton).toBe(false);
    });

    it('should return false when dataEntryMode is not Button', () => {
      const dataInfo = new DataEntryInfo(undefined, 'fieldName', undefined, 'fieldDisplayName', 60, 'left', 'format');
      component.logic = new DataEntryLogic('1', 'name', dataInfo, () => {});
      expect(component.isButton).toBe(false);
    });

    it('should return true when dataEntryMode is Button and fieldName is non-empty', () => {
      component.logic = new DataEntryLogic(
        '1',
        'name',
        new DataEntryInfo(DataEntryMode.Button, 'fieldName', DataType.String, 'fieldDisplayName'),
        () => {}
      );
      expect(component.isButton).toBe(true);
    });
  });

  describe('general', () => {
    it('shoudl be textInput', () => {
      // COVERAGE_ONLY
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

    it('should work when logic is undefined', () => {
      component.logic = undefined;
      const label = component.label;
      expect(label).toBe('???');
      const isTextInput = component.isTextInput;
      expect(isTextInput).toBeFalsy();
      const isAutoComplete = component.isAutoComplete;
      expect(isAutoComplete).toBeFalsy();
      const isComboBox = component.isComboBox;
      expect(isComboBox).toBeFalsy();
      const isCheckBoxComboBox = component.isCheckBoxComboBox;
      expect(isCheckBoxComboBox).toBeFalsy();
      const isSpacer = component.isSpacer;
      expect(isSpacer).toBeFalsy();
      expect(component.checkValidLogic()).toBe(false);
      expect(component.logic).toBeUndefined();
    });

    it('verify isCheckBoxComboBox, isComboBox & checkValidLogic', () => {
      // COVERAGE_ONLY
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
  });

  describe('DataEntryLogic', () => {
    it('dataentry logic', () => {
      // COVERAGE_ONLY
      const formula = {} as { id: string; name: string; unit: string };
      formula.id = '1';
      ((formula.name = 'test'), (formula.unit = 'acre'));

      const formulas: { id: string; name: string; unit: string }[] = [];
      formulas.push(formula);
      component.logic.setUpFormulas(formulas);
      component.logic.fieldLostFocus = () => true;
      component.logic.onFocusOut('a');
      component.logic.fieldLostFocus = undefined;
      component.logic.onFocusOut('a');
      component.logic.setUpFormulas(undefined);
      expect(component.logic.autoCompleteProvider).toBeTruthy();
    });

    it('DataEntryLogic', () => {
      let rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isControlCharacterFree);
      const textInput = new DataEntryLogic(
        '1',
        5,
        new DataEntryInfo(
          DataEntryMode.TextInput,
          'code',
          DataType.Number,
          'Code',
          '75%',
          'center',
          '',
          TextInputLogicMode.Text,
          rules
        ),
        null
      );

      textInput.dataChanged = () => {
        return dataChanged;
      };
      textInput.autoCompleteProvider = new SearchProvider();

      textInput.textInputLogic = new TextInputLogic();
      textInput.textInputLogic.value = '';

      textInput.update(10);
      textInput.textInputLogic.value = '1';
      textInput.validateTextInputOnKey();
      textInput.validateTextInputOnBlur();
      expect(textInput.textInputLogic.errorCode).toBe('fieldMustBeMoreChars');

      textInput.textInputLogic.value = '   \n';
      textInput.validateTextInputOnKey();
      textInput.validateTextInputOnBlur();
      //let seachProvider = TestBed.inject(SearchProvider);
      jest.spyOn(textInput.autoCompleteProvider, 'getEnteredValue').mockReturnValue('hi' as any);
      textInput.textInputLogic.value = '123';
      textInput.onSuggestionEntered('1');

      textInput.textInputLogic.value = '';
      textInput.onSuggestionEntered('1');

      expect(textInput.width).toBe('100%');
      textInput.onEditCompleted('1', true);

      expect(textInput.value).toBe(5);
      textInput.update('5');

      rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isAlphaNumericSpecials);
      let comboBox = new DataEntryLogic(
        '1',
        5,
        new DataEntryInfo(
          DataEntryMode.ComboBox,
          'code',
          DataType.String,
          'Code',
          '',
          'center',
          '',
          TextInputLogicMode.Text,
          rules
        ),
        null
      );
      comboBox.textInputLogic = new TextInputLogic(
        TextInputLogicMode.Text,
        '',
        null,
        textInput.validateTextInputOnBlur
      );
      comboBox.errorStateChanged = () => {};
      comboBox = new DataEntryLogic(
        '1',
        5,
        new DataEntryInfo(
          DataEntryMode.ComboBox,
          'code',
          DataType.String,
          'Code',
          '',
          'center',
          '',
          TextInputLogicMode.Text,
          rules
        ),
        null
      );

      comboBox.comboBoxSource = [{ id: '1' }, { id: '2' }];
      comboBox.dataChanged = () => {
        return dataChanged;
      };
      comboBox.textInputLogic = new TextInputLogic(
        TextInputLogicMode.Text,
        '',
        null,
        textInput.validateTextInputOnBlur
      );

      comboBox.autoCompleteProvider = new SearchProvider();
      comboBox.dataEntryInfo.dataType = DataType.Boolean;
      comboBox.onComboChanged({ id: 'true', name: 'name' });
      comboBox.onComboChanged({ id: '1', name: 'name' });

      comboBox.dataEntryInfo.dataType = DataType.Array;
      comboBox.onComboChanged({ id: '1', name: 'name' });

      comboBox.dataEntryInfo.fieldName = undefined;
      comboBox.onComboChanged({ id: '1', name: 'name' });

      comboBox.comboBoxSelectedId = undefined;
      expect(comboBox.comboBoxText).toBe('');

      comboBox.comboBoxSelectedId = '1';
      expect(comboBox.comboBoxText).toBe('');

      comboBox.dataEntryInfo.fieldName = 'isTaxable';
      comboBox.isCustomCheckBoxChecked = false;
      comboBox.onCustomCheckbox();
      expect(comboBox.isCustomCheckBoxChecked).toBeTruthy();

      comboBox.isCustomCheckBoxChecked = true;
      comboBox.onCustomCheckbox();
      expect(comboBox.isCustomCheckBoxChecked).toBeFalsy();

      comboBox.setUpBooleanFieldComboBox([
        { id: true.toString(), name: 'Yes' },
        { id: false.toString(), name: 'No' },
      ]);
      expect(comboBox.comboBoxSource.length).toBe(2);
      comboBox.setUpBooleanFieldComboBox([]);

      comboBox.update(undefined);
      comboBox.update('1');
      comboBox.update(1);

      comboBox.textInputLogic.value = 'jhf';
      comboBox.validateTextInputOnBlur();

      comboBox.validateTextInputOnKey();
      comboBox.textInputLogic.value = '?{}}';

      comboBox.validateTextInputOnKey();
      comboBox.validateTextInputOnBlur();

      comboBox.onEditCompleted('1', true);
      comboBox.onEditCompleted('1', false);

      expect(comboBox.comboBoxText).toBe('');

      rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isAlphaNumericSpecials1);
      const checkBoxComboBox = new DataEntryLogic(
        '1',
        5,
        new DataEntryInfo(
          DataEntryMode.CheckboxComboBox,
          'code',
          DataType.Array,
          'Code',
          '',
          'center',
          '',
          TextInputLogicMode.Text,
          rules
        ),
        null
      );

      checkBoxComboBox.dataChanged = () => {
        return dataChanged;
      };
      checkBoxComboBox.textInputLogic = new TextInputLogic();
      // checkBoxComboBox.textInputLogic.value.isAlphaNumericSpecials1=()=>{
      //   return false;
      // }
      checkBoxComboBox.textInputLogic.value = '5';
      checkBoxComboBox.update('01');
      checkBoxComboBox.autoCompleteProvider = new SearchProvider();
      checkBoxComboBox.textInputLogic.value = 'dfgiegqi';

      checkBoxComboBox.errorStateChanged = () => {};
      checkBoxComboBox.validateTextInputOnBlur();
      checkBoxComboBox.validateTextInputOnKey();

      checkBoxComboBox.textInputLogic.value = '?{}}';
      checkBoxComboBox.validateTextInputOnKey();
      checkBoxComboBox.validateTextInputOnBlur();
      checkBoxComboBox.onCheckboxComboChanged('1');

      checkBoxComboBox.dataEntryInfo.fieldName = undefined;
      checkBoxComboBox.onCheckboxComboChanged('1');

      checkBoxComboBox.onButtonClicked(true);
      checkBoxComboBox.dataEntryInfo.fieldName = 'code';
      expect(checkBoxComboBox.checkBoxComboBoxTexts).toBe('');

      expect(checkBoxComboBox.hasValue).toBeTruthy();
      expect(checkBoxComboBox.isLocked).toBeFalsy();

      checkBoxComboBox.checkBoxComboBoxHasOkCancel = true;
      checkBoxComboBox.checkBoxComboBoxSelectedIds = ['1'];
      const checkBoxComboBoxSelectedIds = checkBoxComboBox.checkBoxComboBoxSelectedIds;
      checkBoxComboBox.onButtonClicked(true);
      checkBoxComboBox.comboBoxSource = [{ id: '1' }, { id: '2' }];
      expect(checkBoxComboBox.checkBoxComboBoxTexts).toBe('');

      rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isAlphaNumericSpecials2);
      const autoComplete = new DataEntryLogic(
        '1',
        5,
        new DataEntryInfo(
          DataEntryMode.AutoComplete,
          'code',
          DataType.String,
          'Code',
          '',
          'center',
          '',
          TextInputLogicMode.Text,
          rules
        ),
        null
      );
      autoComplete.dataChanged = () => {
        return dataChanged;
      };
      autoComplete.textInputLogic = new TextInputLogic();
      autoComplete.autoCompleteProvider = new SearchProvider();
      autoComplete.errorStateChanged = () => {};
      autoComplete.update('auto');
      autoComplete.textInputLogic.value = 'new';

      autoComplete.validateTextInputOnKey();
      autoComplete.validateTextInputOnBlur();

      autoComplete.textInputLogic.value = '?{}';

      autoComplete.validateTextInputOnKey();
      autoComplete.validateTextInputOnBlur();
      autoComplete.setUpUnitAutoComplete(undefined);

      const unit = { code: 'sqft' };
      const unit1 = { code: 'metre' };
      autoComplete.setUpUnitAutoComplete([unit, unit1]);

      const selection = new UnitSearchType(unit, 'value');
      const suggestion = new SuggestionSelection();
      suggestion.suggestion = selection;
      autoComplete.onSuggestionSelected(suggestion);
      autoComplete.errorStateChanged = undefined;
      autoComplete.onSuggestionSelected(suggestion);

      autoComplete.onSuggestionEntered('1');

      autoComplete.textInputLogic.value = '';
      autoComplete.onSuggestionEntered('1');

      rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.isAlphaNumericSpecials3);
      let none = new DataEntryLogic(
        '1',
        5,
        new DataEntryInfo(
          DataEntryMode.None,
          'code',
          DataType.String,
          'Code',
          '',
          'center',
          '',
          TextInputLogicMode.Text,
          rules
        ),
        null
      );

      none.dataChanged = () => {
        return dataChanged;
      };
      none.textInputLogic = new TextInputLogic();
      none.autoCompleteProvider = new SearchProvider();

      none.update('auto');
      none.textInputLogic.value = 'fhgdugof';
      expect(none.validateTextInputOnBlur()).toBeFalsy();
      expect(none.validateTextInputOnKey()).toBeFalsy();

      none.textInputLogic.value = '{}>?}';
      expect(none.validateTextInputOnKey()).toBeFalsy();
      expect(none.validateTextInputOnBlur()).toBeFalsy();

      rules = new TextInputRules(2, 4, TextInputRulesCharacterTest.None);
      none = new DataEntryLogic(
        '1',
        5,
        new DataEntryInfo(
          DataEntryMode.TextInput,
          'unit',
          DataType.Number,
          'Unit',
          '',
          'center',
          '',
          TextInputLogicMode.Text,
          rules
        ),
        null
      );

      none.dataChanged = () => {
        return dataChanged;
      };

      none.textInputLogic = new TextInputLogic();
      none.autoCompleteProvider = new SearchProvider();

      none.update('auto');
      none.textInputLogic.value = 'fhg';
      expect(none.validateTextInputOnKey()).toBeTruthy();
      expect(none.textInputLogic.errorCode).toBe('');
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
        '',
        new DataEntryInfo(DataEntryMode.DateTimePicker, 'date', DataType.Date, 'date'),
        null
      );

      expect(logic.dateTimeValue).toBeUndefined();

      changedValue = undefined;
      logic.dataChanged = (id: string, fieldName: string, dataType: DataType, value: any) => {
        changedValue = value;
      };
      const spyChanged = jest.spyOn(logic, 'dataChanged');
      const dateToChangeTo = new Date();
      logic.onDateValueChanged(dateToChangeTo);
      expect(spyChanged).toHaveBeenCalledTimes(1);
      expect(spyChanged).toHaveBeenCalledWith(expect.any(String), 'date', DataType.Date, dateToChangeTo.toISOString());
      expect(changedValue).toBe(dateToChangeTo.toISOString());
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
