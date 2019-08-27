import { GridColumn } from './../models/grid-column.model';
import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';

import { Store, MemoizedSelector } from '@ngrx/store';
import { ContentDataFacade } from './content-data.facade';

import { contentDataQuery } from './content-data.selectors';
import { LoadContentData, LoadGridColumns, RowItemSelected, OnAddNewBDItem } from './content-data.actions';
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
    onAddNewBDItem() {}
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
    const subject = new ContentDataFacade(store);
    const item = 'item';

    subject.selectRowItem(item);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(jasmine.any(RowItemSelected));
  });

  describe('select On Add BD Item', () => {
    it('should dispatch a OnAddNewBDItem action', () => {
      const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
      const subject = new ContentDataFacade(store);
      const item = 'item';

      subject.onAddNewBDItem(item);
      const action = dispatchSpy.calls.first().args[0];

      expect(action).toEqual(jasmine.any(OnAddNewBDItem));
    });
  });
});
