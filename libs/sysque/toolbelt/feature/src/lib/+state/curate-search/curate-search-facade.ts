import { Store } from "@ngrx/store";
import { Observable } from "rxjs";
import { ResultInformation } from "../../models/result-information";
import { Injectable } from "@angular/core";
import { CurateSearchVm } from "../../models/curate-search-vm";
import { ICurateSearchFacade } from "@hcworkspace/sysque/toolbelt/data-access";
import { getCurateSearchOptionsAction, searchForCurateSearchAction, showAddFittingResultPanelAction } from "./curate-search-actions";
import { selectCreateSearchOptions } from "./curate-search-selector";

@Injectable(
    {providedIn:'root'}
)
export class CurateSearchFacade implements ICurateSearchFacade{
    constructor(private store: Store){
        
    }
    notifySearchFor(curateSearchVm: CurateSearchVm, arg1: boolean) {
        this.store.dispatch(searchForCurateSearchAction({ query: curateSearchVm, resetIndex: true }));
        this.store.dispatch(showAddFittingResultPanelAction({ mode: true }));
    }

    searchForCurateSearch(): ResultInformation[] {
        return [];
    }

    getCreateSearchOptions():Observable<any>{
        this.store.dispatch(getCurateSearchOptionsAction());
        return this.store.select(selectCreateSearchOptions)

    }

}