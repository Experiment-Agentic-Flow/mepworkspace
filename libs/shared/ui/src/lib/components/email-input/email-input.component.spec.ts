import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { EmailInputComponent } from './email-input.component';
import { FormsModule, NG_VALIDATORS, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import  *  as coreFunctions from '@angular/core';


describe('EmailInputComponent', () => {
  let component: EmailInputComponent;
  let fixture: ComponentFixture<EmailInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgSelectModule, FormsModule, ReactiveFormsModule],
      declarations: [ EmailInputComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmailInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    const valueAccessor = fixture.debugElement.injector.get(NG_VALUE_ACCESSOR);
    const validator = fixture.debugElement.injector.get(NG_VALIDATORS);
    expect(valueAccessor[0]).toEqual(jasmine.any(EmailInputComponent));
    expect(validator[0]).toEqual(jasmine.any(EmailInputComponent));
    expect(component).toBeTruthy();
  });

  describe('hasValidEmail', () => {
    it('should return true if the email is valid', () => {
      const isValid =  component.hasValidEmail("test@com");     
    
      expect(isValid).toEqual(true);;
    });

    it('should return false if the email is inValid', () => {
      const isValid =  component.hasValidEmail("test");     
    
      expect(isValid).toEqual(false);
    });

    it('should return false if the email is falsy', () => {
      const isValid =  component.hasValidEmail("");     
    
      expect(isValid).toEqual(false);
    });

  });

  describe('reset', () => {
    it('should reset the email form', () => {
      const resetSpy = spyOn(component.emailForm, 'reset');     
    
      component.reset();

      expect(resetSpy).toHaveBeenCalled();
    });
  });


  describe('onBlur()', () => {
    it('should update the emails value on the form to include the current searchTerm', () => {
      component.emailForm.value.emails = ["test@com", "existingValue@com"];
      component.emailSelect = <any>{searchTerm: "newemail@com" }
      
      component.onBlur(null);
    
      expect(component.emailForm.value.emails).toEqual(["test@com", "existingValue@com","newemail@com"]);
    });

    it('should not update the emails value on the form to include the searchTerm if the search term is blank in the select control', () => {
      component.emailForm.value.emails = ["test@com", "existingValue@com"];
      component.emailSelect = <any>{searchTerm: "" }
  
      component.onBlur(null);
    
      expect(component.emailForm.value.emails).toEqual(["test@com", "existingValue@com"]);
    });

    it('should set the emails value to be teh search term if emails is null', () => {
      component.emailForm.value.emails = null;
      component.emailSelect = <any>{searchTerm: "newemail@com" }
  
      component.onBlur(null);
    
      expect(component.emailForm.value.emails).toEqual(["newemail@com"]);
    });

  });
  
  describe('writeValue()', () => {
    it('should call setValue on the emailForm to the val passed in as an argument', () => {
      const setValueSpy = spyOn(component.emailForm, 'setValue').and.returnValue();

      component.writeValue({emails:["test@com", "existingValue@com"] })
    
      expect(setValueSpy).toHaveBeenCalledWith({emails:["test@com", "existingValue@com"] },{emitEvent: false});
    });
  });

  describe('registerOnChange()', () => {
    it('should call subscribe on the emailForm.valueChanges object passing in the suplied function argument', () => {
      const subscribeSpy = spyOn(component.emailForm.valueChanges, 'subscribe').and.returnValue(null);

      component.registerOnChange({test: "test"})
    
      expect(subscribeSpy).toHaveBeenCalledWith({test: "test"});
    });
  });

  describe('registerOnTouched()', () => {
    it('should set onTouched to the supplied function argument', () => {
      component.registerOnTouched({test: "test"})
    
      expect(component.onTouched).toEqual({test: "test"});
    });
  });

  describe('setDisabledState()', () => {
    it('should call disable on the emailForm if true is passed in as the argument', () => {
      const disableSpy = spyOn(component.emailForm, 'disable').and.returnValue(null);
      const enableSpy = spyOn(component.emailForm, 'enable').and.returnValue(null);

      component.setDisabledState(true);
    
      expect(disableSpy).toHaveBeenCalled();
      expect(enableSpy).not.toHaveBeenCalled();
    });

    it('should call enable on the emailForm if false is passed in as the argument', () => {
      const disableSpy = spyOn(component.emailForm, 'disable').and.returnValue(null);
      const enableSpy = spyOn(component.emailForm, 'enable').and.returnValue(null);

      component.setDisabledState(false);
    
      expect(disableSpy).not.toHaveBeenCalled();
      expect(enableSpy).toHaveBeenCalled();
    });

    it('should call enable on the emailForm if null is passed in as the argument', () => {
      const disableSpy = spyOn(component.emailForm, 'disable').and.returnValue(null);
      const enableSpy = spyOn(component.emailForm, 'enable').and.returnValue(null);

      component.setDisabledState(null);
    
      expect(disableSpy).not.toHaveBeenCalled();
      expect(enableSpy).toHaveBeenCalled();
    });
  });

  describe('validate()', () => {
    it('should return null is the form is valid', () => {
      component.emailForm = <any>{
        valid: true
      }

      const returnValue = component.validate(null);
    
      expect(returnValue).toBe(null);
    });

    it('should return a validator error is the form is not valid', () => {
      component.emailForm = <any>{
        valid: false
      }

      const returnValue = component.validate(null);
    
      expect(returnValue).toEqual({ invalidEmail: {valid: false, message: "Invalid Email"}});
    });
  });


});
