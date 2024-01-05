import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { CurateSearchFacade } from "./curate-search-facade";
import { TestBed } from "@angular/core/testing";
import { CurateSearchVm } from "../../models/curate-search-vm";
import { getCurateSearchOptionsAction, searchForCurateSearchAction, showAddFittingResultPanelAction } from "./curate-search-actions";
import { ADD_FITTING_TAB_FACADE_TOKEN } from "../../../../../data-access/src/lib/domain/facades-models/add-fitting-tab-facade-interface";
import { selectCreateSearchOptions } from "./curate-search-selector";

describe('CurateSearchFacade', () => {
    let store: MockStore;
    let facade: CurateSearchFacade;
    let addFittingTabFacade=  { notifySelectorChange: { next: jest.fn().mockReturnValue('treeView') } };
  
    beforeEach(() => {

      TestBed.configureTestingModule({
        providers: [
          CurateSearchFacade,
          provideMockStore(),
          { provide: ADD_FITTING_TAB_FACADE_TOKEN, useValue: addFittingTabFacade },
        ]
      });
  
      store = TestBed.inject(MockStore);
      facade = TestBed.inject(CurateSearchFacade);

    });
  
    describe('notifySearchFor', () => {
      it('should dispatch searchForCurateSearchAction and showAddFittingResultPanelAction', () => {
        const curateSearchVm: CurateSearchVm = new CurateSearchVm();
        const reset = true;
        const count = 10;
  
        const dispatchSpy = jest.spyOn(store, 'dispatch');
  
        facade.notifySearchFor(curateSearchVm, reset, count);
  
        expect(dispatchSpy).toHaveBeenCalledWith(searchForCurateSearchAction({ query: curateSearchVm, resetIndex: true, count: count }));
        expect(dispatchSpy).toHaveBeenCalledWith(showAddFittingResultPanelAction({ mode: true }));
      });


      it('should return an empty array', () => {
        const result = facade.searchForCurateSearch();
    
        expect(result).toEqual([]);
      });


      it('should dispatch getCurateSearchOptionsAction and select selectCreateSearchOptions', () => {
        const dispatchSpy = jest.spyOn(store, 'dispatch');
        const selectSpy = jest.spyOn(store, 'select');
        facade.getCreateSearchOptions();
        expect(dispatchSpy).toHaveBeenCalledWith(getCurateSearchOptionsAction());
        expect(selectSpy).toHaveBeenCalledWith(selectCreateSearchOptions);
      });

      it('should call next on notifySelectorChange with "treeView"', () => {
        const nextSpy = jest.spyOn(addFittingTabFacade.notifySelectorChange, 'next');
        facade.updateSelectorForResult();
        expect(nextSpy).toHaveBeenCalledWith('treeView');
      });


    });
  });