import { InjectionToken } from "@angular/core";

export interface IToolbeltFacade {
  sendPopupRoutingAction(itemName: any, width: number, height: number): unknown;
  sendRequest(arg0: string): any;
  showWindow(): any;
}

export const TOOLBELT_FACADE_TOKEN = new InjectionToken<IToolbeltFacade>('TOOLBELT_FACADE_TOKEN');