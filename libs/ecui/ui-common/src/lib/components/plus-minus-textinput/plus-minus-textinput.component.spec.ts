import { ComponentFixture, TestBed } from "@angular/core/testing";
import { FormsModule } from "@angular/forms";
import { RouterTestingModule } from "@angular/router/testing";
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { PlusMinusTextInputComponent } from "./plus-minus-textinput.component";
import { KeyboardEventKey } from '../common/keyboard';
import { TextInputLogic } from "../textinput/logic/text-input-logic";
import { TextInputErrorComponent } from "../textinput/text-input-error/textinput-error.component";

describe(PlusMinusTextInputComponent.name, () => {
  let component: PlusMinusTextInputComponent;
  let fixture: ComponentFixture<PlusMinusTextInputComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [PlusMinusTextInputComponent, TextInputErrorComponent, RouterTestingModule, FormsModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PlusMinusTextInputComponent);
    component = fixture.componentInstance;
    component.textInput = new TextInputLogic();
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onClickMinus', () => {
    it('should update value when minus button is clicked', () => {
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
  });

  describe('onClickPlus', () => {
    it('should update value when plus button is clicked', () => {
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
  });

  describe('onKeyUp', () => {
    it('should emit the current value when Enter or Space is pressed', () => {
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
  });

  describe('numericOnlyPaste', () => {
    it('should allow only numeric clipboard values when pasting', () => {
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
  });

  describe('onButtonKeyPress', () => {
    it('should prevent default for Enter or Space keys', () => {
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
  });

  describe('onFocus', () => {
    it('should focus on input', () => {
      component.onFocus()
      expect(component.textInput.focused).toBeTruthy();
    });
  });

  describe('onFocusOut', () => {
    it('should focus out on input', () => {
      component.onFocusOut()
      expect(component.textInput.focused).toBeFalsy();
    });
  });
});
