import { InjectionToken } from '@angular/core';

export interface IAddFittingPopupFacade {
  sendClosePopupActionForManageMode(arg0: boolean): unknown;
  selectManageMode(): import('rxjs').Observable<boolean>;
  InitializeSystemInfo(): unknown;
  setManageModeAction(arg0: boolean): unknown;
  sendClosePopupAction(arg0: boolean): unknown;
}

export const ADD_FITTING_POPUP_FACADE_TOKEN = new InjectionToken<IAddFittingPopupFacade>(
  'ADD_FITTING_POPUP_FACADE_TOKEN'
);
