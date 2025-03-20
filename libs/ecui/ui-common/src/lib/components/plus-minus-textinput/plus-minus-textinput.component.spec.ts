import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormsModule } from "@angular/forms";
import { RouterTestingModule } from "@angular/router/testing";
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { EventEmitter } from "@angular/core";
import { PlusMinusTextInputComponent } from "./plus-minus-textinput.component";
import { ErrorMessagesComponent } from '@hcworkspace/ecui/utils-common';
import { KeyboardEventKey } from '../common/keyboard';
import { TextInputLogic } from "../textinput/logic/text-input-logic";
import { TextInputErrorComponent } from "../textinput/text-input-error/textinput-error.component";

describe(PlusMinusTextInputComponent.name, () => {
  let component: PlusMinusTextInputComponent;
  let fixture: ComponentFixture<PlusMinusTextInputComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
      ],
      declarations: [PlusMinusTextInputComponent, TextInputErrorComponent, ErrorMessagesComponent],
      providers: [
      ]
    }).compileComponents();
  });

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
    const spy = jest.spyOn(component.index, 'emit')
    component.textInput.validatorBlur = () => true;
    component.onKeyUp(({ key: KeyboardEventKey.Space }) as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

    component.onKeyUp(({ key: KeyboardEventKey.Enter }) as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

    component.textInput.validatorBlur = () => false;
    component.onKeyUp(({ key: KeyboardEventKey.Space }) as KeyboardEvent);    
    expect(spy).toHaveBeenCalled();

    component.onKeyUp(({ key: KeyboardEventKey.Enter }) as KeyboardEvent);    
    expect(spy).toHaveBeenCalled();
  });

  it('on click minus', ()=> {
    let event: KeyboardEvent;
    component.textInput.setValueDirect(1);
    component.incrementBy = 1;
    component.increment = 2;
    component.incrementalMaxValue = 24;
    component.textInput.numberMinimumValue = 2;
    component.onClickMinus(event);
    fixture.detectChanges();
    expect(component.textInput.hasValue).toBeTruthy();    

    component.textInput.setValueDirect(24);
    component.incrementBy = 12;
    component.textInput.numberMinimumValue = 12;
    component.incrementalMaxValue = 24;
    component.onClickMinus(event);
    fixture.detectChanges();
    expect(component.textInput.hasValue).toBeTruthy();

    component.textInput.setValueDirect(NaN);
    component.onClickMinus(event);
    fixture.detectChanges();
    expect(component.textInput.hasValue).toBeTruthy();
  });

  it('on click plus', ()=> {
    let event: KeyboardEvent;
    component.incrementBy = 12;
    component.textInput.setValueDirect(24);
    component.textInput.numberMinimumValue = 12;
    component.textInput.numberMaximumValue = 24;
    component.incrementalMaxValue = 24;

    component.onClickPlus(event);
    fixture.detectChanges();
    expect(component.textInput.hasValue).toBeTruthy();    

    component.textInput.setValueDirect(3);
    component.incrementBy = 1;
    component.textInput.numberMinimumValue = 1;
    component.textInput.numberMaximumValue = 2;
    component.incrementalMaxValue = 2;

    component.onClickPlus(event);
    fixture.detectChanges();
    expect(component.textInput.hasValue).toBeTruthy();    

    component.textInput.setValueDirect(NaN);
    component.onClickPlus(event);
    fixture.detectChanges();
    expect(component.textInput.hasValue).toBeTruthy();

    component.textInput.setValueDirect(24);
    component.textInput.numberMinimumValue = 24;
    component.textInput.numberMaximumValue = 24;
    component.incrementalMaxValue = 24;

    component.onClickPlus(event);
    fixture.detectChanges();
    expect(component.textInput.hasValue).toBeTruthy();  
  });

  it('numericOnlyKeyPress & numericOnlyPaste', () => {
    const event = { key: "a" } as KeyboardEvent;
    component.numericOnlyKeyPress(event);

    // Mock ClipboardEvent type
    const mockClipboardEvent = {
      clipboardData: {
        getData: jest.fn().mockReturnValue('123')
      },
    };
    
    component.numericOnlyPaste(mockClipboardEvent as unknown as ClipboardEvent);
    expect(component.numericOnlyPaste).toBeTruthy();
    expect(mockClipboardEvent.clipboardData.getData).toHaveBeenCalledWith('text/plain');
  });

  it('onButtonKeyPress', () => {
    const event = { key: KeyboardEventKey.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy = jest.spyOn(event, 'preventDefault');
    component.onButtonKeyPress(event);
    expect(spy).not.toHaveBeenCalled();

    const event1 = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy1 = jest.spyOn(event1, 'preventDefault')
    component.onButtonKeyPress(event1);
    expect(spy1).toHaveBeenCalled();

    const event2 = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    const spy2 = jest.spyOn(event2, 'preventDefault')
    component.onButtonKeyPress(event2);
    expect(component.textInput.hasValue).toBeFalsy();
    expect(spy2).toHaveBeenCalled();
  });

  it('should focus on input', () => {
    component.onFocus()
    expect(component.textInput.focused).toBeTruthy();
  });

  it('should focus out on input', () => {
    component.onFocusOut()
    expect(component.textInput.focused).toBeFalsy();
  });
});
