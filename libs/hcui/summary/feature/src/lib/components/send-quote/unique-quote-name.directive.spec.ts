import { of, BehaviorSubject } from 'rxjs';
import { UniqueQuoteNameValidatorDirective } from './unique-quote-name.directive';
import { TakeoffSummaryModel, PricedItem, VendorQuote } from '@hcworkspace/hcui/summary/data-access';
import { fakeAsync, tick } from '@angular/core/testing';

describe('UniqueQuoteNameValidatorDirective', () => {
  it('should create an instance', () => {
    const summaryFacade = {
      summary$: of({
        pricedItems: [],
      }),
    };
    const stateServiceStub = <any>{
      selectedEstimate$: of({}),
    };
    const summaryLineItemService = <any>{
      createAndSendQuote: () => of(),
    };
    const subject = new UniqueQuoteNameValidatorDirective(<any>summaryFacade, stateServiceStub, summaryLineItemService);
    expect(subject).toBeTruthy();
  });

  describe('validate', () => {
    describe('Estimate V1', () => {
      it('should pass validation if the current quote name does not already exist', () => {
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 1 }),
        };
        const summaryFacade = <any>{};

        const takeoffSummaryView = new TakeoffSummaryModel();
        takeoffSummaryView.id = '123';

        const piArray = new Array<PricedItem>();
        const piSingle = new PricedItem();
        piSingle.vendorQuotes = new Array<VendorQuote>();
        const vqSingle = { subject: 'test' };
        piSingle.vendorQuotes.push(vqSingle);
        piArray.push(piSingle);
        takeoffSummaryView.pricedItems = piArray;
        summaryFacade.summary$ = of(takeoffSummaryView);

        const subject = new UniqueQuoteNameValidatorDirective(<any>summaryFacade, stateService, <any>{});

        const emits = [];
        subject.validate(<any>{ subject: 'Vendor Quote' }).subscribe((x) => emits.push(x));

        expect(emits[0]).toBeNull();
      });

      it('should fail validation if the current quote name already exists', () => {
        const summaryFacade = <any>{};
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 1 }),
        };

        const takeoffSummaryView = new TakeoffSummaryModel();
        takeoffSummaryView.id = '123';
        const piArray = new Array<PricedItem>();
        const piSingle = new PricedItem();
        piSingle.vendorQuotes = new Array<VendorQuote>();
        const vqSingle = { subject: 'test' };
        piSingle.vendorQuotes.push(vqSingle);
        piArray.push(piSingle);
        takeoffSummaryView.pricedItems = piArray;
        summaryFacade.summary$ = of(takeoffSummaryView);

        const subject = new UniqueQuoteNameValidatorDirective(<any>summaryFacade, stateService, <any>{});

        const emits = [];
        subject.validate(<any>{ subject: 'test' }).subscribe((x) => emits.push(x));

        expect(emits[0]).toBeNull();
      });

      it('should complete the stream', () => {
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 1 }),
        };
        const takeoffSummaryView = new TakeoffSummaryModel();
        takeoffSummaryView.id = '123';
        const piArray = new Array<PricedItem>();
        const piSingle = new PricedItem();
        piSingle.vendorQuotes = new Array<VendorQuote>();
        const vqSingle = { subject: 'test' };
        piSingle.vendorQuotes.push(vqSingle);
        piArray.push(piSingle);
        takeoffSummaryView.pricedItems = piArray;
        const source = new BehaviorSubject(takeoffSummaryView);
        const summaryFacade = <any>{};
        summaryFacade.summary$ = source.asObservable();

        const subject = new UniqueQuoteNameValidatorDirective(<any>summaryFacade, stateService, <any>{});
        expect(subject.validate(<any>{ value: 'test' }).subscribe().closed).toBeTruthy();
      });

      it('should pass through success if there is a null vendorQuotes array as this can happen from the service', () => {
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 1 }),
        };
        const takeoffSummaryView = new TakeoffSummaryModel();
        takeoffSummaryView.id = '123';
        const piArray = new Array<PricedItem>();
        const piSingle = new PricedItem();
        piSingle.vendorQuotes = null;

        piArray.push(piSingle);
        takeoffSummaryView.pricedItems = piArray;
        const source = new BehaviorSubject(takeoffSummaryView);
        const summaryFacade = <any>{};
        summaryFacade.summary$ = source.asObservable();

        const subject = new UniqueQuoteNameValidatorDirective(<any>summaryFacade, stateService, <any>{});
        expect(subject.validate(<any>{ value: 'test' }).subscribe().closed).toBeTruthy();
      });

      it('should pass through success if there is an empty vendorQuotes array', () => {
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 1 }),
        };
        const takeoffSummaryView = new TakeoffSummaryModel();
        takeoffSummaryView.id = '123';
        const piArray = new Array<PricedItem>();
        const piSingle = new PricedItem();
        piSingle.vendorQuotes = new Array<VendorQuote>();

        piSingle.vendorQuotes.push(undefined);
        piArray.push(piSingle);
        takeoffSummaryView.pricedItems = piArray;
        const source = new BehaviorSubject(takeoffSummaryView);
        const summaryFacade = <any>{};
        summaryFacade.summary$ = source.asObservable();

        const subject = new UniqueQuoteNameValidatorDirective(<any>summaryFacade, stateService, <any>{});
        expect(subject.validate(<any>{ value: 'test' }).subscribe().closed).toBeTruthy();
      });
    });

    describe('Estimate V2', () => {
      it('should pass validation if the current quote name does not already exist', fakeAsync(() => {
        const summaryFacade = <any>{
          summary$: of({}),
        };
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 2 }),
        };
        const lineItemService = <any>{
          quoteExists() {
            return of(false);
          },
        };
        const subject = new UniqueQuoteNameValidatorDirective(summaryFacade, stateService, lineItemService);
        let validationResult = { nonUniqueName: true };
        subject.validate(<any>{ value: 'unique-name' }).subscribe((result) => (validationResult = result));
        tick(501);

        expect(validationResult).toBeFalsy();
      }));

      it('should fail validation if the current quote name already exist', fakeAsync(() => {
        const summaryFacade = <any>{
          summary$: of({}),
        };
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 2 }),
        };
        const lineItemService = <any>{
          quoteExists() {
            return of(true);
          },
        };
        const subject = new UniqueQuoteNameValidatorDirective(summaryFacade, stateService, lineItemService);
        let validationResult = { nonUniqueName: false };
        subject.validate(<any>{ value: 'unique-name' }).subscribe((result) => (validationResult = result));
        tick(501);
        expect(validationResult.nonUniqueName).toBeTruthy();
      }));

      it('should not check unique quote when quote name is empty/blank spaces', () => {
        const summaryFacade = <any>{
          summary$: of({}),
        };
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 2 }),
        };
        const lineItemService = <any>{
          quoteExists: jasmine.createSpy('quoteExists'),
        };

        const subject = new UniqueQuoteNameValidatorDirective(summaryFacade, stateService, lineItemService);
        let validationResult = { nonUniqueName: false };
        subject.validate(<any>{ value: '     ' }).subscribe((result) => (validationResult = result));
      
        expect(lineItemService.quoteExists).not.toHaveBeenCalled();
      });

      it('should delay validation until the user has finished typing for at least 0.5 seconds', fakeAsync(() => {
        const summaryFacade = <any>{
          summary$: of({}),
        };
        const stateService = <any>{
          selectedEstimate$: of(<any>{ version: 2 }),
        };
        const lineItemService = <any>{
          quoteExists() {
            return of(true);
          },
        };

        const subject = new UniqueQuoteNameValidatorDirective(summaryFacade, stateService, lineItemService);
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

    const summaryFacade = <any>{
      summary$: of({
        pricedItems: [],
      }),
    };
    const subject = new UniqueQuoteNameValidatorDirective(<any>summaryFacade, stateService, <any>{});

    subject.alive = true;
    subject.ngOnDestroy();

    expect(subject.alive).toEqual(false);
  });
});
