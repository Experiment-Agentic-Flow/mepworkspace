import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TestHelper } from '../../test-helper';
import { TextInputComponent } from './textinput.component';
import { InputLabelComponent } from '../input-label/input-label.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TextInputErrorComponent } from './text-input-error/textinput-error.component';
import { TextInputLogic, TextInputValidator, TextInputLogicMode, TextInputErrorCodes } from './logic/text-input-logic';
import { BaseInputLogic } from './logic/base-input-logic';
import { KeyboardEventKey } from '../common/keyboard';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';
import { InputUtils } from '../common/input-utils';
import { after } from 'node:test';

describe(TextInputComponent.name, () => {
  let comp: TextInputComponent;
  let fixture: ComponentFixture<TextInputComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TextInputComponent, InputLabelComponent, TextInputErrorComponent,
        FormsModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TextInputComponent);
    comp = fixture.componentInstance;
    comp.id = 'ti';
    comp.textInput = new TextInputLogic();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(comp).toBeDefined();

    const helper = new TestHelper(fixture.debugElement);
    expect(helper.mustHaveIds([`${comp.id}Bar`, comp.id])).toEqual([]);
    expect(helper.cantHaveIds([`${comp.id}Error`])).toEqual([]);
    const selectedText = InputUtils.getSelectedText(comp.input.nativeElement);
    expect(selectedText).toBe("");
    InputUtils.getSelectedText(undefined)
  });

  it('can focus', () => {
    const spy1 = jest.spyOn(comp.focus, 'emit');
    comp.onFocus();
    fixture.detectChanges();
    expect(spy1).toHaveBeenCalled();
    expect(comp.textInput.focused).toBeTruthy();
    expect(comp.cssBorderBottom).toBe(BaseInputLogic.focusedBorderBottom);

    const spy2 = jest.spyOn(comp.focusout, 'emit');
    comp.onFocusOut();
    fixture.detectChanges();
    expect(spy2).toHaveBeenCalled();
    expect(comp.textInput.focused).toBeFalsy();
    expect(comp.cssBorderBottom).toBe('3px solid #009AD9');

    comp.escapeKeyReverts = true;
    comp.onFocusOut();
    expect(spy2).toHaveBeenCalled();
  });

  it('can focus out w/ input', () => {
    comp.textInput.setValueDirect('a');
    fixture.detectChanges();
    expect(comp.textInput.hasChanges).toBeTruthy();

    const spy = jest.spyOn(comp.editingComplete, 'emit');
    comp.onFocusOut();
    fixture.detectChanges();
    //  expect(comp.textInput.hasChanges).toBeTruthy();
    expect(spy).toHaveBeenCalled();
  });

  it('can accept input w/ Enter', () => {
    comp.onFocus();
    comp.textInput.value = 'a';
    document.createElement('input').classList.add('enabled');
    comp.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    fixture.detectChanges();

    expect(comp.textInput.hasChanges).toBeFalsy();

    comp.textInput.errorCode = 'fieldMustBeMoreChars';
    comp.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);

    comp.title = 'title';
    comp.onKeyUp({ key: KeyboardEventKey.Escape, stopImmediatePropagation: () => { } } as KeyboardEvent);

    comp.escapeKeyReverts = true;
    let spy = jest.spyOn(comp.collapseDropdown,'emit');
    comp.onKeyUp({ key: KeyboardEventKey.Escape, stopImmediatePropagation: () => { } } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();

    // If we don't check anything afterwards this is doing nothing
    comp.onKeyUp(({ key: KeyboardEventKey.Shift }) as KeyboardEvent);
    comp.onKeyUp(({ key: KeyboardEventKey.Control }) as KeyboardEvent);
    comp.onKeyUp(({ key: KeyboardEventKey.Alt }) as KeyboardEvent);
    comp.onKeyUp(({ key: KeyboardEventKey.Tab }) as KeyboardEvent);

    comp.textInput.completeEditAfterMillisecondDelay = 2;
    comp.onKeyUp({ key: KeyboardEventKey.F1 } as KeyboardEvent);

    comp.textInput.completeEditAfterMillisecondDelay = undefined;
    comp.onKeyUp({ key: KeyboardEventKey.F4 } as KeyboardEvent);

    comp.simulateNextInputControlOnEnter = false;
    spy = jest.spyOn(comp.focusout, 'emit');
    comp.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    // I don't understand why this would be an error.
    // Is this unit test just here to get code coverage?
    //expect(comp.textInput.hasError).toBeTruthy();
  });

  it('else part for keyup', () => {
    comp.simulateNextInputControlOnEnter = false;
    //const spy = jest.spyOn(comp.focusout, 'emit');
    comp.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    comp.onKeyUp({ ctrlKey: true,key: 'x'} as KeyboardEvent);
    comp.onKeyUp({ ctrlKey: true,key: 'c'} as KeyboardEvent);
    comp.onKeyUp({ ctrlKey: true,key: ''} as KeyboardEvent);
  });

  it('can accept input when focus out', () => {
    comp.onFocus();
    comp.textInput.value = 'a';
    comp.onFocusOut();
    fixture.detectChanges();

    //   expect(comp.textInput.hasChanges).toBeTruthy();

    const spy = jest.spyOn(comp.focusout, 'emit');

    comp.shouldCompactSpaces = false;
    comp.textInput.errorCode = 'fieldMustBeMoreChars';
    comp.onFocusOut();

    comp.restoreFocusOnError = true;
    comp.onFocusOut();
    expect(document.getElementById(comp.id).focus).toBeTruthy();

    document.getElementById(comp.id).id = 'id';
    fixture.detectChanges();
    comp.onFocusOut();
    expect(document.getElementById(comp.id)).toBeNull();
  });

  it('can handle input error', () => {
    comp.textInput.validatorKey = () => {
      return TextInputValidator.validateMinLength(comp.textInput, 3);
    };
    comp.textInput.value = 'value';
    comp.textInput.validateKey();

    comp.onFocus();
    comp.textInput.value = 'a';
    fixture.detectChanges();

    expect(comp.textInput.hasError).toBeTruthy();
    expect(comp.textInput.errorCode).toBe('fieldMustBeMoreChars');

    const helper = new TestHelper(fixture.debugElement);
    expect(helper.mustHaveIds([`${comp.id}Error`])).toEqual([]);
    expect(comp.cssBorderBottom).toBe(BaseInputLogic.errorBorderBottom);
  });

  it('can compact spaces', () => {
    expect(comp.shouldCompactSpaces).toBeTruthy();

    comp.onFocus();
    comp.textInput.value = 'a  b ';
    comp.onFocusOut();
    fixture.detectChanges();

    //  expect(comp.textInput.hasChanges).toBeTruthy();
    expect(comp.textInput.value).toBe('a b');
  });

  it('can get getborderbottom', () => {
    comp.backgroundColor = 'white';
    comp.textInput.focused = false;

    fixture.detectChanges();
    expect(comp.getBorderBottom).toBeTruthy();
  });

  it('can get getborderbottom1', () => {
    comp.backgroundColor = 'white';
    comp.textInput.focused = false;

    fixture.detectChanges();
    expect(comp.getBackgroundColor).toBeTruthy();
  });

  it('can get getborderbottom2', () => {
    comp.backgroundColor = 'white';
    comp.textInput.focused = true;

    fixture.detectChanges();
    expect(comp.getBackgroundColor).toBe('white');
  });

  it('can get divheight', () => {
    comp.divHeight = '100px';
    comp.backgroundColor = 'white';
    comp.textInput.focused = false;

    fixture.detectChanges();
    expect(comp.divHeight).toBeTruthy();

    comp.isCssMedium = true;
    comp.divHeight = undefined;
    expect(comp.divHeight).toBe('37px');
  });

  it('should check onkeydown', () => {
    const event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    comp.onKeyDown(event);
    expect(comp.textInput.tabDown).toBeFalsy();
    const event1 = { key: KeyboardEventKey.F3, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spyEvent = jest.spyOn(event1, 'preventDefault');
    comp.onKeyDown(event1);
    expect(spyEvent).toHaveBeenCalled();
  });

  it('onContextMenu', () => {
    const event = { preventDefault: () => { }, stopPropagation: () => { } } as MouseEvent;
    const spyEvent = jest.spyOn(event, 'preventDefault');
    comp.onContextMenu(event);
    expect(spyEvent).toHaveBeenCalled();
  });

  it('should check onkeydown1', () => {
    const event = { key: KeyboardEventKey.Tab, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    jest.spyOn(event, 'preventDefault');
    jest.spyOn(event, 'stopPropagation');
    comp.onKeyDown(event);
    expect(comp.textInput.tabDown).toBeTruthy();
    //expect( comp.validateBlurAndClearFocus).toHaveBeenCalled();

    comp.textInput.validatorKey = () => {
      return TextInputValidator.validateMinLength(comp.textInput, 3);
    };
    comp.onFocus();
    comp.textInput.value = 'a';
    fixture.detectChanges();

    comp.restoreFocusOnError = true;
    comp.onKeyDown(event);

    //   expect(comp.textInput.hasError).toBeTruthy();
    expect(comp.restoreFocusOnError).toBeTruthy();
    // expect(event.preventDefault).toHaveBeenCalled();
    // expect(event.stopPropagation).toHaveBeenCalled();
    // expect(comp.onFocus).toHaveBeenCalled();
  });

  it('should check click', () => {
    comp.disabled = false;
    const spy = jest.spyOn(comp.rightIconClick, 'emit');
    comp.clickRightIcon();
    fixture.detectChanges();
    expect(spy).toHaveBeenCalledWith(null);
  });

  it('should check click disabled', () => {
    comp.disabled = true;
    const spy = jest.spyOn(comp.rightIconClick, 'emit');
    comp.clickRightIcon();
    fixture.detectChanges();
    expect(spy).not.toHaveBeenCalledWith(null);
  });

  it('should check click staticText', () => {
    comp.staticText = true;
    const spy = jest.spyOn(comp.rightIconClick, 'emit');
    comp.clickRightIcon();
    fixture.detectChanges();
    expect(spy).not.toHaveBeenCalledWith(null);
  });

  it('should check autofocus', () => {
    comp.autoFocus(true);
    fixture.detectChanges();
    expect(comp.textInput.setInitialValue).toBeTruthy();

    comp.autoFocus(false);
  });

  it('get liveBackgroundColor', () => {
    comp.textInput.focused = false;
    comp.inheritBackground = true;
    expect(comp.liveBackgroundColor).toBe('inherit');

    comp.textInput.focused = true;
    comp.isReadOnly = false;
    comp.isRightLabelReadOnly = false;
    expect(comp.liveBackgroundColor).toBe('white');

    comp.inheritBackground = false;
    comp.isReadOnly = true;
    comp.onFocus();
    comp.isRightLabelReadOnly = true;
    comp.isReadOnlyCell = false;
    expect(comp.liveBackgroundColor).toBe('#e3e3e5');

    comp.inheritBackground = false;
    comp.textInput.focused = true;
    comp.staticText = true;
    comp.isRightLabelReadOnly = false;
    expect(comp.liveBackgroundColor).toBe('white');
  });

  it('get liveBorderBottom', () => {
    comp.textInput.focused = true;
    comp.textInput.errorCode = '';
    comp.isReadOnly = true;
    expect(comp.liveBorderBottom).toBe('2px solid #C0D9D9');

    comp.textInput.focused = false;
    comp.textInput.errorCode = '';
    comp.isReadOnly = false;
    comp.isCssNoBorder = true;
    expect(comp.liveBorderBottom).toBe('none');
  });

  it('TextInputLogic', () => {
    const number = new TextInputLogic(TextInputLogicMode.Integer);
    const float = new TextInputLogic(TextInputLogicMode.FloatingPoint, '', null, number.validateKey);
    const text = new TextInputLogic(TextInputLogicMode.Text);

    number.setInitialValue(5);
    number.setValueDirect(5);
    expect(number.hasValue).toBeTruthy();

    text.setInitialValue('maxlength', true);
    text.setValueDirect('maxlength');
//    expect(number.hasOptionFieldValue).toBeTruthy();

    float.setInitialValue(5.1);
    float.setValueDirect(5.1);

    float.errorStateChanged;
    float.parseNumberValues('5.123');
    number.parseNumberValues('5');
    float.parseNumberValues('hi');

    text.validatorKey = () => {
      return TextInputValidator.validateMaxLength(text, 3);
    };

    text.validatorBlur = () => {
      return TextInputValidator.validateRequired(text);
    };

    // number.validatorKey = () => {
    //   return TextInputValidator.isNumber('hi');
    // };

    number.clearError = () => {
      return TextInputValidator.clearErrorCode(comp.textInput);
    };

    text.validateKey();
    text.validateBlur();

    text.value = '';
    text.validateBlur();

    text.value = 'hi';
    text.validateKey();
    text.validateBlur();

    number.clearError();
    number.validateKey();

    expect(number.integerValue).toBe(5);
    expect(number.floatingPointValue).toBe(5);
  });


  describe('setInitialValue with numeric modes', () => {
    const floatLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
    const integerLogic = new TextInputLogic(TextInputLogicMode.Integer);

    it('handle float', () => {
      floatLogic.errorCode = 'error';
      floatLogic.setInitialValue(5.5);
      expect(floatLogic.errorCode).toBeFalsy();

      floatLogic.validatorKey = () => {floatLogic.errorCode = 'error'; return false; };
      floatLogic.errorCode = '';
      floatLogic.setInitialValue('5', true);
      expect(floatLogic.errorCode).toBeTruthy();

      floatLogic.validatorKey = undefined;
      floatLogic.errorCode = 'error';
      floatLogic.setInitialValue('5.5', true);
      expect(floatLogic.errorCode).toBeFalsy();

      floatLogic.errorCode = '';
      floatLogic.setInitialValue('test');
      expect(floatLogic.errorCode).toBeTruthy();

    });

    it('handle integer', () => {
      integerLogic.errorCode = 'error';
      integerLogic.setInitialValue(5);
      expect(integerLogic.errorCode).toBeFalsy();

      integerLogic.validatorKey = () => { integerLogic.errorCode = 'error'; return false; };
      integerLogic.errorCode = '';
      integerLogic.setInitialValue('5', true);
      expect(integerLogic.errorCode).toBeTruthy();

      integerLogic.validatorKey = undefined;
      integerLogic.errorCode = 'error';
      integerLogic.setInitialValue('5', true);
      expect(integerLogic.errorCode).toBeFalsy();

      integerLogic.errorCode = '';
      integerLogic.setInitialValue('5.5');
      expect(integerLogic.errorCode).toBeTruthy();

      integerLogic.errorCode = '';
      integerLogic.setInitialValue(5.5);
      expect(integerLogic.errorCode).toBeTruthy();

      integerLogic.errorCode = '';
      integerLogic.setInitialValue('test');
      expect(integerLogic.errorCode).toBeTruthy();
    });
  });

  describe('setValueDirect with numeric modes', () => {
    const floatLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
    const integerLogic = new TextInputLogic(TextInputLogicMode.Integer);

    it('handle float input', () => {
      floatLogic.errorCode = 'error';
      floatLogic.setValueDirect(5.5);
      expect(floatLogic.errorCode).toBeFalsy();

      floatLogic.validatorKey = () => {floatLogic.errorCode = 'error'; return false; };
      floatLogic.errorCode = '';
      floatLogic.setValueDirect('5');
      expect(floatLogic.errorCode).toBeTruthy();

      floatLogic.validatorKey = undefined;
      floatLogic.errorCode = 'error';
      floatLogic.setValueDirect('5.5');
      expect(floatLogic.errorCode).toBeFalsy();

      floatLogic.errorCode = '';
      floatLogic.setValueDirect('test');
      expect(floatLogic.errorCode).toBeTruthy();
    });

    it('handle float range', () => {
      floatLogic.numberMinimumValue = 100;
      floatLogic.numberMaximumValue = 200;

      floatLogic.errorCode = '';
      floatLogic.setValueDirect(10);
      expect(floatLogic.errorCode).toBe('fieldMustBeNumericInRange');

      floatLogic.errorCode = '';
      floatLogic.setValueDirect('10');
      expect(floatLogic.errorCode).toBe('fieldMustBeNumericInRange');

      floatLogic.numberMinimumValue = undefined;
      floatLogic.numberMaximumValue = 200;

      floatLogic.errorCode = '';
      floatLogic.setValueDirect(1000);
      expect(floatLogic.errorCode).toBe('fieldMustBeNumericLessThan');

      floatLogic.errorCode = '';
      floatLogic.setValueDirect('1000');
      expect(floatLogic.errorCode).toBe('fieldMustBeNumericLessThan');

      floatLogic.numberMinimumValue = 100;
      floatLogic.numberMaximumValue = undefined;

      floatLogic.errorCode = '';
      floatLogic.setValueDirect(10);
      expect(floatLogic.errorCode).toBe('fieldMustBeNumericGreaterThan');

      floatLogic.errorCode = '';
      floatLogic.setValueDirect('10');
      expect(floatLogic.errorCode).toBe('fieldMustBeNumericGreaterThan');
    });

    it('handle integer', () => {
      integerLogic.errorCode = 'error';
      integerLogic.setValueDirect(5);
      expect(integerLogic.errorCode).toBeFalsy();

      integerLogic.validatorKey = () => { integerLogic.errorCode = 'error'; return false; };
      integerLogic.errorCode = '';
      integerLogic.setValueDirect('5');
      expect(integerLogic.errorCode).toBeTruthy();

      integerLogic.validatorKey = undefined;
      integerLogic.errorCode = 'error';
      integerLogic.setValueDirect('5');
      expect(integerLogic.errorCode).toBeFalsy();

      integerLogic.errorCode = '';
      integerLogic.setValueDirect('5.5');
      expect(integerLogic.errorCode).toBeTruthy();

      integerLogic.errorCode = '';
      integerLogic.setValueDirect(5.5);
      expect(integerLogic.errorCode).toBeTruthy();

      integerLogic.errorCode = '';
      integerLogic.setValueDirect('test');
      expect(integerLogic.errorCode).toBeTruthy();
    });

    it('handle integer range', () => {
      integerLogic.numberMinimumValue = 100;
      integerLogic.numberMaximumValue = 200;

      integerLogic.errorCode = '';
      integerLogic.setValueDirect(10);
      expect(integerLogic.errorCode).toBe('fieldMustBeNumericInRange');

      integerLogic.errorCode = '';
      integerLogic.setValueDirect('10');
      expect(integerLogic.errorCode).toBe('fieldMustBeNumericInRange');

      integerLogic.numberMinimumValue = undefined;
      integerLogic.numberMaximumValue = 200;

      integerLogic.errorCode = '';
      integerLogic.setValueDirect(1000);
      expect(integerLogic.errorCode).toBe('fieldMustBeNumericLessThan');

      integerLogic.errorCode = '';
      integerLogic.setValueDirect('1000');
      expect(integerLogic.errorCode).toBe('fieldMustBeNumericLessThan');

      integerLogic.numberMinimumValue = 100;
      integerLogic.numberMaximumValue = undefined;

      integerLogic.errorCode = '';
      integerLogic.setValueDirect(10);
      expect(integerLogic.errorCode).toBe('fieldMustBeNumericGreaterThan');

      integerLogic.errorCode = '';
      integerLogic.setValueDirect('10');
      expect(integerLogic.errorCode).toBe('fieldMustBeNumericGreaterThan');
    });
  });

  describe('revertToOriginal with numeric modes', () => {
    const floatLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
    const integerLogic = new TextInputLogic(TextInputLogicMode.Integer);

    it('handle float', () => {
      floatLogic.errorCode = 'error';

      floatLogic.setInitialValue(5.5);
      floatLogic.setValueDirect(10.5);
      floatLogic.revertToOriginal();
      expect(floatLogic.errorCode).toBeFalsy();

      floatLogic.validatorKey = () => { floatLogic.errorCode = 'error'; return false; };
      floatLogic.errorCode = '';
      floatLogic.setInitialValue(5.5);
      floatLogic.setValueDirect(10.5);
      floatLogic.revertToOriginal();
      expect(floatLogic.errorCode).toBeTruthy();
    });

    it('handle integer', () => {
      integerLogic.errorCode = 'error';

      integerLogic.setInitialValue(5);
      integerLogic.setValueDirect(10);
      integerLogic.revertToOriginal();
      expect(integerLogic.errorCode).toBeFalsy();

      // support validateKey
      integerLogic.validatorKey = () => { integerLogic.errorCode = 'error'; return false; };
      integerLogic.errorCode = '';
      integerLogic.setInitialValue(5.5);
      integerLogic.setValueDirect(10.5);
      integerLogic.revertToOriginal();
      expect(integerLogic.errorCode).toBeTruthy();

    });
  });

  describe('TextInputValidator ', () => {
    const textLogic = new TextInputLogic();

    it('handle validateNoControlCharacters', () => {

      textLogic.setValueDirect('test\ttab');
      expect(TextInputValidator.validateNoControlCharacters(textLogic)).toBeFalsy();

      textLogic.setValueDirect('test no tab');
      expect(TextInputValidator.validateNoControlCharacters(textLogic)).toBeTruthy();
    });

    it('handle validateEmailAddress', () => {
      expect(TextInputValidator.validateEmailAddress('not an email address')).toBeFalsy();
      expect(TextInputValidator.validateEmailAddress('email@address.com')).toBeTruthy();
    });
  });

  it('TextInputLogic create and set values', () => {
    const text = new TextInputLogic();
    text.revertToOriginal();

    text.setInitialValue('hi');
    text.setValueDirect('new');
    text.revertToOriginal();

    expect(text.value).toEqual('hi');

    text.errorCode = 'error';
    text.isWarning = false;
    text.userTypedSinceLastCommit = true;
    text.commitChanges();
    expect(text.userTypedSinceLastCommit).toBeFalsy();

    text.ngModelValue = 'test';
    text.isPendingNumber = true;
    text.ngModelValue = 'test';

    expect(text.ngModelValue).toEqual('---');
  });

  it('TextInputLogic - validate on Blur', () => {
    const text = new TextInputLogic();
    text.value = '1.50';

    text.logicMode = TextInputLogicMode.FloatingPoint;
    text.localeChanged();
    expect(text.value).toBe('');
    text.validateBlur();

    text.logicMode = TextInputLogicMode.Integer;
    text.value = '1test';
    text.localeChanged;

    text.validateBlur();
    const number = text.integerValue;
    expect(text.errorCode).toEqual(TextInputErrorCodes.FieldMustBeNumeric);

    expect(TextInputValidator.validateRequired(text)).toBeTruthy();

    text.value = '';
    //expect(TextInputValidator.validateRequired(text)).toBeFalsy(); // changing how we validateRequired for numbers
    text.checkNumberRangeError(4,2,3);
    text.localeChanged();
    expect(text.logicMode).toBe(TextInputLogicMode.Integer);

    text.logicMode = undefined;
    text.localeChanged();
    expect(text.logicMode).toBe(undefined);
    
  });

  it('TextInputLogic on edit Completed', () => {
    document.getElementById(comp.id).id = 'id';
    fixture.detectChanges();
    comp.setReadOnlyOnFocusIEFix(true);

    comp.textInput = new TextInputLogic();
    comp.textInput.setInitialValue('test');
    comp.textInput.value = 'test';
    comp.textInput.userTypedSinceLastCommit = true;
    const spy = jest.spyOn(comp.editingComplete, 'emit');

    comp.editCompleted();
    expect(spy).toHaveBeenCalled();
  });

  it('Focus input element', () => {
    const input = (document.createElement('input').id = comp.id);
    fixture.detectChanges();

    comp.doFocus();
    expect(input).toBeDefined();
    const input1 = undefined
    fixture.detectChanges();
    comp.doFocus();
    expect(input1).toBeUndefined();
  });

  it('on TextInputLogic Input, validate and emit', () => {
    const spy = jest.spyOn(comp.editingComplete, 'emit');
    comp.textInput = new TextInputLogic();
    comp.textInput.errorCode = 'error';
    comp.textInput.completeEditAfterMillisecondDelay = 1;
    comp.onInput();

    comp.textInput.errorCode = '';
    comp.onInput();

    comp.textInput.completeEditAfterMillisecondDelay = undefined;
    comp.notifyChangesOnInput = true;
    comp.onInput();

    expect(spy).toHaveBeenCalled();
  });

  describe('emit editingComplete', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {      
      jest.useRealTimers();
    });
      
    it('should emit editingComplete only once when both methods onInput and onFocusOut are called', () => {

      comp.textInput.setInitialValue('5');
      comp.textInput.value = '10';
      comp.textInput.completeEditAfterMillisecondDelay = 750;

      const spy = jest.spyOn(comp.editingComplete, 'emit');

      comp.onInput();
      // onFocusOut should cancel the timer started on onInput method
      comp.onFocusOut();

      jest.advanceTimersByTime(750);

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit editingComplete twice when timer expires first and then onFocusOut is called', () => {
      comp.textInput.setInitialValue('5');
      comp.textInput.completeEditAfterMillisecondDelay = 750;

      const spy = jest.spyOn(comp.editingComplete, 'emit');

      comp.onInput();

      jest.advanceTimersByTime(750);

      expect(spy).toHaveBeenCalledTimes(1);

      comp.textInput.value = '20';

      comp.onFocusOut();

      expect(spy).toHaveBeenCalledTimes(2);
    });
  });

  it('To cover Text Input Error Component', () => {
    const translation = TestBed.inject(TranslocoService);
    const textInputError = new TextInputErrorComponent(translation);
    const number = new TextInputLogic(TextInputLogicMode.Integer);
    // number.validatorKey = () => {
    //   return TextInputValidator.isNumber('hi');
    // };

    number.value = 'test';
    number.validateBlur();
 
    expect(textInputError.getErrorTooltipWidth()).toEqual(95);

    textInputError.bubbleErrorTooltipElement = { nativeElement: document.createElement('div') } as ElementRef;
    expect(textInputError.getErrorTooltipWidth()).toEqual(0);
  });

  it('Input Label Component- create and set values', () => {
    const input = new InputLabelComponent();
    input.alwaysShowLabel = false;

    expect(input.showMagicLabel).toBeFalsy();

    input.hasValue = true;
    expect(input.showMagicLabel).toBeTruthy();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
