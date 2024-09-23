import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of } from 'rxjs';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffFacade } from './custom-items-takeoff.facade';
import { CustomItemsTakeoffPartialState, CustomItemsTakeoffState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSearchActions from './containers/custom-items-takeoff-search/custom-items-takeoff-search.actions';
import * as CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';
import { provideMockActions } from '@ngrx/effects/testing';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('CustomItemsTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  const initialState: CustomItemsTakeoffState = {
    contentCatalog: undefined,
    contentSize: undefined,
    isDisplayTakeoffCustomItemPanel: false,
    isDisplayCreateCustomItemPanel: false,
    sizeDimensions: [],
  };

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

  let store: MockStore<CustomItemsTakeoffPartialState>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [CustomItemsTakeoffFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<CustomItemsTakeoffPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(CustomItemsTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  describe('loadCustomItems', () => {
    it('should dispatch the refreshCustomItems action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.loadCustomItems();

      expect(dispatchSpy).toHaveBeenCalledWith(CustomItemsTakeoffAction.refreshCustomItems());
    });
  });

  it('contentCatalog$ should return contentCatalog value', () => {
    const expected = 'catalog';
    const getcontentCatalogSpy = jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === CustomItemsTakeoffSelectors.getContentCatalog) {
        return of(expected);
      }
    });
    const subject = TestBed.inject(CustomItemsTakeoffFacade);

    const emits = [];
    subject.contentCatalog$.subscribe((contentCatalog) => emits.push(contentCatalog));

    expect(emits[0]).toEqual(expected);
    expect(getcontentCatalogSpy).toHaveBeenCalled();
  });

  it('replaceItem$ should return replaceItem value', () => {
    const expected = mockLineItem;
    const subject = TestBed.inject(CustomItemsTakeoffFacade);
    const emits = [];

    subject.replaceItem$.subscribe((replaceItem) => emits.push(replaceItem));

    actions$.next(CustomItemsTakeoffSearchActions.initiateReplaceItem(expected));

    expect(emits[0]).toEqual({ ...expected, type: '[Custom Items Takeoff Search] Initiate Replace Item' });
  });

  it('contentSize$ should return sizeString value', () => {
    const expected = '3x4';
    const getContentSizeSpy = jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === CustomItemsTakeoffSelectors.getContentSize) {
        return of(expected);
      }
    });
    const subject = TestBed.inject(CustomItemsTakeoffFacade);

    const emits = [];
    subject.contentSize$.subscribe((contentSize) => emits.push(contentSize));

    expect(emits[0]).toEqual(expected);
    expect(getContentSizeSpy).toHaveBeenCalled();
  });

  describe('takeoffRecommendedCustomItem', () => {
    it('should dispatch the recommendedContentSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const content = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      const annotationGroup = {
        id: 'id',
        annotations: [<Annotation>{ id: '111', type: 'circle' }],
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

      const annotationCount = annotationGroup?.annotations.length;
      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.takeoffRecommendedCustomItem(content, annotationCount);

      expect(dispatchSpy).toHaveBeenCalledWith(
        CustomItemsTakeoffAction.recommendedContentSelected({ content, annotationCount })
      );
    });
  });
});
