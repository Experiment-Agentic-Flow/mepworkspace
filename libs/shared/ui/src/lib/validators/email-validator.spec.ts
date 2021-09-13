import { FormControl } from "@angular/forms";
import { using } from 'jasmine-test-cases';
import { emailChipsValidator, hasValidEmail } from "./email-validator";

describe('EmailValidator', () => {
  describe('HasValidEmail', () => {
    it('should return false if email is invalid', () => {
      const returnValue = hasValidEmail("test");
      expect(returnValue).toEqual(false);
    });

    it('should return true if email is valid', () => {
      const returnValue = hasValidEmail("test@com");
        
      expect(returnValue).toEqual(true);
    });

    it('should return true if email is valid', () => {
      const returnValue = hasValidEmail("test@com");
    
      expect(returnValue).toEqual(true);
    });

    it('should return false if email is falsy', () => {
      const returnValue = hasValidEmail("");
      
      expect(returnValue).toEqual(false);
    });
  });

  describe('emailChipsValidator', () => {
    it('should return invalidChips error on control containing a contact with invalidEmail as chip', () => {
      const emails = ['email@email','michael.ralphan@myco@net'];
      const control = new FormControl(emails);
      const result = emailChipsValidator(control);
      expect(result).toEqual({ invalidChips: true });
    });

    using.cases([null], [[]], ['']).it('should return null on control having no value', (controlValue) => {
      const control = new FormControl(controlValue);
      const result = emailChipsValidator(control);
      expect(result).toEqual(null);
    });

    it('should return null on null input', () => {
        const result = emailChipsValidator(null);
      expect(result).toEqual(null);
    });
  });
});