import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";
import { FormsModule } from "@angular/forms";
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { PlusMinusTextInputComponent } from "./plus-minus-textinput.component";
import { EventEmitter } from "@angular/core";
// tslint:disable-next-line: nx-enforce-module-boundaries
import { ErrorMessagesComponent } from "libs/ecui/utils-common/src/lib/components/errormessages/error-messages.component";
import { TextInputErrorComponent } from "../textinput/text-input-error/textinput-error.component";
import { TextInputLogic } from "../textinput/logic/text-input-logic";
import { KeyboardEventKey } from '../common/keyboard';

describe(PlusMinusTextInputComponent.name, () => {
  let component: PlusMinusTextInputComponent;
  let fixture: ComponentFixture<PlusMinusTextInputComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, TranslocoTestingModule,
        TranslocoLocaleModule.init(),],
      declarations: [PlusMinusTextInputComponent, TextInputErrorComponent, ErrorMessagesComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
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
    component.onKeyUpMinus({ key: KeyboardEventKey.Delete } as KeyboardEvent);
    expect(component.minusButtonDisabled).toBeTruthy();

    component.minusButtonDisabled = false;
    component.incrementBy = 1;
    component.onKeyUpMinus({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(component.minusButtonDisabled).toBeFalsy();

    component.minusButtonDisabled = false;
    component.incrementBy = undefined;
    component.onKeyUpMinus({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(component.minusButtonDisabled).toBeFalsy();

    component.plusButtonDisabled = true;
    component.onKeyUpPlus({ key: KeyboardEventKey.Delete } as KeyboardEvent);
    expect(component.plusButtonDisabled).toBeTruthy();

    component.plusButtonDisabled = false;
    component.incrementBy = 1;
    component.incrementalMaxValue = 10;
    component.increment = 8;
    component.textInput.numberMaximumValue = 50;
    component.textInput.numberMinimumValue = 0;
    component.onKeyUpPlus({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(component.plusButtonDisabled).toBeFalsy();

    component.plusButtonDisabled = false;
    component.incrementBy = undefined;
    component.onKeyUpPlus({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(component.plusButtonDisabled).toBeFalsy();

    component.textInput.value = "1";
    component.onKeyUp({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
    expect(component.textInput.hasValue).toBeTruthy();

    component.textInput.value = "1";
    component.index = new EventEmitter();
    const spy = spyOn(component.index, 'emit')
    component.textInput.validatorBlur = () => true;
    component.onKeyUp(({ key: KeyboardEventKey.Space } || { key: KeyboardEventKey.Enter }) as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

    component.textInput.validatorBlur = () => false;
    component.onKeyUp(({ key: KeyboardEventKey.Space } || { key: KeyboardEventKey.Enter }) as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

    component.incrementalMaxValue = 10;
    component.textInput.value = "9";
    component.increment = 8;
    component.textInput.numberMaximumValue = 9;
    // tslint:disable-next-line: deprecation
    component.onClickPlus(event);
    expect(component.textInput.hasValue).toBeTruthy();

    component.textInput.value = "1";
    component.increment = 2;
    component.textInput.numberMinimumValue = 2;
    // tslint:disable-next-line: deprecation
    component.onClickMinus(event);
    expect(component.textInput.hasValue).toBeTruthy();
  });

  it('numericOnlyKeyPress & numericOnlyPaste', () => {
    const event = { key: "a" } as KeyboardEvent;
    component.numericOnlyKeyPress(event);
    const dt1 = new DataTransfer();
    const event1 = new ClipboardEvent('paste', { clipboardData: dt1 });
    event1.clipboardData.setData('text/plain', '');
    component.numericOnlyPaste(event1);
    expect(component.numericOnlyPaste).toBeTruthy();
  });

  it('onButtonKeyPress', () => {
    const event = { key: KeyboardEventKey.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy = spyOn(event, 'preventDefault');
    component.onButtonKeyPress(event);
    expect(spy).not.toHaveBeenCalled();

    const event1 = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy1 = spyOn(event1, 'preventDefault')
    component.onButtonKeyPress(event1);
    expect(spy1).toHaveBeenCalled();

    const event2 = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy2 = spyOn(event2, 'preventDefault')
    component.onButtonKeyPress(event2);
    expect(component.textInput.hasValue).toBeFalsy();
    expect(spy2).toHaveBeenCalled();
  });
});
