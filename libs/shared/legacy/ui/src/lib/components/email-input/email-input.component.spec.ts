import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { EmailInputComponent } from './email-input.component';
import { FormsModule, NG_VALIDATORS, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import * as coreFunctions from '@angular/core';

describe('EmailInputComponent', () => {
  let component: EmailInputComponent;
  let fixture: ComponentFixture<EmailInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgSelectModule, FormsModule, ReactiveFormsModule],
      declarations: [EmailInputComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmailInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const valueAccessor = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);
    const validator = fixture.debugElement.injector.get(NG_VALIDATORS);
    expect(valueAccessor[0]).toEqual(expect.any(EmailInputComponent));
    expect(validator[0]).toEqual(expect.any(EmailInputComponent));
    expect(component).toBeTruthy();
  });

  describe('hasValidEmail', () => {
    it('should return true if the email is valid', () => {
      const isValid = component.hasValidEmail('test@com');

      expect(isValid).toEqual(true);
    });

    it('should return false if the email is inValid', () => {
      const isValid = component.hasValidEmail('test');

      expect(isValid).toEqual(false);
    });

    it('should return false if the email is falsy', () => {
      const isValid = component.hasValidEmail('');

      expect(isValid).toEqual(false);
    });
  });

  describe('reset', () => {
    it('should reset the email form', () => {
      const resetSpy = jest.spyOn(component.emailForm, 'reset');

      component.reset();

      expect(resetSpy).toHaveBeenCalled();
    });
  });

  describe('onBlur()', () => {
    it('should call selectTag on the ngselect control if showAddTag is true', () => {
      component.emailSelect = <any>{
        showAddTag: true,
        selectTag() {},
      };

      const event = <any>{ preventDefault() {} };
      const eventSpy = jest.spyOn(event, 'preventDefault');
      const selectTagSpy = jest.spyOn(component.emailSelect, 'selectTag').mockReturnValue();

      component.onBlur(event);

      expect(selectTagSpy).toHaveBeenCalled();
      expect(eventSpy).toHaveBeenCalled();
    });

    it('should not call selectTag on the ngselect control if showAddTag is false', () => {
      component.emailSelect = <any>{
        showAddTag: false,
        selectTag() {},
      };

      const event = <any>{ preventDefault() {} };
      const eventSpy = jest.spyOn(event, 'preventDefault');
      const selectTagSpy = jest.spyOn(component.emailSelect, 'selectTag').mockReturnValue();

      component.onBlur(event);

      expect(selectTagSpy).not.toHaveBeenCalled();
      expect(eventSpy).toHaveBeenCalled();
    });
  });

  describe('writeValue()', () => {
    it('should call setValue on the emailForm to the val passed in as an argument', () => {
      const setValueSpy = jest.spyOn(component.emailForm, 'setValue').mockReturnValue();

      component.writeValue(['test@com', 'existingValue@com']);

      expect(setValueSpy).toHaveBeenCalledWith({ emails: ['test@com', 'existingValue@com'] });
    });
  });

  describe('registerOnChange()', () => {
    it('should call subscribe on the emailForm.valueChanges object passing in the suplied function argument', () => {
      const subscribeSpy = jest.spyOn(component.emailForm.valueChanges, 'subscribe').mockReturnValue(null);

      component.registerOnChange({ test: 'test' });

      expect(subscribeSpy).toHaveBeenCalledWith({ test: 'test' });
    });
  });

  describe('registerOnTouched()', () => {
    it('should set onTouched to the supplied function argument', () => {
      component.registerOnTouched({ test: 'test' });

      expect(component.onTouched).toEqual({ test: 'test' });
    });
  });

  describe('setDisabledState()', () => {
    it('should call disable on the emailForm if true is passed in as the argument', () => {
      const disableSpy = jest.spyOn(component.emailForm, 'disable').mockReturnValue(null);
      const enableSpy = jest.spyOn(component.emailForm, 'enable').mockReturnValue(null);

      component.setDisabledState(true);

      expect(disableSpy).toHaveBeenCalled();
      expect(enableSpy).not.toHaveBeenCalled();
    });

    it('should call enable on the emailForm if false is passed in as the argument', () => {
      const disableSpy = jest.spyOn(component.emailForm, 'disable').mockReturnValue(null);
      const enableSpy = jest.spyOn(component.emailForm, 'enable').mockReturnValue(null);

      component.setDisabledState(false);

      expect(disableSpy).not.toHaveBeenCalled();
      expect(enableSpy).toHaveBeenCalled();
    });

    it('should call enable on the emailForm if null is passed in as the argument', () => {
      const disableSpy = jest.spyOn(component.emailForm, 'disable').mockReturnValue(null);
      const enableSpy = jest.spyOn(component.emailForm, 'enable').mockReturnValue(null);

      component.setDisabledState(null);

      expect(disableSpy).not.toHaveBeenCalled();
      expect(enableSpy).toHaveBeenCalled();
    });
  });

  describe('validate()', () => {
    it('should return null is the form is valid', () => {
      component.emailForm = <any>{
        valid: true,
      };

      const returnValue = component.validate(null);

      expect(returnValue).toBe(null);
    });

    it('should return a validator error is the form is not valid', () => {
      component.emailForm = <any>{
        valid: false,
      };

      const returnValue = component.validate(null);

      expect(returnValue).toEqual({ invalidEmail: { valid: false, message: 'Invalid Email' } });
    });
  });
});
