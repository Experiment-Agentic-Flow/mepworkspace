import { Observable } from "rxjs";
import { InjectionToken } from "@angular/core";
import { ResultInformation } from "@hcworkspace/sysque/toolbelt/feature";
import { CurateSearchVm } from "libs/sysque/toolbelt/feature/src/lib/models/curate-search-vm";

export interface ICurateSearchFacade{
    notifySearchFor(curateSearchVm: CurateSearchVm, arg1: boolean): unknown;

    getCreateSearchOptions():Observable<any>;
    searchForCurateSearch():ResultInformation[]

}

export const CURATE_SEARCH_FACADE_TOKEN = new InjectionToken<ICurateSearchFacade>('CURATE_SEARCH_FACADE_TOKEN');