import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AssemblyTakeoffService } from './assembly-takeoff.service';
import { AssemblyTakeoffConfig } from '../config/assembly-takeoff.config';
import { AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model'
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('AssemblyTakeoffService', () => {
  beforeEach(() => {
    const configStub = {};
    const takeoffMeasureFacadeStub = {
      takeoffCountCleared: () => {},
      takeoffLengthCleared: () => {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblyTakeoffService,
        { provide: AssemblyTakeoffConfig, useFactory: () => configStub },
      ],
    });
  });

  it('should be created', () => {
    const service: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
    expect(service).toBeTruthy();
  });

  describe('editAssembly()', () => {
    it('should post the AssemblyLineItem to the replace endpoint', () => {
      const config = TestBed.inject(AssemblyTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const assembly: EstimateLineItem = <EstimateLineItem>{
        id: '55',
        isAssembly: true,
        assemblyCount: 1,
        assemblyLength: 10,
        children: [
          {
            discountMultiplier: 1,
            quantity: 2,
            unitPrice: 3,
            laborTotal: 5,
            measureType: ItemMeasureType.Count,
            assemblyLength: 0,
            assemblyCount: 1,
          },
          {
            discountMultiplier: 6,
            quantity: 7,
            unitPrice: 8,
            laborTotal: 10,
            measureType: ItemMeasureType.Length,
            assemblyLength: 10,
            assemblyCount: 0,
          },
        ],
      };
      subject.editAssembly(assembly).subscribe();

      const request = httpTestingController.expectOne(`${config.estimateLineItemURI}/assemblylineitem/replace`);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(assembly);
    });
  });

  describe('getAssemblyContents', () => {
    it('should get list of contents of the estimate assembly line item', () => {
      const config = TestBed.inject(AssemblyTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject.getAssemblyContents('estimate-id', 'item-id').subscribe((result) => (emittedResult = result));

      const expectedUrl =
        config.estimateLineItemURI +
        '/assemblylineitem/records/get-assembly-contents?estimateId=estimate-id&assemblyLineItemId=item-id';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush([]);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor', () => {
    it('should make an API version 2.0 request to calculate price/labor information with the specified assembly line item details', () => {
      const config = TestBed.inject(AssemblyTakeoffConfig);
      config.estimateLineItemURIV2 = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: any;
      subject
        .calculateLengthCountAssemblyPriceLabor(1, 2, [
          <any>{
            unitPrice: 1,
            laborHours: 2,
            measureType: null,
            priceQuantity: 0,
            laborQuantity: 0,
            totalQuantity: 1,
          },
        ])
        .subscribe((result) => (resultResponse = result));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/assemblylineitem/calculate-pricelabor'
      );
      const expectedResult = <any>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();

      expect(request.request.method).toEqual('POST');
    });

    it('should handle a zero quantity assembly by returning an overall assembly price and labor of zero', () => {
      const config = TestBed.inject(AssemblyTakeoffConfig);
      config.estimateLineItemURIV2 = 'http://estimatelineitem.service';

      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: AssemblyPriceLabor;
      subject
        .calculateLengthCountAssemblyPriceLabor(0, 0, [
          <any>{
            unitPrice: 1,
            laborHours: 2,
            measureType: null,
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
      const config = TestBed.inject(AssemblyTakeoffConfig);
      config.estimateLineItemURIV2 = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: any;
      subject
        .calculateLengthCountAssemblyPriceLabor(1, 2, [
          <any>{
            unitPrice: undefined,
            laborHours: undefined,
            measureType: null,
            priceQuantity: undefined,
            laborQuantity: undefined,
            totalQuantity: undefined,
          },
        ])
        .subscribe((result) => (resultResponse = result));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/assemblylineitem/calculate-pricelabor'
      );
      const expectedResult = <any>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();

      expect(request.request.method).toEqual('POST');
    });
  });

  describe('assemblyItemExists', () => {
    it('should check for duplicate assembly item description', () => {
      const config = TestBed.inject(AssemblyTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject.assemblyItemExists('estimate-id', 'item-description').subscribe((result) => (emittedResult = result));

      const expectedUrl =
        config.estimateLineItemURI +
        '/assemblylineitem/records/exists?estimateId=estimate-id&itemDescription=item-description';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });
});
