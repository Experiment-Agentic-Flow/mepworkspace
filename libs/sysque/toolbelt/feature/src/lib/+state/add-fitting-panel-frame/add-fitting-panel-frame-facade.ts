import { IAddFittingPanelFrameFacade, ISystemPanelFrameFacade } from "@hcworkspace/sysque/toolbelt/data-access";

import { Store } from "@ngrx/store";
import { Injectable } from "@angular/core";
import { selectCategories, selectFittings } from "../tool-belt.selector";
import { Observable, of } from "rxjs";
import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";
import { TabDescription } from "libs/sysque/toolbelt/data-access/src/lib/domain/tab-description";
import { sendPopupRoutingAction } from "../toolbelt.actions";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { SysqueElectricalState } from "../../models/sysque-electrical-state";
import { BackendService } from "../../../../../utils/src/lib/sysque-backend/backend.service";
import {  SystemStateManager } from "../../../../../utils/src/lib/system-state-manager.service";
import { TooltipItemInfo } from "../../../../../utils/src/lib/common-helper//tooltip-item-info";
import { TooltipItem } from "libs/sysque/toolbelt/data-access/src/lib/domain/tooltip-item";

@Injectable({providedIn:'root'})
export class AddFittingPanelFrameFacade implements IAddFittingPanelFrameFacade{
    tooltipInfo = new TooltipItemInfo();

    constructor(private store:Store, private localStorageService:LocalStorageService,private backendService:BackendService, private stateManager: SystemStateManager){

    }
    getDockedState(): SysqueElectricalState {
        return this.stateManager.getDockedModeState();
    }
    
    
    getAddFittingState(): SysqueElectricalState {
        return this.stateManager.getAddFittingModeState();
    }


    notifyGetFittingsListAction(systemName: string, categoryName: string):Item[] {
        const result = this.backendService.messageHandler.sendRequest('GetFittingsBySystemNameAndCategory', [systemName, categoryName]);
        return result as Item[];       
    }

    notifyGetCategoryListAction(systemName:string) {
        if(!systemName){return;}
        const result = this.backendService.messageHandler.sendRequest('GetCategories', [systemName]);
        return of(result as TabDescription[]);
        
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
 
    saveChanges(actionName: string): void {
        this.stateManager.saveChanges(actionName);
    }

    resetFittingModeState(){
        this.stateManager.resetFittingMode();
    }

    resetManageState(){
        this.stateManager.resetManageMode();
    }

    resetDockedState(){
        this.stateManager.getDockedModeState();
    }

    getTooltipItemInfo(fittingItem: Item): TooltipItem[]{
        return this.tooltipInfo.getTooltipItemInfo(fittingItem);
    }
}