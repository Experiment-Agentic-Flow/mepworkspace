import { Store } from "@ngrx/store";
import { BehaviorSubject, Observable } from "rxjs";
import { ResultInformation } from "../../models/result-information";
import { Inject, Injectable } from "@angular/core";
import {  ADD_FITTING_TAB_FACADE_TOKEN, IAddFittingTabFacade, IResultContainerFacade } from "@hcworkspace/sysque/toolbelt/data-access";
import { selectCurateSearchResult, selectLastCurateSearchQuery } from "../curate-search/curate-search-selector";
import { CurateSearchVm } from "../../models/curate-search-vm";
import { searchForCurateSearchAction, showAddFittingResultPanelAction } from "../curate-search/curate-search-actions";
import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import { selectTreeViewResultInformation } from "../fitting-tree-view/fitting-tree-view-selector";

@Injectable(
    {providedIn:'root'}
)
export class ResultContainerFacade implements IResultContainerFacade{

     result$: Observable<ResultInformation[]> ;
     notifySelectorChange$: BehaviorSubject<string> = new BehaviorSubject<string>('curateSearch');

    constructor(private store: Store, private localStorage: LocalStorageService, @Inject(ADD_FITTING_TAB_FACADE_TOKEN) private addFittingTabFacade: IAddFittingTabFacade){
        this.addFittingTabFacade.notifySelectorChange.subscribe((data) => {
            
                if(data.toLowerCase() === 'treeview'){
                    this.result$ = this.selectTreeVewResult();
                }
                if(data.toLowerCase() === 'curatesearch'){
                     this.result$ = this.selectCurateSearchResult();
                }
                this.notifySelectorChange$.next(data);
        });
    }
    selectTreeVewResult(): Observable<ResultInformation[]> {
        return this.store.select(selectTreeViewResultInformation);
    }
    getNext(lastCurateSearchQuery:CurateSearchVm, count:number ) {
        this.store.dispatch(searchForCurateSearchAction({ query: lastCurateSearchQuery, resetIndex:false , count:count}));
        this.store.dispatch(showAddFittingResultPanelAction({ mode: true }));
    }
    
    selectLastCurateSearchQuery(): Observable<CurateSearchVm> {
       return this.store.select(selectLastCurateSearchQuery);
    }

    selectCurateSearchResult(): Observable<ResultInformation[]> {
        return this.store.select(selectCurateSearchResult);
    }

    getSelectorForResult(): string {
        return this.localStorage.getStorage('selectorForResult');
    }

  

}