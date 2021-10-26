import { Component, DebugElement } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { using } from 'jasmine-test-cases';
import { TwoDigitDecimalNumberDirective } from './two-digit-decimal-number.directive';


describe('TwoDigitDecimalNumberDirective', () => {

  const elementRef = {
    nativeElement:{
      value:"",
      selectionStart:0
    }
  };

  it('should create an instance', () => {
    const subject = new TwoDigitDecimalNumberDirective(elementRef);

    expect(subject).toBeTruthy();
  });

  describe('onKeyDown', () => {
    using
     .cases(['Backspace'], ['Tab'], ['End'], ['Home'], ['ArrowLeft'], ['ArrowRight'], ['Del'], ['Delete'])
      .it('should allow for special keys to be pressed', (specialKey) => {
        const subject = new TwoDigitDecimalNumberDirective(elementRef);
        const event = {
          preventDefault(){},
          key: specialKey
        }
        spyOn(event, 'preventDefault');

        subject.onKeyDown(<any>event);

        expect(event.preventDefault).not.toHaveBeenCalled();
      });

    using
    .cases(['r'], ['z'], ['s'], ['q'], ['/'], ['*'], ['@'], ['~'], [' '],['{'])
    .it('should not allow letters and other non special characters ', (key) => {
      const subject = new TwoDigitDecimalNumberDirective(elementRef);
      const event = {
        preventDefault(){},
        key: key
      }
      spyOn(event, 'preventDefault');

      subject.onKeyDown(<any>event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    using
    .cases(['0'], ['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'],['9'])
    .it('should allow numbers', (number) => {
      elementRef.nativeElement.value = "";
      const subject = new TwoDigitDecimalNumberDirective(elementRef);
      const event = {
        preventDefault(){},
        key: number
      }
      spyOn(event, 'preventDefault');

      subject.onKeyDown(<any>event);

      expect(event.preventDefault).not.toHaveBeenCalled();
    });

    it('should only allow one decimal point', () => {
      elementRef.nativeElement.value = "1.";
      const subject = new TwoDigitDecimalNumberDirective(elementRef);
      const event = {
        preventDefault(){},
        key: "."
      }
      spyOn(event, 'preventDefault');

      subject.onKeyDown(<any>event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should not allow any numbers after 2 decimal places', () => {
      elementRef.nativeElement.value = "1.56";
      elementRef.nativeElement.selectionStart = 3;
      const subject = new TwoDigitDecimalNumberDirective(elementRef);
      const event = {
        preventDefault(){},
        key: "1"
      }
      spyOn(event, 'preventDefault');

      subject.onKeyDown(<any>event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should only allow one comma instead of unlimited commas', () => {
      elementRef.nativeElement.value = "1,";
      const subject = new TwoDigitDecimalNumberDirective(elementRef);
      const event = {
        preventDefault(){},
        key: ","
      }
      spyOn(event, 'preventDefault');

      subject.onKeyDown(<any>event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should not allow any numbers after entering 2 numbers after one single comma ', () => {
      elementRef.nativeElement.value = "1,56";
      elementRef.nativeElement.selectionStart = 3;
      const subject = new TwoDigitDecimalNumberDirective(elementRef);
      const event = {
        preventDefault(){},
        key: "1"
      }
      spyOn(event, 'preventDefault');

      subject.onKeyDown(<any>event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should allow a negative number if the allowNegativeNumbers property is set to true', () => {
      elementRef.nativeElement.value = "";
      const subject = new TwoDigitDecimalNumberDirective(elementRef);
      subject.allowNegativeValues = "true";
      const event = {
        preventDefault(){},
        key: "-"
      }
      spyOn(event, 'preventDefault');

      subject.onKeyDown(<any>event);

      expect(event.preventDefault).not.toHaveBeenCalled();
    });

    it('should not allow a negative number if the allowNegativeNumbers property is set to false', () => {
      elementRef.nativeElement.value = "";
      const subject = new TwoDigitDecimalNumberDirective(elementRef);
      subject.allowNegativeValues = "false";
      const event = {
        preventDefault(){},
        key: "-"
      }
      spyOn(event, 'preventDefault');

      subject.onKeyDown(<any>event);

      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should only allow a - at the start', () => {
      elementRef.nativeElement.value = "-15";
      const subject = new TwoDigitDecimalNumberDirective(elementRef);
      subject.allowNegativeValues = "true";
      const event = {
        preventDefault(){},
        key: "-"
      }
      spyOn(event, 'preventDefault');

      subject.onKeyDown(<any>event);

      expect(event.preventDefault).toHaveBeenCalled();
    });
  });
});

 