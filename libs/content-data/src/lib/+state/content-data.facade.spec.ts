// import { TestBed } from '@angular/core/testing';
// import { provideMockStore, MockStore } from '@ngrx/store/testing';

// import { StoreModule, Store, MemoizedSelector, combineReducers, select } from '@ngrx/store';

// import { ContentDataFacade } from './content-data.facade';
// import { cold } from 'jasmine-marbles';
// import { of } from 'rxjs';
// import { ContentDataPartialState, contentDataQuery, FittingDataFilter } from '@hcworkspace/content-data';

// describe('ContentDataFacade', () => {
//   let facade: ContentDataFacade;
//   let store: MockStore<ContentDataPartialState>;

//   const fittingDataFilter: FittingDataFilter = {
//     searchWords: 'systemId',
//     startRecordIndex: 1,
//     productDisciplineID: 1,
//     recordCount: 1,
//     unitsOriginID: 1,
//     manufacturerID: 1
//   };

//   const initialState = {
//     list: [],
//     showSearchResults: false,
//     loaded: false,
//     gridColumns: []
//   };

//   beforeEach(() => {
//     TestBed.configureTestingModule({ imports: [], providers: [ContentDataFacade, provideMockStore({ initialState })] });

//     store = TestBed.get(Store);
//     facade = TestBed.get(ContentDataFacade);

//     store.overrideSelector(contentDataQuery.getLoaded, true);
//   });

//   it('loadAll() should return loaded == false', () => {
//     facade.loadAll(fittingDataFilter);
//     expect(facade.loaded$).toBeDefined();
//     facade.loaded$.subscribe(result => {
//       expect(result).toEqual(true);
//     });
//   });
// });
