import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AssemblyTakeoffService } from './assembly-takeoff.service';
import {
  AssemblyItem,
  AssemblyPriceLabor,
  UpdateAssemblyLineItemRequest,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('AssemblyTakeoffService', () => {
  var httpTestingController: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AssemblyTakeoffService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    const service: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
    expect(service).toBeTruthy();
  });

  describe('getAssembly', () => {
    it('should get the AssemblyView based on the estimateId and lineId', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject.getAssembly('estimate-id', 'line-id').subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = estimateLineItemURI + '/v1/estimate-id/assemblies/line-id';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush({
        header: {
          id: 'line-id',
          estimateId: 'estimate-id',
          itemId: 'assembly-id',
          catalog: 'catalog',
          description: 'description',
          assemblyType: AssemblyType.Count,
          measureType: ItemMeasureType.Count,
        },
        components: [],
      });
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('getAssemblyDefinition', () => {
    it('should get the assembly definition for the given estimate and item', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject.getAssemblyDefinition('estimate-id', 'item-id').subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = estimateLineItemURI + '/v1/estimate-id/assemblies/definitions/item-id';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush({ itemId: 'item-id', components: [] });
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor', () => {
    it('should make an API version 2.0 request to calculate price/labor information with the specified assembly line item details', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: any;
      const assemblyItem = {
        unitPrice: 1,
        netPrice: 1,
        discountMultiplier: 1,
        laborHours: 2,
        measureType: null,
        frequency: 1,
        quantity: 1,
        calculationBase: CalculationBaseType.Count,
        priceQuantity: 0,
        laborQuantity: 0,
        totalQuantity: 1,
      } as AssemblyItem;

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
            netPrice: assemblyItem.netPrice,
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

      const expectedResult = <AssemblyPriceLabor>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();
    });

    it('should default assembly item properties to 0', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      let resultResponse: any;
      subject
        .calculateLengthCountAssemblyPriceLabor(1, 2, [
          {
            discountMultiplier: undefined,
            unitPrice: undefined,
            netPrice: undefined,
            laborHours: undefined,
            measureType: null,
            calculationBase: null,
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

      expect(request.request.method).toEqual('POST');
    });

    [
      { inputValue: null, expected: 1 },
      { inputValue: 2, expected: 2 },
      { inputValue: undefined, expected: 1 },
    ].forEach((testCase) => {
      it(`should set discountMultiplier to ${testCase.expected} if the value is ${testCase.inputValue}`, () => {
        const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        let resultResponse: AssemblyPriceLabor;
        subject
          .calculateLengthCountAssemblyPriceLabor(1, 2, [
            {
              unitPrice: 4,
              discountMultiplier: testCase.inputValue,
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
        expect(request.request.body.assemblyContents[0].discountMultiplier).toEqual(testCase.expected);
        expect(request.request.method).toEqual('POST');
      });
    });
  });

  describe('assemblyItemExists', () => {
    it('should check for duplicate assembly item description', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject.assemblyItemExists('estimate-id', 'item-description').subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl =
        estimateLineItemURI +
        '/v2/assemblylineitem/records/exists?estimateId=estimate-id&itemDescription=item-description';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });

    it('should check for duplicate assembly item description', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject
        .assemblyItemExists('estimate-id', 'item-description', 'original-item-id')
        .subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl =
        estimateLineItemURI +
        '/v2/assemblylineitem/records/exists?estimateId=estimate-id&itemDescription=item-description&originalItemId=original-item-id';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });

    it('should check for duplicate assembly item description with no originalId parameter if none sent', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);

      let emittedResult = null;
      subject.assemblyItemExists('estimate-id', 'item-description').subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl =
        estimateLineItemURI +
        '/v2/assemblylineitem/records/exists?estimateId=estimate-id&itemDescription=item-description';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('updateAssemblyLineItem', () => {
    var updateEndpointUrl;
    beforeEach(() => {
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      updateEndpointUrl = `${estimateLineItemURI}/v2/assemblylineitem/update`;
    });

    it('should make a request to update the specified assembly line item details', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const updateRequest: UpdateAssemblyLineItemRequest = {
        componentUpdates: [],
        lineItemId: 'line-item-id',
        estimateId: 'estimate-id',
        deletedComponentIds: ['deleted-component-id'],
        newComponents: [],
        headerUpdate: {
          description: 'Updated Description',
          count: 10,
          length: 20,
          wbsUpdates: {},
        },
      };

      // Act
      subject.updateAssemblyTakeoff(updateRequest).subscribe();

      const request = httpTestingController.expectOne(updateEndpointUrl);
      request.flush({});

      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(updateRequest);
    });

    it('should propagate request success response', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const updateRequest: UpdateAssemblyLineItemRequest = {
        componentUpdates: [],
        lineItemId: 'line-item-id',
        estimateId: 'estimate-id',
        deletedComponentIds: [],
        newComponents: [],
        headerUpdate: {},
      };

      let resultResponse: any;
      subject.updateAssemblyTakeoff(updateRequest).subscribe((result) => (resultResponse = result));

      const request = httpTestingController.expectOne(updateEndpointUrl);
      const expectedResult = { id: 'new-line-id' };
      request.flush(expectedResult);

      expect(resultResponse).toEqual(expectedResult);
    });

    it('should propagate request error response', () => {
      const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
      const updateRequest: UpdateAssemblyLineItemRequest = {
        componentUpdates: [],
        lineItemId: 'line-item-id',
        estimateId: 'estimate-id',
        deletedComponentIds: [],
        newComponents: [],
        headerUpdate: {},
      };

      let resultError: any;
      subject.updateAssemblyTakeoff(updateRequest).subscribe({
        next: () => fail('Should have failed with 500 error'),
        error: (error) => (resultError = error),
      });

      const request = httpTestingController.expectOne(updateEndpointUrl);
      request.flush({ message: 'error' }, { status: 403, statusText: 'Forbidden' });

      expect(resultError).toBeDefined();
      expect(resultError.status).toBe(403);
    });
  });
});
