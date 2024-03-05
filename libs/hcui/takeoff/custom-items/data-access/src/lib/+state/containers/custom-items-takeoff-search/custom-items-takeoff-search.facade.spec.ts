import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CustomItemsTakeoffSearchFacade } from './custom-items-takeoff-search.facade';
import * as customItemsTakeoffSearchActions from './custom-items-takeoff-search.actions';
import { Store } from '@ngrx/store';
import { CustomItemsTakeoffPartialState } from '../../custom-items-takeoff.reducer';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('CustomItemsTakeoffSearchFacade', () => {
  let store: MockStore<CustomItemsTakeoffPartialState>;

  const mockLineItem: EstimateLineItem = {
    id: '345667',
    catalog: Catalog.Luckins,
    catalogNumber: '12345',
    discountMultiplier: 1,
    estimateId: '1',
    itemId: '1',
    itemDescription: 'Test description',
    itemType: 'itemType',
    manufacturer: 'test manufacturer',
    material: ' ',
    netPrice: 0,
    origin: Origin.Manual,
    priceTotal: 0,
    sizeString: 'No Size',
    isAssembly: false,
    labor: 1,
    laborQuantity: 1,
    laborTotal: 100,
    priceQuantity: 1,
    quantity: 10,
    sizes: [],
    unitPrice: 1,
    wbsMetadata: undefined,
    annotationGroupId: 'id',
    laborValues: {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [CustomItemsTakeoffSearchFacade, provideMockStore({})],
    });

    store = TestBed.inject(Store) as MockStore<CustomItemsTakeoffPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('takeoffContentSelected', () => {
    it('should dispatch the contentSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const content = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      const subject = TestBed.inject(CustomItemsTakeoffSearchFacade);
      subject.takeoffContentSelected(content);

      expect(dispatchSpy).toHaveBeenCalledWith(customItemsTakeoffSearchActions.contentSelected({ content }));
    });
  });

  describe('createCustomItem', () => {
    it('should dispatch the createCustomItem action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(CustomItemsTakeoffSearchFacade);
      subject.createCustomItem();

      expect(dispatchSpy).toHaveBeenCalledWith(customItemsTakeoffSearchActions.createCustomItem());
    });
  });

  describe('initiateReplaceItem', () => {
    it('should dispatch the initiateReplaceItem action', () => {
      const expected = mockLineItem;
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(CustomItemsTakeoffSearchFacade);
      subject.initiateReplaceItem(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(customItemsTakeoffSearchActions.initiateReplaceItem(expected));
    });
  });

  describe('takeoffRecommendedCustomItem', () => {
    it('should dispatch the recommendedContentSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const content = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      const annotationGroup = { id: 'id' } as AnnotationGroup;
      const subject = TestBed.inject(CustomItemsTakeoffSearchFacade);
      subject.takeoffRecommendedCustomItem(content, annotationGroup);

      expect(dispatchSpy).toHaveBeenCalledWith(customItemsTakeoffSearchActions.recommendedContentSelected({ content, annotationGroup }));
    });
  });
});
