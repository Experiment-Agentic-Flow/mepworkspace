import { LuckinsItemPriceViewModel } from './../models/luckins-item-price-view.model';
import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ContentDataFacade } from './content-data.facade';
import {
  LoadContentData,
  RowItemSelected,
  ClearContentData,
  ClearSelectedId,
  LoadItemDetails,
  LoadDataSourceItems,
  CancelLoadPaging,
  CancelLoadItemDetails,
  FetchPriceForLuckinsItems,
  UnloadPricing,
  CheckForPriceUpdates,
  CancelCheckForPriceUpdates
} from './content-data.actions';
import { ContentDataState, ContentDataPartialState } from './content-data.reducer';
import {
  FittingDataFilter,
  ContentDataService,
  contentDataQuery,
  LuckinsFittingViewModel,
  LuckinsItemPriceUpdate
} from '@hcworkspace/content-data';
import { of } from 'rxjs/internal/observable/of';
import { take } from 'rxjs/operators';
import { EMPTY } from 'rxjs';

describe('ContentDataFacade', () => {
  const initialState: ContentDataState = {
    list: [],
    showSearchResults: false,
    loaded: false,
    price: null,
    priceUpdatesLoaded: false,
    priceUpdates: []
  };

  let contentDataService: ContentDataService = <any>{
    getGridColumns() {
      return of();
    },
    getItemDetails() {
      return of();
    }
  };

  let store: MockStore<ContentDataPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ContentDataFacade,
        {
          provide: ContentDataService,
          useFactory: () => contentDataService
        },
        provideMockStore({
          initialState
        })
      ]
    });

    store = TestBed.get(Store);
  });

  it('loaded$ should return the loaded$ observable', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getLoaded) {
        return of(false);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.loaded$).toBeDefined;
    expect(facade.loaded$).toBeObservable;

    const emits = [];
    facade.loaded$.subscribe(loaded => {
      emits.push(loaded);
    });

    expect(emits).toEqual([false]);
  });

  it('selectedContentId$ should return the selectedContentId$', () => {
    const selectedId = '12345';
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getSelectedId) {
        return of(selectedId);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.selectedContentId$).toBeDefined;
    expect(facade.selectedContentId$).toBeObservable;

    const emits = [];
    facade.selectedContentId$.subscribe(selectedId => {
      emits.push(selectedId);
    });
    expect(emits).toEqual([selectedId]);
  });

  it('allContentData$ should return the allContentData$', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getAllContentData) {
        return of('all-content-data');
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.allContentData$).toBeDefined;
    expect(facade.allContentData$).toBeObservable;

    const emits = [];
    facade.allContentData$.subscribe(allContentData => {
      emits.push(allContentData);
    });

    expect(emits).toEqual(['all-content-data']);
  });

  it('selectedContentData$ should return the selectedContentData$', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getSelectedContentData) {
        return of('selected-content-data');
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.selectedContentData$).toBeDefined;
    expect(facade.selectedContentData$).toBeObservable;
    const emits = [];

    facade.selectedContentData$.subscribe(contentData => {
      emits.push(contentData);
    });

    expect(emits).toEqual(['selected-content-data']);
  });

  it('should dispatch a RowItemSelected action and call loadItemDetails', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    TestBed.get(ContentDataFacade);

    const service = TestBed.get(ContentDataService);
    const subject = new ContentDataFacade(store, service);

    spyOn(subject, 'loadItemDetails');
    subject.selectRowItem('item');
    const action = dispatchSpy.calls.first().args[0];

    expect(subject.loadItemDetails).toHaveBeenCalled();
    expect(action).toEqual(jasmine.any(RowItemSelected));
  });

  describe('grid Columns', () => {
    it('should load gridColumns$ on ctor', () => {
      const contentDataService = TestBed.get(ContentDataService);
      contentDataService.getGridColumns = () => of(['column 1', 'column 2']);
      const contentDataFacade = TestBed.get(ContentDataFacade);

      expect(contentDataFacade.gridColumns$).toBeDefined;

      const emits = [];
      contentDataFacade.gridColumns$.pipe(take(1)).subscribe(columns => {
        emits.push(columns);
      });

      expect(emits).toEqual([['column 1', 'column 2']]);
    });
  });

  describe('loadAll', () => {
    it('should dispatch a LoadContentData action', () => {
      const fittingDataFilter: FittingDataFilter = <any>{};

      const service = TestBed.get(ContentDataService);
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      const subject = new ContentDataFacade(store, service);

      subject.loadAll(fittingDataFilter);
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(LoadContentData));
    });
  });

  describe('clearContentData', () => {
    it('should dispatch a ClearContentData action', () => {
      const service = TestBed.get(ContentDataService);
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      const subject = new ContentDataFacade(store, service);

      subject.clearContentData();
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(ClearContentData));
    });
  });

  it('itemDetails$ should return the itemDetails$', () => {
    const itemDetails: LuckinsFittingViewModel = <any>{};
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getItemDetails) {
        return of(itemDetails);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.itemDetails$).toBeDefined;
    expect(facade.itemDetails$).toBeObservable;

    const emits = [];
    facade.itemDetails$.subscribe(itemDetails => {
      emits.push(itemDetails);
    });

    expect(emits).toEqual([itemDetails]);
  });

  it('clearSelectedId should dispatch a ClearSelectedId action', () => {
    const service = TestBed.get(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.clearSelectedId();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(ClearSelectedId));
  });

  it('loadItemDetails should dispatch a LoadItemDetails action', () => {
    const service = TestBed.get(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.loadItemDetails('itemId');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(LoadItemDetails));
  });

  it('loadDataSourceItems should dispatch a LoadDataSourceItems action', () => {
    const service = TestBed.get(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.loadDataSourceItems([<any>{}]);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(LoadDataSourceItems));
  });

  it('cancelLoadPaging should dispatch a CancelLoadPaging action', () => {
    const service = TestBed.get(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.cancelLoadPaging();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(CancelLoadPaging));
  });

  it('cancelLoadItemDetails should dispatch a CancelLoadItemDetails action', () => {
    const service = TestBed.get(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.cancelLoadItemDetails();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(CancelLoadItemDetails));
  });

  it('takeOffItemPrice$ should return the takeOffItemPrice$', () => {
    const itemPrice: LuckinsItemPriceViewModel = <any>{};
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getLuckinsItemPrice) {
        return of(itemPrice);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.takeOffItemPrice$).toBeDefined;
    expect(facade.takeOffItemPrice$).toBeObservable;

    const emits = [];
    facade.takeOffItemPrice$.subscribe(price => {
      emits.push(price);
    });

    expect(emits).toEqual([itemPrice]);
  });

  it('fetchPriceForLuckinsItems should dispatch a FetchPriceForLuckinsItems action', () => {
    const service = TestBed.get(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.fetchPriceForLuckinsItems('id_1234');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(FetchPriceForLuckinsItems));
  });

  it('unloadPricing should dispatch an UnloadPricing action', () => {
    const service = TestBed.get(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.unloadPricing();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(UnloadPricing));
  });

  it('isPriceUpdatesAvailable$ should return true if the price updates are available', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getLuckinsPriceUpdatesAvailable) {
        return of(true);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    const emits = [];
    facade.isPriceUpdatesAvailable$.subscribe(updateAvaiable => {
      emits.push(updateAvaiable);
    });

    expect(emits[0]).toEqual(true);
  });

  it('priceUpdatesResults$ should return the price updates that are available', () => {
    const priceUpdates: LuckinsItemPriceUpdate[] = <any>{};
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getLuckinsPriceUpdates) {
        return of(priceUpdates);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    const emits = [];
    facade.priceUpdatesResults$.subscribe(result => {
      emits.push(result);
    });

    expect(emits).toEqual([priceUpdates]);
  });

  it('datePriceUpdateAvailable$ should return the price effective date', () => {
    const priceEffectiveDate: Date = <any>{};
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getDatePriceUpdateAvailable) {
        return of(priceEffectiveDate);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    const emits = [];
    facade.datePriceUpdateAvailable$.subscribe(date => {
      emits.push(date);
    });

    expect(emits[0]).toEqual(priceEffectiveDate);
  });

  it('checkForPriceUpdate should dispatch a CheckForPriceUpdates action', () => {
    const service = TestBed.get(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.checkForPriceUpdate(<any>{});
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(CheckForPriceUpdates));
  });

  it('cancelCheckForPriceUpdate should dispatch a CancelCheckForPriceUpdates action', () => {
    const service = TestBed.get(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.cancelCheckForPriceUpdate();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(CancelCheckForPriceUpdates));
  });
});
