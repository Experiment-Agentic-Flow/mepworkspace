import { ComponentFixture, TestBed, async } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TestHelper } from '../../../test/TestHelper';
import { TextInputComponent } from './TextInputComponent';
import { TextInputErrorComponent } from './TextInputErrorComponent';
import { BaseInputLogic } from './BaseInputLogic';
import { TextInputLogic, TextInputValidator } from './TextInputLogic';
import { InputLabelComponent } from '../inputlabel/InputLabelComponent';
import { ErrorMessagesComponent } from '../errormessages/ErrorMessagesComponent';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';

describe(TextInputComponent.name, () => {
  let comp: TextInputComponent;
  let fixture: ComponentFixture<TextInputComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TextInputComponent, InputLabelComponent, TextInputErrorComponent, ErrorMessagesComponent],
      imports: [FormsModule, MatIconModule, TranslocoTestingModule, TranslocoLocaleModule.init()]
    });
  }));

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
    helper.mustHaveIds([`${comp.id}Bar`, comp.id]);
    helper.cantHaveIds([`${comp.id}Error`]);
  });

  it('can focus', () => {
    const spy1 = spyOn(comp.focus, 'emit').and.callThrough();
    comp.onFocus();
    fixture.detectChanges();
    expect(spy1).toHaveBeenCalled();
    expect(comp.textInput.focused).toBeTruthy();
    expect(comp.cssBorderBottom).toBe(BaseInputLogic.focusedBorderBottom);

    const spy2 = spyOn(comp.focusout, 'emit');
    comp.onFocusOut();
    fixture.detectChanges();
    expect(spy2).toHaveBeenCalled();
    expect(comp.textInput.focused).toBeFalsy();
    expect(comp.cssBorderBottom).toBe('3px solid #009AD9');
  });

  it('can focus out w/ input', () => {
    comp.textInput.value = 'a';
    fixture.detectChanges();
    expect(comp.textInput.hasChanges).toBeTruthy();

    const spy = spyOn(comp.editingComplete, 'emit');
    comp.onFocusOut();
    fixture.detectChanges();
    expect(comp.textInput.hasChanges).toBeTruthy();
    expect(spy).toHaveBeenCalled();
  });

  it('can accept input w/ Enter', () => {
    comp.onFocus();
    comp.textInput.value = 'a';
    comp.onKeyUp({ keyCode: 13 } as KeyboardEvent);
    fixture.detectChanges();

    expect(comp.textInput.hasChanges).toBeFalsy();
  });

  it('can accept input when focus out', () => {
    comp.onFocus();
    comp.textInput.value = 'a';
    comp.onFocusOut();
    fixture.detectChanges();

    expect(comp.textInput.hasChanges).toBeTruthy();
  });

  it('can handle input error', () => {
    comp.textInput.validatorKey = () => {
      return TextInputValidator.validateMinLength(comp.textInput, 3);
    };
    comp.onFocus();
    comp.textInput.value = 'a';
    fixture.detectChanges();

    expect(comp.textInput.hasError).toBeTruthy();
    expect(comp.textInput.errorCode).toBe('fieldMustBeMoreChars');

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([`${comp.id}Error`]);
    expect(comp.cssBorderBottom).toBe(BaseInputLogic.errorBorderBottom);
  });

  it('can compact spaces', () => {
    expect(comp.shouldCompactSpaces).toBeTruthy();

    comp.onFocus();
    comp.textInput.value = 'a  b ';
    comp.onFocusOut();
    fixture.detectChanges();

    expect(comp.textInput.hasChanges).toBeTruthy();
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
    comp.backgroundColor = 'white';
    comp.textInput.focused = false;

    fixture.detectChanges();
    expect(comp.divHeight).toBeTruthy();
  });

  it('should check onkeydown', () => {
    let event = { keyCode: Key.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    comp.onKeyDown(event);
    expect(comp.textInput.tabDown).toBeFalsy();
  });

  it('should check onkeydown1', () => {
    let event = { keyCode: Key.Tab, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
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

    expect(comp.textInput.hasError).toBeTruthy();
    expect(comp.restoreFocusOnError).toBeTruthy();
    // expect(event.preventDefault).toHaveBeenCalled();
    // expect(event.stopPropagation).toHaveBeenCalled();
    // expect(comp.onFocus).toHaveBeenCalled();
  });

  it('should check click', () => {
    comp.disabled = false;
    let spy = spyOn(comp.rightIconClick, 'emit');
    comp.clickRightIcon();
    fixture.detectChanges();
    expect(spy).toHaveBeenCalledWith(null);
  });

  it('should check click', () => {
    comp.disabled = true;
    let spy = spyOn(comp.rightIconClick, 'emit');
    comp.clickRightIcon();
    fixture.detectChanges();
    expect(spy).not.toHaveBeenCalledWith(null);
  });

  it('should check autofocus', () => {
    comp.autoFocus(true);
    fixture.detectChanges();
    expect(comp.textInput.setInitialValue).toBeTruthy('');
  });
});
