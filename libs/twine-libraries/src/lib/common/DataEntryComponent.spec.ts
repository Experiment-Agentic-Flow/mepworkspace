import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"
import { DataType } from '@grapecity/wijmo';

import { DataEntryComponent } from "./DataEntryComponent";
import { BsCheckBoxComboBoxComponent } from "./BsCheckBoxComboBoxComponent";
import { TextInputComponent } from "./textinput/TextInputComponent";
import { AutoCompleteComponent } from "./AutoCompleteComponent";
import { InputLabelComponent } from "./inputlabel/InputLabelComponent";
import { BsComboBoxComponent } from "./BsComboBoxComponent";
import { CustomCheckBoxComponent } from "./checkbox/CustomCheckBoxComponent";
import { TextInputErrorComponent } from "./textinput/TextInputErrorComponent";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { ErrorMessagesComponent } from "./errormessages/ErrorMessagesComponent";
import { DataEntryLogic, DataEntryInfo, DataEntryMode } from "./DataEntryLogic";
import { Item as ItemVM } from "libs/twine-libraries/src/lib/models/viewmodel/item";
import { TextInputLogic } from "./textinput/TextInputLogic";
import { TextInputRules, TextInputRulesCharacterTest } from "../utils/textinputrules/textinputrules";
import { SearchProvider, SuggestionSelection } from "./autoComplete/SearchProviders";
import { UnitDto } from "libs/twine-persist/src/lib/units/models/dto/unit-dto";
import { Component } from "@angular/core";
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe(DataEntryComponent.name, () => {
  let component: DataEntryComponent;
  let fixture: ComponentFixture<DataEntryComponent>;
  function dataChanged(id:string,fieldName:string, dataType:DataType,value:any) : void 
  {
    
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, TranslocoTestingModule,
        TranslocoLocaleModule.init(),],
      declarations: [DataEntryComponent, BsCheckBoxComboBoxComponent, TextInputComponent, AutoCompleteComponent, InputLabelComponent, BsComboBoxComponent, CustomCheckBoxComponent,
        TextInputErrorComponent, ErrorMessagesComponent],
      providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DataEntryComponent);
    component = fixture.componentInstance;
    let dataType: DataType;
    let dataInfo = new DataEntryInfo(2, "fieldName", dataType, "fieldDisplayName", 60, "left", "format");
    component.logic = new DataEntryLogic("1", "name", dataInfo, dataChanged );
    component.logic.autoCompleteProvider = new SearchProvider();
    component.logic.autoCompleteProvider.suggestions = new Array<any>();
    component.logic.textInputLogic = new TextInputLogic();
    component.logic.dataEntryInfo.textInputRules = new TextInputRules(2, 5);
    fixture.detectChanges();
  })

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shoudl be textInput', () => {
    fixture.detectChanges();
    let dataMode: DataEntryMode;
    let dataType: DataType;
    let dataInfo = new DataEntryInfo(dataMode, "fieldName", dataType, "fieldDisplayName", 60, "left", "format")
    component.logic = new DataEntryLogic("1", "name", dataInfo, component.logic.dataChanged);
    component.checkValidLogic();
    expect(component.checkValidLogic).toBeTruthy();
    component.isSpacer;
    expect(component.isSpacer).toBeFalsy();
    component.logic.dataEntryInfo.fieldDisplayName = "1"
    component.label;
    component.isTextInput;
    expect(component.logic.dataEntryInfo.fieldDisplayName).toEqual("1");
    expect(component.checkValidLogic).toBeTruthy();
  });

  it('should work with checkValidLogic if dataEntryInfo is undefined', () => {
    fixture.detectChanges();
    let dataMode: DataEntryMode;
    let dataType: DataType;
    let dataInfo = new DataEntryInfo(dataMode, "fieldName", dataType, "fieldDisplayName", 60, "left", "format")
    component.logic = new DataEntryLogic("1", "name", dataInfo, component.logic.dataChanged);
    component.logic.dataEntryInfo = undefined;
    component.checkValidLogic();
    expect(component.logic.dataEntryInfo).toBeUndefined();
  })

  it('should work when logic is undefined', () => {
    component.logic = undefined;
    component.label;
    component.isTextInput;
    expect(component.isTextInput).toBeFalsy();
    component.isAutoComplete;
    expect(component.isAutoComplete).toBeFalsy();
    component.isComboBox;
    expect(component.isAutoComplete).toBeFalsy();
    component.isCheckBoxComboBox;
    expect(component.isCheckBoxComboBox).toBeFalsy();
    component.isSpacer;
    expect(component.isSpacer).toBeFalsy();
    component.checkValidLogic;
    expect(component.logic).toBeUndefined();
  })

  it('verify isCheckBoxComboBox, isComboBox & checkValidLogic', () => {
    let dataMode: DataEntryMode;
    let dataType: DataType;
    let dataInfo = new DataEntryInfo(dataMode, "fieldName", dataType, "fieldDisplayName", 60, "left", "format");
    component.logic.dataChanged = () => {}
    component.logic = new DataEntryLogic("1", "name", dataInfo, component.logic.dataChanged);
    component.logic.dataEntryInfo.fieldDisplayName = "2"
    component.checkValidLogic();
    component.isAutoComplete;
    expect(component.logic.dataEntryInfo.fieldDisplayName).toEqual("2");
    expect(component.checkValidLogic).toBeTruthy();

    component.logic.dataEntryInfo.fieldDisplayName = "3"
    component.isComboBox;
    expect(component.logic.dataEntryInfo.fieldDisplayName).toEqual("3");

    component.logic.dataEntryInfo.fieldDisplayName = "4"
    component.isCheckBoxComboBox;
    expect(component.logic.dataEntryInfo.fieldDisplayName).toEqual("4");
  })

  it('should verify checkValidLogic, disabled & isReadOnly', () => {
    let dataMode: DataEntryMode;
    let dataType: DataType;
    let dataInfo = new DataEntryInfo(dataMode, "fieldName", dataType, "fieldDisplayName", 60, "left", "format")
    component.logic.dataChanged = () => {};
    component.logic = new DataEntryLogic("1", "name", dataInfo, component.logic.dataChanged);
    component.logic.dataEntryInfo.fieldDisplayName = "2";
    component.logic.item = new ItemVM();
    component.logic.isNewItem;
    component.logic.required = false;
    component.checkValidLogic();
    component.isReadOnly;
    component.disabled;
    expect(component.disabled).toBe(true);

    component.logic.disabled = true;
    expect(component.disabled).toBeTruthy();

    component.logic.disabled = false;
    component.logic.item = new ItemVM();
    component.logic.item.code = undefined;
    component.logic.required = false;
    component.disabled;
    expect(component.disabled).toBeTruthy();
  })

});
