import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

import { provideZoneChangeDetection } from '@angular/core';
import { PlusMinusTextInputComponent } from './plus-minus-textinput.component';
import { KeyboardEventKey } from '../common/keyboard';
import { TextInputLogic } from '../textinput/logic/text-input-logic';
import { TextInputErrorComponent } from '../textinput/text-input-error/textinput-error.component';

describe(PlusMinusTextInputComponent.name, () => {
  let component: PlusMinusTextInputComponent;
  let fixture: ComponentFixture<PlusMinusTextInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PlusMinusTextInputComponent,
        TextInputErrorComponent,
        RouterTestingModule,
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(PlusMinusTextInputComponent);
    component = fixture.componentInstance;
    component.textInput = new TextInputLogic();
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onClickMinus', () => {
    it('should decrement value when result is at or above minimum', () => {
      component.textInput.setValueDirect(24);
      component.incrementBy = 12;
      component.textInput.numberMinimumValue = 12;

      component.onClickMinus(undefined);

      expect(component.textInput.floatingPointValue).toBe(12);
    });

    it('should not decrement value when result would be below minimum', () => {
      component.textInput.setValueDirect(1);
      component.incrementBy = 1;
      component.textInput.numberMinimumValue = 2;

      component.onClickMinus(undefined);

      expect(component.textInput.floatingPointValue).toBe(1);
    });

    it('should treat NaN value as 0 and decrement when no binding minimum prevents it', () => {
      component.textInput.setValueDirect(NaN);
      component.increment = 1;
      component.textInput.numberMinimumValue = -100;

      component.onClickMinus(undefined);

      expect(component.textInput.floatingPointValue).toBe(-1);
    });

    it('should emit onClickMinusEvent when minus is clicked', () => {
      const spy = jest.spyOn(component.onClickMinusEvent, 'emit');
      component.textInput.setValueDirect(5);

      component.onClickMinus(undefined);

      expect(spy).toHaveBeenCalled();
    });

    it('should set focused to true when minus is clicked', () => {
      component.textInput.focused = false;
      component.textInput.setValueDirect(5);

      component.onClickMinus(undefined);

      expect(component.textInput.focused).toBe(true);
    });
  });

  describe('onClickPlus', () => {
    it('should increment value when below maximum', () => {
      component.textInput.setValueDirect(3);
      component.increment = 1;
      component.textInput.numberMaximumValue = 10;

      component.onClickPlus(undefined);

      expect(component.textInput.floatingPointValue).toBe(4);
    });

    it('should not increment value when result exceeds maximum and incrementalMaxValue', () => {
      component.textInput.setValueDirect(24);
      component.incrementBy = 12;
      component.textInput.numberMinimumValue = 12;
      component.textInput.numberMaximumValue = 24;
      component.incrementalMaxValue = 24;

      component.onClickPlus(undefined);

      expect(component.textInput.floatingPointValue).toBe(24);
    });

    it('should use incrementBy step for values above 11 when incrementBy is set', () => {
      component.textInput.setValueDirect(12);
      component.incrementBy = 12;

      component.onClickPlus(undefined);

      expect(component.textInput.floatingPointValue).toBe(24);
    });

    it('should treat NaN value as 0 and increment by 1 when incrementBy is unset', () => {
      component.textInput.setValueDirect(NaN);
      component.increment = 1;

      component.onClickPlus(undefined);

      expect(component.textInput.floatingPointValue).toBe(1);
    });

    it('should emit onClickPlusEvent when plus is clicked', () => {
      const spy = jest.spyOn(component.onClickPlusEvent, 'emit');
      component.textInput.setValueDirect(3);
      component.textInput.numberMaximumValue = 10;

      component.onClickPlus(undefined);

      expect(spy).toHaveBeenCalled();
    });

    it('should set focused to true when plus is clicked', () => {
      component.textInput.focused = false;
      component.textInput.setValueDirect(3);
      component.textInput.numberMaximumValue = 10;

      component.onClickPlus(undefined);

      expect(component.textInput.focused).toBe(true);
    });
  });

  describe('onKeyUp', () => {
    it('should not emit index when ArrowUp is pressed', () => {
      component.textInput.value = '1';
      const spy = jest.spyOn(component.index, 'emit');

      component.onKeyUp({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);

      expect(spy).not.toHaveBeenCalled();
    });

    it('should emit index with current value when Space is pressed and validatorBlur returns true', () => {
      component.textInput.value = '5';
      component.textInput.validatorBlur = () => true;
      const spy = jest.spyOn(component.index, 'emit');

      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);

      expect(spy).toHaveBeenCalledWith('5');
    });

    it('should emit index with current value when Enter is pressed and validatorBlur returns true', () => {
      component.textInput.value = '5';
      component.textInput.validatorBlur = () => true;
      const spy = jest.spyOn(component.index, 'emit');

      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      expect(spy).toHaveBeenCalledWith('5');
    });

    it('should still emit index when Space is pressed and validatorBlur returns false', () => {
      component.textInput.value = '5';
      component.textInput.validatorBlur = () => false;
      const spy = jest.spyOn(component.index, 'emit');

      component.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);

      expect(spy).toHaveBeenCalledWith('5');
    });

    it('should still emit index when Enter is pressed and validatorBlur returns false', () => {
      component.textInput.value = '5';
      component.textInput.validatorBlur = () => false;
      const spy = jest.spyOn(component.index, 'emit');

      component.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);

      expect(spy).toHaveBeenCalledWith('5');
    });
  });

  describe('numericOnlyPaste', () => {
    it('should allow only numeric clipboard values when pasting', () => {
      // COVERAGE_ONLY
      const event = { key: 'a' } as KeyboardEvent;
      component.numericOnlyKeyPress(event);

      const mockClipboardEvent = {
        clipboardData: {
          getData: jest.fn().mockReturnValue('1'),
        },
      };

      const result = component.numericOnlyPaste(mockClipboardEvent as unknown as ClipboardEvent);
      expect(result).toBe(true);
      expect(mockClipboardEvent.clipboardData.getData).toHaveBeenCalledWith('text/plain');
    });
  });

  describe('onButtonKeyPress', () => {
    it('should not prevent default or stop propagation when a non-special key is pressed', () => {
      const event = {
        key: KeyboardEventKey.Delete,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as unknown as KeyboardEvent;

      component.onButtonKeyPress(event);

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
    });

    it('should prevent default and stop propagation when Space is pressed', () => {
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as unknown as KeyboardEvent;

      component.onButtonKeyPress(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
    });

    it('should prevent default and stop propagation when Enter is pressed', () => {
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as unknown as KeyboardEvent;

      component.onButtonKeyPress(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('onFocus', () => {
    it('should set focused to true when the input gains focus', () => {
      component.textInput.focused = false;

      component.onFocus();

      expect(component.textInput.focused).toBe(true);
    });
  });

  describe('onFocusOut', () => {
    it('should set focused to false when the input loses focus', () => {
      component.textInput.focused = true;

      component.onFocusOut();

      expect(component.textInput.focused).toBe(false);
    });
  });
});
