import { GridColumn } from './../models/grid-column.model';
import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';

import { Store, MemoizedSelector } from '@ngrx/store';
import { ContentDataFacade } from './content-data.facade';

import { contentDataQuery } from './content-data.selectors';
import { LoadContentData, LoadGridColumns } from './content-data.actions';
import { ContentDataState, ContentDataPartialState } from './content-data.reducer';
import { FittingDataFilter } from '@hcworkspace/content-data';
import { of } from 'rxjs/internal/observable/of';
describe('ContentDataFacade', () => {
  const initialState: ContentDataState = {
    list: [],
    showSearchResults: false,
    loaded: false,
    gridColumns: []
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
    onAddNewBDItem() {},
    loadGridColumns() {}
  };

  let store: MockStore<ContentDataPartialState>;
  let gridColumns: MemoizedSelector<ContentDataPartialState, GridColumn[]>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        {
          provide: ContentDataFacade,
          useFactory: () => contentDataFacade
        },
        provideMockStore({ initialState })
      ]
    });

    store = TestBed.get(Store);

    contentDataFacade = TestBed.get(ContentDataFacade);
    gridColumns = store.overrideSelector(contentDataQuery.getGridColumns, [{ caption: 'col1', dataField: 'field1' }]);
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

      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      const subject = new ContentDataFacade(store);

      subject.loadAll(fittingDataFilter);
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(LoadContentData));
    });
  });

  describe('grid Columns', () => {
    it('should load gridColumns$', () => {
      contentDataFacade = TestBed.get(ContentDataFacade);
      contentDataFacade.loadGridColumns();

      expect(contentDataFacade.gridColumns$).toBeDefined;
      expect(contentDataFacade.gridColumns$).toBeObservable;

      contentDataFacade.gridColumns$.subscribe(columns => {
        expect(columns).toBeDefined();
        expect(columns.length).toEqual(1);
      });
    });

    it('should dispatch a LoadGridColumns action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      const subject = new ContentDataFacade(store);

      subject.loadGridColumns();
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(LoadGridColumns));
    });
  });
});
