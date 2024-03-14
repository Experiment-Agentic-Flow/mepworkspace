import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RecommendedItemsSearchService } from './recommended-items-search.service';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

const config: MyContentDataAccessConfig = <any>{};

describe('RecommendedItemsSearchService', () => {

  const stateService = MockService(StateService);


  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RecommendedItemsSearchService,
        { provide: StateService, useFactory: () => stateService },
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' }
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(RecommendedItemsSearchService);
    expect(subject).toBeTruthy();
  });

  describe('getAnnotationSourceNames()', () => {
    it('should return a sorted array of unlinked annotations by sourcename a- z and then count from state', () => {
      const mockAnotation1 = <any>{ id: 'abc123', sourceName: 'Duplex 456', annotations: [{ item: 1 }, { item: 2 }], estimateLineItemId: null };
      const mockAnotation2 = <any>{ id: 'abc456', sourceName: null, annotations: [{ item: 1 }], estimateLineItemId: undefined };
      const mockAnotation3 = <any>{ id: 'abc789', sourceName: undefined, annotations: [{ item: 1 }], estimateLineItemId: '' };
      const mockAnotation4 = <any>{ id: 'abc1011', sourceName: "", annotations: [{ item: 1 }, { item: 2 }, { item: 3 }, { item: 4 }], estimateLineItemId: null};
      const mockAnotation5 = <any>{ id: 'abc1213', sourceName: 'Triplex 789', annotations: [{ item: 1 }, { item: 2 }, { item: 3 }, { item: 4 }], estimateLineItemId: undefined};
      const mockAnotation6 = <any>{ id: 'abc1415', sourceName: 'Triplex 789', annotations: [{ item: 1 }, { item: 2 }, { item: 4 }], estimateLineItemId: ''};
      const mockAnotation7 = <any>{ id: 'abc1012', sourceName: "", annotations: [{ item: 1 }, { item: 2 }, { item: 3 }, { item: 4 }], estimateLineItemId: '123' };
      const mockAnotation8 = <any>{ id: 'abc1213', sourceName: 'Triplex 789', annotations: [{ item: 1 }, { item: 2 }, { item: 3 }, { item: 4 }], estimateLineItemId: '567'};
      const mockAnotation9 = <any>{ id: 'abc1416', sourceName: 'Triplex 789', annotations: [{ item: 1 }, { item: 2 }, { item: 4 }], estimateLineItemId: '8910'  };

      const mockAnnotationList = [
        mockAnotation7, mockAnotation8, mockAnotation9,
        mockAnotation5, mockAnotation2, mockAnotation3,
        mockAnotation6, mockAnotation4, mockAnotation1
      ];

      const stateService = TestBed.inject(StateService);
      stateService.annotationGroups$ = of(mockAnnotationList);


      const subject = TestBed.inject(RecommendedItemsSearchService);
      let emits = [];

      subject.getAnnotationSourceNames().subscribe((results) => (emits = results));

      expect(emits).toEqual([
        {
          annotationGroupId: 'abc123',
          sourceName: 'Duplex 456',
          count: 2,
        },
        {
          annotationGroupId: 'abc1415',
          sourceName: 'Triplex 789',
          count: 3,
        },
        {
          annotationGroupId: 'abc1213',
          sourceName: 'Triplex 789',
          count: 4,
        },
      ]);
    });
  });

  describe('getRecommendedTakeoffItems', () => {
    it('should return a list of recommended estimate line items', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(RecommendedItemsSearchService);
      let emittedResult = null;

      subject.getRecommendedTakeoffItems('estId1', 'Test source', "ag123456").subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = `${estimateLineItemURI}/v2/estimatelineitem/records/items-by-annotationsourcename?sourceName=Test source&estimateId=estId1`;

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush([
        {
          id: "123456",
          itemId: "654321",
          catalog: Catalog.ItemLibrary,
          itemDescription: "Recommended Item description",
          manufacturer: "ELEC Ltd",
          catalogNumber: "CAT_123",
          itemType: "test type",
          sizeString: "3x4x5",
          estimateId: "123",
          measureType: "count",
          unitPrice: 12,
          priceQuantity: 50,
          labor: 4,
          laborQuantity: 10,
        },
      ]);
      expect(emittedResult).toEqual(
        [
          {
            id: "123456",
            itemId: "654321",
            catalog: Catalog.ItemLibrary,
            sortOrder: 1,
            itemDescription: "Recommended Item description",
            manufacturer: "ELEC Ltd",
            catalogNumber: "CAT_123",
            itemType: "test type",
            sizeString: "3x4x5",
            annotationGroupId: "ag123456",
            estimateId: "123",
            measureType: ItemMeasureType.Count,
            unitPrice: 12,
            priceQuantity: 50,
            labor: 4,
            laborQuantity: 10,
          }
        ]
      )
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const subject: any = TestBed.inject(RecommendedItemsSearchService);
      const unsubscribeSpy = spyOn(subject.destroyed$, 'next');

      subject.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
