import { InjectionToken } from "@angular/core";
import { Observable } from "rxjs";
import { SystemInfo } from "../system-info";
import { ToolGroup } from "@hcworkspace/sysque/toolbelt/feature";

export interface IAppShellFacade{
  dispatchShowSysquePopupAction(action: any ): unknown;
  selectSysquePopup(): any;
  selectShowAddFittingResultPanel(): Observable<boolean>;
  selectAddFittingMode(): Observable<boolean>;
  selectSystemInfo(): Observable<SystemInfo[]>;
  selectToolBeltItems(): Observable<ToolGroup[]>;
  getStorage(key: string): string;
  onDoneAction(): unknown;
  updateStorage(key: string, value: string): unknown;
  initializeData(): void;

}

export const APP_SHELL_FACADE_TOKEN = new InjectionToken<IAppShellFacade>('APP_SHELL_FACADE_TOKEN');