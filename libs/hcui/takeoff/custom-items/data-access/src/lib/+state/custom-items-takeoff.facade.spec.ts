import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of } from 'rxjs';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffFacade } from './custom-items-takeoff.facade';
import { CustomItemsTakeoffPartialState, CustomItemsTakeoffState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffSelectors from './custom-items-takeoff.selectors';
import { provideMockActions } from '@ngrx/effects/testing';

describe('CustomItemsTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  const initialState: CustomItemsTakeoffState = {
    contentCatalog: undefined,
    contentSize: undefined,
    isDisplayTakeoffCustomItemPanel: false,
    isDisplayCreateCustomItemPanel: false,
    sizeDimensions: [],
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

  describe('takeoffContentSelected', () => {
    it('should dispatch the contentSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const content = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.takeoffContentSelected(content);

      expect(dispatchSpy).toHaveBeenCalledWith(CustomItemsTakeoffAction.contentSelected({ content }));
    });
  });

  describe('createCustomItem', () => {
    it('should dispatch the createCustomItem action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.createCustomItem();

      expect(dispatchSpy).toHaveBeenCalledWith(CustomItemsTakeoffAction.createCustomItem());
    });
  });

  describe('loadCustomItems', () => {
    it('should dispatch the refreshCustomItems action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.loadCustomItems();

      expect(dispatchSpy).toHaveBeenCalledWith(CustomItemsTakeoffAction.refreshCustomItems());
    });
  });

  describe('replaceItemInitiated', () => {
    it('should dispatch the replaceItemInitiated action', () => {
      const expected = <any>{ id: 'id' };
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.replaceItemInitiated(expected);

      expect(dispatchSpy).toHaveBeenCalledWith(CustomItemsTakeoffAction.replaceItemInitiated(expected));
    });
  });

  it('contentSize$ should return contentSize value', () => {
    const expected = '1x2x3';
    const getContentSizeSpy = spyOn(store, 'select').and.callFake((selector) => {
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

  it('contentCatalog$ should return contentCatalog value', () => {
    const expected = 'catalog';
    const getcontentCatalogSpy = spyOn(store, 'select').and.callFake((selector) => {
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
    const expected = <any>{ id: 'id', itemId: 'itemId' };
    const subject = TestBed.inject(CustomItemsTakeoffFacade);
    const emits = [];

    subject.replaceItem$.subscribe((replaceItem) => emits.push(replaceItem));

    actions$.next(CustomItemsTakeoffAction.replaceItemInitiated(expected));

    expect(emits[0]).toEqual({ ...expected, type: '[Custom Items Takeoff] Replace Custom Item' });
  });

  it('should dispatch the updateSizeDimensions action', () => {
    const storeMock = TestBed.inject(MockStore);
    const dispatchSpy = spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(CustomItemsTakeoffFacade);
    const sizeDimensions: string[] = ["12'", '2', 'dim'];
    subject.updateSizeDimensions(sizeDimensions);

    expect(dispatchSpy).toHaveBeenCalledWith(CustomItemsTakeoffAction.updateSizeDimensions({ sizeDimensions }));
  });

  describe('takeoffCommitted', () => {
    it('should dispatch takeoffCommitted action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(CustomItemsTakeoffFacade);
      subject.takeoffCommitted();

      expect(dispatchSpy).toHaveBeenCalledWith(CustomItemsTakeoffAction.takeoffCommitted());
    });
  });
});
