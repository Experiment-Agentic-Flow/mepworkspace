import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ResultContainerFacade } from './result-container-facade';
import { ADD_FITTING_TAB_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface';
import { of } from 'rxjs';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { searchForCurateSearchAction, showAddFittingResultPanelAction } from '../curate-search/curate-search-actions';
import { selectCurateSearchResult, selectLastCurateSearchQuery } from '../curate-search/curate-search-selector';

describe('ResultContainerFacade', () => {
  let store: MockStore;
  let facade: ResultContainerFacade;
  let addFittingTabFacade = {
    notifySelectorChange: {
      next: jest.fn().mockReturnValue('treeView'),

      subscribe: jest.fn().mockReturnValue('treeView'),
    },
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ResultContainerFacade,
        provideMockStore(),
        { provide: ADD_FITTING_TAB_FACADE_TOKEN, useValue: addFittingTabFacade },
      ],
    });

    store = TestBed.inject(MockStore);
    facade = TestBed.inject(ResultContainerFacade);
  });

  it('should have a notifySelectorChange$ BehaviorSubject with initial value "curateSearch"', () => {
    expect(facade.notifySelectorChange$).toBeDefined();
    expect(facade.notifySelectorChange$.getValue()).toEqual('curateSearch');
  });

  it('should select selectTreeViewResultInformation when selectTreeVewResult is called', (done) => {
    const resultInformation = [
      {
      },
    ];
    store.select = jest.fn().mockReturnValue(of(resultInformation));

    facade.selectTreeVewResult().subscribe((result) => {
      expect(result).toEqual(resultInformation);
      done();
    });
  });

  it('should dispatch searchForCurateSearchAction and showAddFittingResultPanelAction when getNext is called', () => {
    const lastCurateSearchQuery = new CurateSearchVm();
    const count = 5; // or any other number you want to test with
  
    const searchForCurateSearchActionSpy = jest.spyOn(store, 'dispatch').mockImplementation(() => {});
    const showAddFittingResultPanelActionSpy = jest.spyOn(store, 'dispatch').mockImplementation(() => {});
  
    facade.getNext(lastCurateSearchQuery, count);
  
    expect(searchForCurateSearchActionSpy).toHaveBeenCalledWith(searchForCurateSearchAction({ query: lastCurateSearchQuery, resetIndex: false, count: count }));
    expect(showAddFittingResultPanelActionSpy).toHaveBeenCalledWith(showAddFittingResultPanelAction({ mode: true }));
  });



  it('should select selectLastCurateSearchQuery when selectLastCurateSearchQuery is called', (done) => {
    const lastCurateSearchQuery = new CurateSearchVm();
    store.select = jest.fn().mockReturnValue(of(lastCurateSearchQuery));
  
    facade.selectLastCurateSearchQuery().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectLastCurateSearchQuery);
      expect(result).toEqual(lastCurateSearchQuery);
      done();
    });
  });
  
  it('should select selectCurateSearchResult when selectCurateSearchResult is called', (done) => {
    const curateSearchResult = [{ /* your ResultInformation here */ }];
    store.select = jest.fn().mockReturnValue(of(curateSearchResult));
  
    facade.selectCurateSearchResult().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectCurateSearchResult);
      expect(result).toEqual(curateSearchResult);
      done();
    });
  });


});
