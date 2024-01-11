import { InjectionToken } from "@angular/core";
import { Observable } from "rxjs";
import { Item } from "../item";
import { TabDescription } from "../tab-description";

export interface ISystemPanelFrameFacade{
    notifyGetFittingsListAction(system: string, value: any): unknown;

    notifyGetCategoryListAction(systemName: string):void;

    selectCategories(): Observable<TabDescription[]>;

    updateLocalStorage(key: string, value: any):any;

    sendPopupRoutingAction(route:string, width:number, height:number):any;

    selectFitting():Observable<Item[]>;
}

export const SYSTEM_PANEL_FRAME_FACADE_TOKEN = new InjectionToken<ISystemPanelFrameFacade>('SYSTEM_PANEL_FRAME_FACADE_TOKEN');