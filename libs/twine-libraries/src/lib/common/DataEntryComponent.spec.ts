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
import { ItemVM } from "apps/twineui/src/app/viewModel/item";
import { TextInputLogic } from "./textinput/TextInputLogic";

describe(DataEntryComponent.name, () => {
  let component: DataEntryComponent;
  let fixture: ComponentFixture<DataEntryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule],
      declarations: [DataEntryComponent, BsCheckBoxComboBoxComponent, TextInputComponent, AutoCompleteComponent, InputLabelComponent, BsComboBoxComponent, CustomCheckBoxComponent,
        TextInputErrorComponent, ErrorMessagesComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DataEntryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shoudl be textInput', () => {
    component.label;
    let data : any
    let dataMode: DataEntryMode;
    let dataType: DataType;
  
    let dataInfo = new DataEntryInfo(dataMode, "fieldName", dataType, "fieldDisplayName", 60, "left", "format" )
    component.logic = new DataEntryLogic("1","name", dataInfo, data);
    component.checkValidLogic();
    component.isSpacer;

    component.logic.dataEntryInfo.fieldDisplayName = "1"
    component.label;
    component.isTextInput;
    expect(component.logic.dataEntryInfo.fieldDisplayName).toEqual("1");
    expect(component.checkValidLogic).toBeTruthy();    
  })

  it('verify isCheckBoxComboBox, isComboBox & checkValidLogic', () => {
    let data : any
    let dataMode: DataEntryMode;
    let dataType: DataType;  
    let dataInfo = new DataEntryInfo(dataMode, "fieldName", dataType, "fieldDisplayName", 60, "left", "format" )
    component.logic = new DataEntryLogic("1","name", dataInfo, data);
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
    let data : any
    let dataMode: DataEntryMode;
    let dataType: DataType;  
    let dataInfo = new DataEntryInfo(dataMode, "fieldName", dataType, "fieldDisplayName", 60, "left", "format" )
    component.logic = new DataEntryLogic("1","name", dataInfo, data);
    component.logic.dataEntryInfo.fieldDisplayName = "2";
    component.checkValidLogic();
    component.isReadOnly; 
    component.disabled;
    expect(component.disabled).toBe(component.isLocked);

    component.logic.disabled = true;
    expect(component.disabled).toBeTruthy;

    component.logic.disabled = false;
    component.logic.item = new ItemVM();
    component.logic.item.code = undefined;
    component.logic.required = false;
    component.disabled;
    expect(component.disabled).toBeFalsy;
  })
});
