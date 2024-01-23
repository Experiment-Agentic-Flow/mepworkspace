import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { AddFittingTabFacade } from "./add-fitting-tab-facade";
import { TestBed } from "@angular/core/testing";
import { ADD_FITTING_TAB_FACADE_TOKEN } from "../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface";
import { GetTreeViewRootDirectory } from "../fitting-tree-view/fitting-tree-view-actions";
import { InitializeRootPath } from "../toolbelt.actions";
import { LocalStorageService } from "../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service";
import { BehaviorSubject } from "rxjs";

describe('AppShellFacade', () => {
    let store: MockStore;
    let facade: AddFittingTabFacade;
    let localStorageService = <LocalStorageService><unknown>{
      localStorageUpdate$: jest.fn().mockReturnValue(new BehaviorSubject<string>('')),
    }
  

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
            AddFittingTabFacade,
            provideMockStore(),
          { provide: ADD_FITTING_TAB_FACADE_TOKEN, useValue: facade },
          { provide: LocalStorageService, useValue: localStorageService },
        ],
      });
  
      store = TestBed.inject(MockStore);
      facade = TestBed.inject(AddFittingTabFacade);
    });
it('should dispatch GetTreeViewRootDirectory action on getTreeViewRootDirectory call', () => {
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');
  
    facade.getTreeViewRootDirectory();
  
    expect(dispatchSpy).toHaveBeenCalledWith(GetTreeViewRootDirectory());
  });
  
  it('should dispatch InitializeRootPath action on initializeRootPath call', () => {
    const dispatchSpy = jest.spyOn(facade.store, 'dispatch');
  
    facade.initializeRootPath();
  
    expect(dispatchSpy).toHaveBeenCalledWith(InitializeRootPath());
  });


  it('should return localStorageUpdate$ observable on getLocalStorageUpdate call', () => {
    const localStorageUpdate$ = new BehaviorSubject<string>('');
    localStorageService.localStorageUpdate$ = localStorageUpdate$;
  
    const result = facade.getLocalStorageUpdate();
  
    expect(result).toEqual(localStorageUpdate$);
  });
});