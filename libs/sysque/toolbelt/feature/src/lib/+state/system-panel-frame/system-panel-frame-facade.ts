import { ISystemPanelFrameFacade } from "@hcworkspace/sysque/toolbelt/data-access";

import { Store } from "@ngrx/store";
import { Injectable } from "@angular/core";
import { selectCategories, selectFittings } from "../tool-belt.selector";
import { Observable } from "rxjs";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { TabDescription } from "libs/sysque/toolbelt/data-access/src/lib/domain/tab-description";
import { getCategoryListAction, getFittingsListAction, sendPopupRoutingAction } from "../toolbelt.actions";
import { LocalStorageService } from "../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service";

@Injectable({providedIn:'root'})
export class SystemPanelFrameFacade implements ISystemPanelFrameFacade{

    constructor(private store:Store, private localStorageService:LocalStorageService){

    }
    notifyGetFittingsListAction(system: string, value: any) {
        this.store.dispatch(getFittingsListAction({ systemName: system, category: value }));
    }

    notifyGetCategoryListAction(systemName:string) {
        this.store.dispatch(getCategoryListAction({ systemName: systemName}));
    }
    
    selectCategories(): Observable<TabDescription[]> {
        return this.store.select(selectCategories);
    }

    updateLocalStorage(key: string, value: any) {
        this.localStorageService.updateStorage(key, value);
    }

    sendPopupRoutingAction(route:string, width:number, height:number){
        this.store.dispatch(sendPopupRoutingAction({ route, width:width, height:height }));
    }

    selectFitting():Observable<Item[]>{
       return this.store.select(selectFittings);
    }
 

}