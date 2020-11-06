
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
  UnloadPricing
} from './content-data.actions';
import { ContentDataState, ContentDataPartialState } from './content-data.reducer';
import { of } from 'rxjs/internal/observable/of';
import { take } from 'rxjs/operators';
import { EMPTY } from 'rxjs';
import { LuckinsItemPriceViewModel, LuckinsFittingViewModel } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { ContentDataService } from '../services/content-data.service';
import { contentDataQuery } from './content-data.selectors';
import { FittingDataFilter } from '../models/fitting-data-filter.model';

describe('ContentDataFacade', () => {
  const initialState: ContentDataState = {
    list: [],
    showSearchResults: false,
    loaded: false,
    price: null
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

    store = TestBed.inject<any>(Store);
  });

  it('loaded$ should return the loaded$ observable', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getLoaded) {
        return of(false);
      }
      return EMPTY;
    });

    const service = TestBed.inject(ContentDataService);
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

    const service = TestBed.inject(ContentDataService);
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

    const service = TestBed.inject(ContentDataService);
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

    const service = TestBed.inject(ContentDataService);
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
    TestBed.inject(ContentDataFacade);

    const service = TestBed.inject(ContentDataService);
    const subject = new ContentDataFacade(store, service);

    spyOn(subject, 'loadItemDetails');
    subject.selectRowItem('item');
    const action = dispatchSpy.calls.first().args[0];

    expect(subject.loadItemDetails).toHaveBeenCalled();
    expect(action).toEqual(jasmine.any(RowItemSelected));
  });

  describe('grid Columns', () => {
    it('should load gridColumns$ on ctor', () => {
      const contentDataService = TestBed.inject(ContentDataService);
      contentDataService.getGridColumns = () => of<any>(['column 1', 'column 2']);
      const contentDataFacade = TestBed.inject(ContentDataFacade);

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

      const service = TestBed.inject(ContentDataService);
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      const subject = new ContentDataFacade(store, service);

      subject.loadAll(fittingDataFilter);
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(LoadContentData));
    });
  });

  describe('clearContentData', () => {
    it('should dispatch a ClearContentData action', () => {
      const service = TestBed.inject(ContentDataService);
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

    const service = TestBed.inject(ContentDataService);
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
    const service = TestBed.inject(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.clearSelectedId();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(ClearSelectedId));
  });

  it('loadItemDetails should dispatch a LoadItemDetails action', () => {
    const service = TestBed.inject(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.loadItemDetails('itemId');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(LoadItemDetails));
  });

  it('loadDataSourceItems should dispatch a LoadDataSourceItems action', () => {
    const service = TestBed.inject(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.loadDataSourceItems([<any>{}]);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(LoadDataSourceItems));
  });

  it('cancelLoadPaging should dispatch a CancelLoadPaging action', () => {
    const service = TestBed.inject(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.cancelLoadPaging();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(CancelLoadPaging));
  });

  it('cancelLoadItemDetails should dispatch a CancelLoadItemDetails action', () => {
    const service = TestBed.inject(ContentDataService);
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

    const service = TestBed.inject(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.luckinsItemPrice$).toBeDefined;
    expect(facade.luckinsItemPrice$).toBeObservable;

    const emits = [];
    facade.luckinsItemPrice$.subscribe(price => {
      emits.push(price);
    });

    expect(emits).toEqual([itemPrice]);
  });

  it('fetchPriceForLuckinsItems should dispatch a FetchPriceForLuckinsItems action', () => {
    const service = TestBed.inject(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.fetchPriceForLuckinsItems('id_1234');
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(FetchPriceForLuckinsItems));
  });

  it('unloadPricing should dispatch an UnloadPricing action', () => {
    const service = TestBed.inject(ContentDataService);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const subject = new ContentDataFacade(store, service);

    subject.unloadPricing();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(UnloadPricing));
  });
});
