import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"
import { FormsModule } from "@angular/forms";
import { Key } from '@grapecity/wijmo';

import { PlusMinusTextInputComponent } from "./PlusMinusTextInputComponent";
import { TextInputErrorComponent } from "./textinput/TextInputErrorComponent";
import { ErrorMessagesComponent } from "./errormessages/ErrorMessagesComponent";
import { TextInputLogic } from "./textinput/TextInputLogic";
import { EventEmitter } from "@angular/core";

describe(PlusMinusTextInputComponent.name, () => {
  let component: PlusMinusTextInputComponent;
  let fixture: ComponentFixture<PlusMinusTextInputComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule],
      declarations: [PlusMinusTextInputComponent, TextInputErrorComponent, ErrorMessagesComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PlusMinusTextInputComponent);
    component = fixture.componentInstance;
    component.textInput = new TextInputLogic();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onKeyUpMinus', () => {
    component.minusButtonDisabled = true;
    component.onKeyUpMinus({ keyCode: Key.Delete } as KeyboardEvent);
    expect(component.minusButtonDisabled).toBeTruthy();

    component.minusButtonDisabled = false;
    component.onKeyUpMinus({ keyCode: Key.Enter } as KeyboardEvent);
    expect(component.minusButtonDisabled).toBeFalsy();

    component.plusButtonDisabled = true;
    component.onKeyUpPlus({ keyCode: Key.Delete } as KeyboardEvent);
    expect(component.plusButtonDisabled).toBeTruthy();

    component.plusButtonDisabled = false;
    component.onKeyUpPlus({ keyCode: Key.Enter } as KeyboardEvent);
    expect(component.plusButtonDisabled).toBeFalsy();

    component.textInput.value = "1";
    component.onKeyUp({ keyCode: Key.Up } as KeyboardEvent);
    fixture.detectChanges();
    expect(component.textInput.hasValue).toBeTruthy();

    component.textInput.value = "1";
    component.index = new EventEmitter();
    const spy = spyOn(component.index, 'emit')
    component.onKeyUp(({ keyCode: Key.Space } || { keyCode: Key.Enter }) as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

    component.textInput.value = "5";
    component.increment = 8;
    component.hasMaximum = true;
    component.maximumValue = 9;
    component.onClickPlus(event);
    expect(component.textInput.hasValue).toBeTruthy();

    component.textInput.value = "1";
    component.increment = 2;
    component.hasMinimum = true;
    component.minimumValue = 2;
    component.onClickMinus(event);
    expect(component.textInput.hasValue).toBeTruthy();
  });

  it('numericOnlyKeyPress & numericOnlyPaste', () => {
    let event = { key: "a" } as KeyboardEvent;
    component.numericOnlyKeyPress(event);

    const dt1 = new DataTransfer();
    const event1 = new ClipboardEvent('paste', { clipboardData: dt1 });
    event1.clipboardData.setData('text/plain', '');
    component.numericOnlyPaste(event1)
  });

  it('onButtonKeyPress', () => {
    const event = { keyCode: Key.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onButtonKeyPress(event);

    const event1 = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onButtonKeyPress(event1);

    const event2 = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onButtonKeyPress(event2);
    expect(component.textInput.hasValue).toBeFalsy();
  });

  it('ngAfterViewInit', () => {
    component.ngAfterViewInit();
    component.textInput.validateBlur = () => { return true }
    component.textInput.value = undefined;
    component.hasMaximum = true;
    component.hasMinimum = true;
    component.ngAfterViewInit();
    fixture.detectChanges();

    component.textInput.errorCode = ""
    component.minimumValue = 5;
    component.textInput.integerValue;
    component.maximumValue = 15;
    component.textInput.validateBlur = () => { return true }
    component.ngAfterViewInit();
    expect(component.textInput.hasError).toBeFalsy();
  })

});
