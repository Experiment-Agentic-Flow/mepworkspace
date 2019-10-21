import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ContentDataFacade } from './content-data.facade';
import { LoadContentData, RowItemSelected, ClearContentData, ContentDataLoadError } from './content-data.actions';
import { ContentDataState, ContentDataPartialState } from './content-data.reducer';
import { FittingDataFilter, ContentDataService, contentDataQuery } from '@hcworkspace/content-data';
import { of } from 'rxjs/internal/observable/of';
import { take } from 'rxjs/operators';
import { EMPTY, throwError } from 'rxjs';

describe('ContentDataFacade', () => {
  const initialState: ContentDataState = {
    list: [],
    showSearchResults: false,
    loaded: false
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

    const emits = [];
    facade.selectedContentId$.subscribe(selectedId => {
      emits.push(selectedId);
    });
    expect(emits).toEqual([SELECTED_ID]);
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

  it('should dispatch a RowItemSelected action and get itemDetails$ as observable', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    const service = TestBed.get(ContentDataService);
    const subject = new ContentDataFacade(store, service);
    const itemDetail = <any>{ tSIItemCode: '1234', manufacturerName: 'manufacturerName' };

    spyOn(service, 'getItemDetails').and.returnValue(of(itemDetail));

    subject.selectRowItem('item');
    const action = dispatchSpy.calls.first().args[0];

    const emits = [];
    subject.itemDetails$.pipe(take(1)).subscribe(result => {
      emits.push(result);
    });

    expect(emits[0]).toEqual(itemDetail);
    expect(action).toEqual(jasmine.any(RowItemSelected));
  });

  it('should dispatch a ContentDataLoadError action when trying to get itemDetails$', () => {
    const service = TestBed.get(ContentDataService);
    const subject = new ContentDataFacade(store, service);

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const getItemDetailsSpy = spyOn(service, 'getItemDetails').and.returnValue(
      throwError('Error getting item details')
    );

    subject.selectRowItem('item');

    const emits = [];
    subject.itemDetails$.pipe(take(1)).subscribe(result => {
      emits.push(result);
    });

    expect(emits[0]).toBeUndefined();
    expect(getItemDetailsSpy).toHaveBeenCalled();

    expect(2).toEqual(dispatchSpy.calls.count());
    expect(dispatchSpy.calls.argsFor(0)[0]).toEqual(jasmine.any(RowItemSelected));
    expect(dispatchSpy.calls.argsFor(1)[0]).toEqual(jasmine.any(ContentDataLoadError));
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
});
