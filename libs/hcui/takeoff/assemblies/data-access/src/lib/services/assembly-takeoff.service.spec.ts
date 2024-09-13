import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AssemblyTakeoffService } from './assembly-takeoff.service';
import { AssemblyItem, AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { DiscountOrigin, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';

describe('AssemblyTakeoffService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblyTakeoffService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
      ],
    });
  });

  it('should be created', () => {
    const service: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
    expect(service).toBeTruthy();
  });

  describe('getAssemblyContents', () => {
    it('should get list of contents of the estimate assembly line item', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject.getAssemblyContents('estimate-id', 'item-id').subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl =
        estimateLineItemURI +
        '/assemblylineitem/records/get-assembly-contents?estimateId=estimate-id&assemblyLineItemId=item-id';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush([]);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor', () => {
    it('should make an API version 2.0 request to calculate price/labor information with the specified assembly line item details', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: any;
      const assemblyItem: any = {
        unitPrice: 1,
        laborHours: 2,
        measureType: null,
        assemblyProperties: {
          itemFrequency: 1,
          itemQuantity: 1,
          calculationBase: CalculationBaseType.Count,
        },
        priceQuantity: 0,
        laborQuantity: 0,
        totalQuantity: 1,
      };

      subject
        .calculateLengthCountAssemblyPriceLabor(1, 2, [assemblyItem])
        .subscribe((result) => (resultResponse = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/assemblylineitem/calculate-pricelabor`
      );
      const expectedRequestModel = {
        assemblyLength: 1,
        assemblyCount: 2,
        assemblyContents: [
          {
            discountMultiplier: 1,
            quantity: assemblyItem.totalQuantity,
            unitPrice: assemblyItem.unitPrice,
            labor: assemblyItem.laborHours,
            measureType: assemblyItem.measureType,
            priceQuantity: assemblyItem.priceQuantity,
            laborQuantity: assemblyItem.laborQuantity,
            assemblyProperties: {
              itemFrequency: assemblyItem.frequency,
              itemQuantity: assemblyItem.quantity,
              calculationBase: assemblyItem.calculationBase,
            },
          },
        ],
      };
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(expectedRequestModel);

      const expectedResult = <any>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();
    });

    it('should handle a zero quantity assembly by returning an overall assembly price and labor of zero', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: AssemblyPriceLabor;
      subject
        .calculateLengthCountAssemblyPriceLabor(0, 0, [
          <any>{
            unitPrice: 1,
            laborHours: 2,
            measureType: null,
            assemblyProperties: {
              calculationBase: null,
            },
            priceQuantity: 0,
            laborQuantity: 0,
            totalQuantity: 1,
          },
        ])
        .subscribe((result) => (resultResponse = result));

      expect(resultResponse.unitLabor).toEqual(0);
      expect(resultResponse.unitPrice).toEqual(0);
      expect(resultResponse.totalLabor).toEqual(0);
      expect(resultResponse.totalPrice).toEqual(0);
    });

    it('should default assembly item properties to 0', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: any;
      subject
        .calculateLengthCountAssemblyPriceLabor(1, 2, [
          <any>{
            unitPrice: undefined,
            laborHours: undefined,
            measureType: null,
            assemblyProperties: {
              calculationBase: null,
            },
            priceQuantity: undefined,
            laborQuantity: undefined,
            totalQuantity: undefined,
          },
        ])
        .subscribe((result) => (resultResponse = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/assemblylineitem/calculate-pricelabor`
      );
      const expectedResult = <any>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();

      expect(request.request.method).toEqual('POST');
    });

    it('should set unitPrice to netPrice if the price is company defined', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: AssemblyPriceLabor;
      subject
        .calculateLengthCountAssemblyPriceLabor(1, 2, [
          {
            netPrice: 4,
            priceOrigin: PriceOrigin.CompanyDefined,
            laborHours: undefined,
            measureType: null,
            priceQuantity: undefined,
            laborQuantity: undefined,
            totalQuantity: undefined,
          },
        ] as AssemblyItem[])
        .subscribe((result) => (resultResponse = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/assemblylineitem/calculate-pricelabor`
      );
      const expectedResult = <AssemblyPriceLabor>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();
      expect(request.request.body.assemblyContents[0].unitPrice).toEqual(4);

      expect(request.request.method).toEqual('POST');
    });

    it('should set unitPrice to unitPrice if the price is not company defined', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: AssemblyPriceLabor;
      subject
        .calculateLengthCountAssemblyPriceLabor(1, 2, [
          {
            unitPrice: 4,
            priceOrigin: undefined,
            laborHours: undefined,
            measureType: null,
            priceQuantity: undefined,
            laborQuantity: undefined,
            totalQuantity: undefined,
          },
        ] as AssemblyItem[])
        .subscribe((result) => (resultResponse = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/assemblylineitem/calculate-pricelabor`
      );
      const expectedResult = <AssemblyPriceLabor>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();
      expect(request.request.body.assemblyContents[0].unitPrice).toEqual(4);

      expect(request.request.method).toEqual('POST');
    });

    it('should set discountMultiplier to user discountMultiplier if the discountMultiplier is company defined and has value', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: AssemblyPriceLabor;
      subject
        .calculateLengthCountAssemblyPriceLabor(1, 2, [
          {
            unitPrice: 4,
            discountMultiplier :2,
            discountOrigin: DiscountOrigin.CompanyDefined,
            laborHours: undefined,
            measureType: null,
            priceQuantity: undefined,
            laborQuantity: undefined,
            totalQuantity: undefined,
          },
        ] as AssemblyItem[])
        .subscribe((result) => (resultResponse = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/assemblylineitem/calculate-pricelabor`
      );
      const expectedResult = <AssemblyPriceLabor>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();
      expect(request.request.body.assemblyContents[0].discountMultiplier).toEqual(2);
      expect(request.request.method).toEqual('POST');
    });

    it('should set discountMultiplier to 1 if the discountMultiplier is company defined and value is undefined', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: AssemblyPriceLabor;
      subject
        .calculateLengthCountAssemblyPriceLabor(1, 2, [
          {
            unitPrice: 4,
            discountOrigin: DiscountOrigin.CompanyDefined,
            laborHours: undefined,
            measureType: null,
            priceQuantity: undefined,
            laborQuantity: undefined,
            totalQuantity: undefined,
          },
        ] as AssemblyItem[])
        .subscribe((result) => (resultResponse = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/assemblylineitem/calculate-pricelabor`
      );
      const expectedResult = <AssemblyPriceLabor>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();
      expect(request.request.body.assemblyContents[0].discountMultiplier).toEqual(1);
      expect(request.request.method).toEqual('POST');
    });
  });

  describe('assemblyItemExists', () => {
    it('should check for duplicate assembly item description', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject.assemblyItemExists('estimate-id', 'item-description').subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl =
        estimateLineItemURI +
        '/assemblylineitem/records/exists?estimateId=estimate-id&itemDescription=item-description';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });

    it('should check for duplicate assembly item description', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject
        .assemblyItemExists('estimate-id', 'item-description', 'original-item-id')
        .subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl =
        estimateLineItemURI +
        '/assemblylineitem/records/exists?estimateId=estimate-id&itemDescription=item-description&originalItemId=original-item-id';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });

    it('should check for duplicate assembly item description with no originalId parameter if none sent', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject.assemblyItemExists('estimate-id', 'item-description').subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl =
        estimateLineItemURI +
        '/assemblylineitem/records/exists?estimateId=estimate-id&itemDescription=item-description';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });
});
