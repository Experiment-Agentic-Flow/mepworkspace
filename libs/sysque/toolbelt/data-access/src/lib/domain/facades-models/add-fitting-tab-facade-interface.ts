import { InjectionToken } from "@angular/core";

export interface IAddFittingTabFacade{
  getTreeViewRootDirectory():any;
  initializeRootPath():any;
}

export const ADD_FITTING_TAB_FACADE_TOKEN = new InjectionToken<IAddFittingTabFacade>('ADD_FITTING_TAB_FACADE_TOKEN');