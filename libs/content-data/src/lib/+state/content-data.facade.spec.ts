import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { ContentDataFacade } from './content-data.facade';
import { LoadContentData, RowItemSelected } from './content-data.actions';
import { ContentDataState, ContentDataPartialState } from './content-data.reducer';
import { FittingDataFilter, ContentDataService } from '@hcworkspace/content-data';
import { of } from 'rxjs/internal/observable/of';
import { take } from 'rxjs/operators';

fdescribe('ContentDataFacade', () => {
  const initialState: ContentDataState = {
    list: [],
    showSearchResults: false,
    loaded: false
  };

  let contentDataFacade: ContentDataFacade = <any>{
    get loaded$() {
      return of();
    },
    get allContentData$() {
      return of();
    },
    get selectedContentData$() {
      return of();
    },
    get selectedContentId$() {
      return of();
    },
    get gridColumns$() {
      return of();
    },
    loadAll() {},
    selectRowItem() {}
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
        {
          provide: ContentDataFacade,
          useFactory: () => contentDataFacade
        },
        {
          provide: ContentDataService,
          useFactory: () => contentDataService
        },
        provideMockStore({ initialState })
      ]
    });

    store = TestBed.get(Store);

    contentDataFacade = TestBed.get(ContentDataFacade);
  });

  it('should loaded$', () => {
    contentDataFacade = TestBed.get(ContentDataFacade);

    expect(contentDataFacade.loaded$).toBeDefined;
    expect(contentDataFacade.loaded$).toBeObservable;

    contentDataFacade.loaded$.subscribe(loaded => {
      expect(loaded).toBeDefined();
      expect(loaded).toEqual(true);
    });
  });

  it('should selectedContentId$', () => {
    contentDataFacade = TestBed.get(ContentDataFacade);

    expect(contentDataFacade.selectedContentId$).toBeDefined;
    expect(contentDataFacade.selectedContentId$).toBeObservable;

    contentDataFacade.selectedContentId$.subscribe(selectedId => {
      expect(selectedId).toBeDefined();
      expect(selectedId).toEqual('');
    });
  });

  it('should allContentData$', () => {
    contentDataFacade = TestBed.get(ContentDataFacade);

    expect(contentDataFacade.allContentData$).toBeDefined;
    expect(contentDataFacade.allContentData$).toBeObservable;

    contentDataFacade.allContentData$.subscribe(allContentData => {
      expect(allContentData).toBeDefined();
      expect(allContentData.length).toEqual(1);
    });
  });

  it('should selectedContentData$', () => {
    contentDataFacade = TestBed.get(ContentDataFacade);

    expect(contentDataFacade.selectedContentData$).toBeDefined;
    expect(contentDataFacade.selectedContentData$).toBeObservable;

    contentDataFacade.allContentData$.subscribe(contentData => {
      expect(contentData).toBeDefined();
      expect(contentData.length).toEqual(1);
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
      contentDataFacade = TestBed.get(ContentDataFacade);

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
});
