import { FittingDataFilter } from './../models/fitting-data-filter.model';
import { ContentDataService } from '@hcworkspace/content-data';

import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';

import { Store } from '@ngrx/store';
import { ContentDataFacade } from './content-data.facade';

import { LoadContentData } from './content-data.actions';
import { ContentDataState, ContentDataPartialState } from './content-data.reducer';
import { of } from 'rxjs/internal/observable/of';

describe('ContentDataFacade', () => {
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
    selectRowItem() {},
    onAddNewBDItem() {}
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

  describe('loadAll', () => {
    it('should dispatch a LoadContentData action', () => {
      const fittingDataFilter: FittingDataFilter = {
        searchWords: 'systemId',
        startRecordIndex: 0,
        productDisciplineID: 1,
        recordCount: 1,
        unitsOriginID: 1,
        manufacturerID: 1
      };

      const service = TestBed.get(ContentDataService);
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      const subject = new ContentDataFacade(store, service);

      subject.loadAll(fittingDataFilter);
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(LoadContentData));
    });
  });

  describe('grid Columns', () => {
    it('should load gridColumns$ on ctor', () => {
      contentDataFacade = TestBed.get(ContentDataFacade);
      expect(contentDataFacade.gridColumns$).toBeDefined;

      contentDataFacade.gridColumns$.subscribe(columns => {
        expect(columns).toBeDefined();
      });
    });
  });
});
