import { ISystemPanelFrameFacade } from "../../../../../data-access/src/lib/domain/facades-models/system-panel-frame-facade-interface";

import { Store } from "@ngrx/store";
import { Injectable } from "@angular/core";
import { selectCategories, selectFittings, selectSystemInfo } from "../tool-belt.selector";
import { Observable } from "rxjs";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { TabDescription } from "libs/sysque/toolbelt/data-access/src/lib/domain/tab-description";
import { getCategoryListAction, getFittingsListAction, sendPopupRoutingAction } from "../toolbelt.actions";
import { LocalStorageService } from "../../../../../../toolbelt/utils/src/lib/local-storage/local-storage.service";
import { SystemInfo } from "libs/sysque/toolbelt/data-access/src/lib/domain/system-info";
import { SystemStateManager } from "../../../../../utils/src/lib/system-state-manager.service";
import { SysqueElectricalState } from "../../models/sysque-electrical-state";

@Injectable({providedIn:'root'})
export class SystemPanelFrameFacade implements ISystemPanelFrameFacade{

    constructor(private store:Store, private localStorageService:LocalStorageService, private stateManager:SystemStateManager ){

    }

    getStateChangeNotifications(): Observable<string> {
       return this.stateManager.stateChangeTrigger;
    }

    getAddFittingState(): SysqueElectricalState {
        return this.stateManager.getAddFittingModeState();
    }

    getDockedState(): SysqueElectricalState {
        return this.stateManager.getDockedModeState();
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

    selectSystems():Observable<SystemInfo[]>{
        return this.store.select(selectSystemInfo);
    }
 

}