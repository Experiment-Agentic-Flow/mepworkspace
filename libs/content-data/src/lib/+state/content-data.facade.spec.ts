import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ContentDataFacade } from './content-data.facade';
import { LoadContentData, RowItemSelected, ClearContentData } from './content-data.actions';
import { ContentDataState, ContentDataPartialState } from './content-data.reducer';
import { FittingDataFilter, ContentDataService, contentDataQuery } from '@hcworkspace/content-data';
import { of } from 'rxjs/internal/observable/of';
import { take } from 'rxjs/operators';
import { EMPTY } from 'rxjs';

describe('ContentDataFacade', () => {
  const initialState: ContentDataState = {
    list: [],
    showSearchResults: false,
    loaded: false
  };

  let contentDataService: ContentDataService = <any>{
    getGridColumns() {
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

    facade.loaded$.subscribe(loaded => {
      expect(loaded).toBeDefined();
      expect(loaded).toEqual(false);
    });
  });

  it('selectedContentId$ should return the selectedContentId$', () => {
    const SELECTED_ID = '12345';
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getSelectedId) {
        return of(SELECTED_ID);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.selectedContentId$).toBeDefined;
    expect(facade.selectedContentId$).toBeObservable;

    facade.selectedContentId$.subscribe(selectedId => {
      expect(selectedId).toBeDefined();
      expect(selectedId).toEqual(SELECTED_ID);
    });
  });

  it('allContentData$ should return the allContentData$', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getAllContentData) {
        return of([]);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.allContentData$).toBeDefined;
    expect(facade.allContentData$).toBeObservable;

    facade.allContentData$.subscribe(allContentData => {
      expect(allContentData).toBeDefined();
      expect(allContentData).toEqual([]);
    });
  });

  it('selectedContentData$ should return the selectedContentData$', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === contentDataQuery.getSelectedContentData) {
        return of([]);
      }
      return EMPTY;
    });

    const service = TestBed.get(ContentDataService);
    const facade = new ContentDataFacade(store, service);

    expect(facade.selectedContentData$).toBeDefined;
    expect(facade.selectedContentData$).toBeObservable;

    facade.allContentData$.subscribe(contentData => {
      expect(contentData).toBeDefined();
      expect(contentData).toEqual([]);
    });
  });

  it('should dispatch a RowItemSelected action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const service = TestBed.get(ContentDataService);
    const subject = new ContentDataFacade(store, service);
    const item = 'item';

    subject.selectRowItem(item);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(RowItemSelected));
  });

  describe('grid Columns', () => {
    it('should load gridColumns$ on ctor', () => {
      const contentDataFacade = TestBed.get(ContentDataFacade);

      expect(contentDataFacade.gridColumns$).toBeDefined;

      contentDataFacade.gridColumns$.pipe(take(1)).subscribe(columns => {
        expect(columns).toBeDefined();
      });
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
});
