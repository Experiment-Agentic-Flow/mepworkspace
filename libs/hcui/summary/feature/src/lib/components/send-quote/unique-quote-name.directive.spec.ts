import { of } from 'rxjs';
import { UniqueQuoteNameValidatorDirective } from './unique-quote-name.directive';
import { fakeAsync, tick } from '@angular/core/testing';

describe('UniqueQuoteNameValidatorDirective', () => {
  it('should create an instance', () => {
    const stateServiceStub = <any>{
      selectedEstimate$: of({}),
    };
    const summaryLineItemService = <any>{
      createAndSendQuote: () => of(),
    };
    const subject = new UniqueQuoteNameValidatorDirective(stateServiceStub, summaryLineItemService);
    expect(subject).toBeTruthy();
  });

  describe('validate', () => {
    describe('Estimate V2', () => {
      it('should pass validation if the current quote name does not already exist', fakeAsync(() => {
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 2 }),
        };
        const lineItemService = <any>{
          quoteExists() {
            return of(false);
          },
        };
        const subject = new UniqueQuoteNameValidatorDirective(stateService, lineItemService);
        let validationResult = { nonUniqueName: true };
        subject.validate(<any>{ value: 'unique-name' }).subscribe((result) => (validationResult = result));
        tick(501);

        expect(validationResult).toBeFalsy();
      }));

      it('should fail validation if the current quote name already exist', fakeAsync(() => {
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 2 }),
        };
        const lineItemService = <any>{
          quoteExists() {
            return of(true);
          },
        };
        const subject = new UniqueQuoteNameValidatorDirective(stateService, lineItemService);
        let validationResult = { nonUniqueName: false };
        subject.validate(<any>{ value: 'unique-name' }).subscribe((result) => (validationResult = result));
        tick(501);
        expect(validationResult.nonUniqueName).toBeTruthy();
      }));

      it('should not check unique quote when quote name is empty/blank spaces', () => {
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 2 }),
        };
        const lineItemService = <any>{
          quoteExists: jasmine.createSpy('quoteExists'),
        };

        const subject = new UniqueQuoteNameValidatorDirective(stateService, lineItemService);
        let validationResult = { nonUniqueName: false };
        subject.validate(<any>{ value: '     ' }).subscribe((result) => (validationResult = result));
      
        expect(lineItemService.quoteExists).not.toHaveBeenCalled();
      });

      it('should delay validation until the user has finished typing for at least 0.5 seconds', fakeAsync(() => {
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 2 }),
        };
        const lineItemService = <any>{
          quoteExists() {
            return of(true);
          },
        };

        const subject = new UniqueQuoteNameValidatorDirective(stateService, lineItemService);
        subject.subjectParam = {};
        const emits = [];

        // Act
        subject.validate(<any>{ value: 'Vendor Quote' }).subscribe((value) => emits.push(value));
        tick(250);

        // Assert
        expect(emits.length).toEqual(0);
        tick(250);
        expect(emits.length).toEqual(1);
      }));
    });
  });

  it('should set alive to false on ngOnDestroy', () => {
    const stateService = <any>{
      selectedEstimate$: of(<any>{ version: 1 }),
    };

    const subject = new UniqueQuoteNameValidatorDirective(stateService, <any>{});

    subject.alive = true;
    subject.ngOnDestroy();

    expect(subject.alive).toEqual(false);
  });
});
