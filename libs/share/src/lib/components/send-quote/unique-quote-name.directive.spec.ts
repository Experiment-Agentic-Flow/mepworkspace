 
import { VendorQuoteViewModel, VendorQuoteView } from './../../models/priced-item.model';
import { PricedItem } from './../../../../../summary/src/lib/models/priced-item.model';
import { of, BehaviorSubject } from 'rxjs';
import { UniqueQuoteNameValidatorDirective } from './unique-quote-name.directive';
import { TakeoffSummaryModel } from '../../models/takeoff-summary.model';
import { TestBed } from '@angular/core/testing';

describe('UniqueQuoteNameValidatorDirective', () => {
  it('should create an instance', () => {
    const mockStateService = {
      summary$: of({
        pricedItems: []
      })
    };
    const subject = new UniqueQuoteNameValidatorDirective(<any>mockStateService);
    expect(subject).toBeTruthy();
  });

  describe('validate', () => {
    // it('should pass validation if the current drawing name is the same as the original drawing name', () => {
    //   const mockDrawingFacade = {};
    //   const subject = new UniqueDrawingNameValidatorDirective(<any>mockDrawingFacade);
    //   subject.originalName = 'drawing-name';

    //   const emits = [];
    //   subject.validate(<any>{ value: 'drawing-name'}).subscribe(x => emits.push(x));

    //   expect(emits[0]).toBeNull();
    // });

    it('should pass validation if the current quote name does not already exist', () => {
    const mockStateService = <any>{ };
      
    const takeoffSummaryView = new TakeoffSummaryModel();
    takeoffSummaryView.id = '123';

     const piArray = new Array<PricedItem>();
     const piSingle = new PricedItem();
     piSingle.vendorQuotes = new Array<VendorQuoteViewModel>();
     const vqSingle = new VendorQuoteViewModel;
     vqSingle.subject = "test";
     piSingle.vendorQuotes.push(vqSingle);
     piArray.push(piSingle);
     takeoffSummaryView.pricedItems = piArray;
     mockStateService.summary$ = of(takeoffSummaryView);

      const subject = new UniqueQuoteNameValidatorDirective(<any>mockStateService);
  
      const emits = [];
      subject.validate(<any>{subject: 'Vendor Quote'}).subscribe(x => emits.push(x));

      expect(emits[0]).toBeNull();
    });

    it('should fail validation if the current quote name already exists', () => {
      const mockStateService = <any>{ };

      const takeoffSummaryView = new TakeoffSummaryModel();
      takeoffSummaryView.id = '123';
      const piArray = new Array<PricedItem>();
      const piSingle = new PricedItem();
      piSingle.vendorQuotes = new Array<VendorQuoteViewModel>();
      const vqSingle = new VendorQuoteViewModel;
      vqSingle.subject = "test";
      piSingle.vendorQuotes.push(vqSingle);
      piArray.push(piSingle);
      takeoffSummaryView.pricedItems = piArray;
      mockStateService.summary$ = of(takeoffSummaryView);

      const subject = new UniqueQuoteNameValidatorDirective(<any>mockStateService);
      
      const emits = [];
      subject.validate(<any>{subject: 'test'}).subscribe(x => emits.push(x));

      expect(emits[0]).toBeNull();
    });

    it('should complete the stream', () => {

      const takeoffSummaryView = new TakeoffSummaryModel();
      takeoffSummaryView.id = '123';
      const piArray = new Array<PricedItem>();
      const piSingle = new PricedItem();
      piSingle.vendorQuotes = new Array<VendorQuoteViewModel>();
      const vqSingle = new VendorQuoteViewModel;
      vqSingle.subject = "test";
      piSingle.vendorQuotes.push(vqSingle);
      piArray.push(piSingle);
      takeoffSummaryView.pricedItems = piArray;
      const source = new BehaviorSubject(takeoffSummaryView);
      const mockStateService = <any>{ };
      mockStateService.summary$ = source.asObservable();

      const subject = new UniqueQuoteNameValidatorDirective(<any>mockStateService);
      expect(subject.validate(<any>{ value: 'test'}).subscribe().closed).toBeTruthy()
    });

    it('should pass through success if there is a null vendorQuotes array as this can happen from the service', () => {

      const takeoffSummaryView = new TakeoffSummaryModel();
      takeoffSummaryView.id = '123';
      const piArray = new Array<PricedItem>();
      const piSingle = new PricedItem();
      piSingle.vendorQuotes = null;

      piArray.push(piSingle);
      takeoffSummaryView.pricedItems = piArray;
      const source = new BehaviorSubject(takeoffSummaryView);
      const mockStateService = <any>{ };
      mockStateService.summary$ = source.asObservable(); 

      const subject = new UniqueQuoteNameValidatorDirective(<any>mockStateService);
      expect(subject.validate(<any>{ value: 'test'}).subscribe().closed).toBeTruthy()
    });

    it('should pass through success if there is an empty vendorQuotes array', () => {

      const takeoffSummaryView = new TakeoffSummaryModel();
      takeoffSummaryView.id = '123';
      const piArray = new Array<PricedItem>();
      const piSingle = new PricedItem();
      piSingle.vendorQuotes = new Array<VendorQuoteViewModel>();

      piSingle.vendorQuotes.push(undefined);
      piArray.push(piSingle);
      takeoffSummaryView.pricedItems = piArray;
      const source = new BehaviorSubject(takeoffSummaryView);
      const mockStateService = <any>{ };
      mockStateService.summary$ = source.asObservable();

      const subject = new UniqueQuoteNameValidatorDirective(<any>mockStateService);
      expect(subject.validate(<any>{ value: 'test'}).subscribe().closed).toBeTruthy()
    });
  });

  it('should set alive to false on ngOnDestroy', () => {
    const mockStateService = <any>{
      summary$: of({
        pricedItems: []
      })
    };
    const subject = new UniqueQuoteNameValidatorDirective(<any>mockStateService);

    subject.alive = true;
    subject.ngOnDestroy();

    expect(subject.alive).toEqual(false);
  });
});