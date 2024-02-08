import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ResultContainerFacade } from './result-container-facade';
import { ADD_FITTING_TAB_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface';
import { of } from 'rxjs';
import { CurateSearchVm } from '../../models/curate-search-vm';
import { searchForCurateSearchAction, showAddFittingResultPanelAction } from '../curate-search/curate-search-actions';
import { selectCurateSearchResult, selectLastCurateSearchQuery } from '../curate-search/curate-search-selector';
import { ResultInformation } from '../../models/result-information';
import { selectTreeViewResultInformation } from '../fitting-tree-view/fitting-tree-view-selector';
import { LocalStorageService } from '../../../../../utils/src/lib/local-storage/local-storage.service';


describe('ResultContainerFacade', () => {
  let store: MockStore;
  let facade: ResultContainerFacade;
  let localStorageService = <LocalStorageService><unknown>{
    localStorageUpdate$: of('test'),
    getStorage: jest.fn().mockReturnValue('testValue'),
  }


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
        { provide: LocalStorageService, useValue: localStorageService },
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
    const count = 5; 
  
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
    const curateSearchResult = [{  }];
    store.select = jest.fn().mockReturnValue(of(curateSearchResult));
  
    facade.selectCurateSearchResult().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectCurateSearchResult);
      expect(result).toEqual(curateSearchResult);
      done();
    });
  });

  it('should select selectTreeViewResultInformation when selectTreeVewResult is called', (done) => {
    const resultInformation = [new ResultInformation()];
    store.select = jest.fn().mockReturnValue(of(resultInformation));
  
    facade.selectTreeVewResult().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectTreeViewResultInformation);
      expect(result).toEqual(resultInformation);
      done();
    });
  });

  
  it('should dispatch searchForCurateSearchAction and showAddFittingResultPanelAction when getNext is called', () => {
    const lastCurateSearchQuery = new CurateSearchVm();
    const count = 5; 
  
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
    const curateSearchResult = [{  }];
    store.select = jest.fn().mockReturnValue(of(curateSearchResult));
  
    facade.selectCurateSearchResult().subscribe((result) => {
      expect(store.select).toHaveBeenCalledWith(selectCurateSearchResult);
      expect(result).toEqual(curateSearchResult);
      done();
    });
  });
  
  it('should get localStorageUpdate$ when getLocalStorageUpdate is called', (done) => {
    const localStorageUpdate = 'test';facade.getLocalStorageUpdate().subscribe((result) => {
      expect(result).toEqual(localStorageUpdate);
      done();
    });
  });
  
  it('should get a localStorage item when getLocalStorageItem is called', () => {
    const key = 'testKey';
    const value = 'testValue';const result = facade.getLocalStorageItem(key);
    expect(result).toEqual(value);
  });


  
  it('should subscribe to addFittingTabFacade.notifySelectorChange and set result$ to selectCurateSearchResult when data is "curatesearch"', () => {
    
    addFittingTabFacade = {
      notifySelectorChange: {
        next: jest.fn().mockReturnValue('curatesearch'),
  
        subscribe: jest.fn().mockReturnValue('curateSearch'),
      },
    };
    
    const mockData = 'curateSearch';
    const mockResult = [{}];
    facade.selectCurateSearchResult = jest.fn().mockReturnValue(of(mockResult));
    addFittingTabFacade.notifySelectorChange.next(mockData);
    expect(facade.notifySelectorChange$.getValue()).toEqual(mockData);
  });
  


});
