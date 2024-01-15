import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { AddFittingTabFacade } from "./add-fitting-tab-facade";
import { TestBed } from "@angular/core/testing";
import { ADD_FITTING_TAB_FACADE_TOKEN } from "../../../../../../toolbelt/data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface";
import { GetTreeViewRootDirectory } from "../fitting-tree-view/fitting-tree-view-actions";
import { InitializeRootPath } from "../toolbelt.actions";

describe('AppShellFacade', () => {
    let store: MockStore;
    let facade: AddFittingTabFacade;
   
  

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
            AddFittingTabFacade,
            provideMockStore(),
          { provide: ADD_FITTING_TAB_FACADE_TOKEN, useValue: facade },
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
});