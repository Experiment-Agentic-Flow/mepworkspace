import { InjectionToken } from "@angular/core";
import { Observable } from "rxjs";
import { Item } from "../item";
import { TabDescription } from "../tab-description";
import { SystemInfo } from "../system-info";
import { SysqueElectricalState } from "@hcworkspace/sysque/toolbelt/feature";
import { TooltipItem } from "../tooltip-item";

export interface ISystemPanelFrameFacade{
    
    getAddFittingState():SysqueElectricalState;

    getDockedState():SysqueElectricalState;

    getStateChangeNotifications():Observable<string>;

    notifyGetFittingsListAction(system: string, value: any): unknown;

    notifyGetCategoryListAction(systemName: string):void;

    selectCategories(): Observable<TabDescription[]>;

    updateLocalStorage(key: string, value: any):any;

    sendPopupRoutingAction(route:string, width:number, height:number):any;

    selectFitting():Observable<Item[]>;

    selectSystems():Observable<SystemInfo[]>;

    getTooltipItemInfo(fittingItem: Item): TooltipItem[];
}

export const SYSTEM_PANEL_FRAME_FACADE_TOKEN = new InjectionToken<ISystemPanelFrameFacade>('SYSTEM_PANEL_FRAME_FACADE_TOKEN');