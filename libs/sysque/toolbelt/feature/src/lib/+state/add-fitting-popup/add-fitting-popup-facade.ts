import { Injectable } from "@angular/core";
import { IAddFittingPopupFacade } from "@hcworkspace/sysque/toolbelt/data-access";
import { Store } from "@ngrx/store";
import { Observable } from "rxjs";
import { InitializeSystemInfo, sendClosePopupAction, setManageModeAction } from "../toolbelt.actions";
import { selectManageMode } from "../tool-belt.selector";
import { SystemStateManager } from "@hcworkspace/sysque/toolbelt/utils";
import { GlobalConstants } from "../../constants/global-constants";


@Injectable({providedIn:'root'})
export class AddFittingPopupFacade implements IAddFittingPopupFacade{

    constructor(public store: Store, private stateManager: SystemStateManager){ }

    selectManageMode(): Observable<boolean> {
        return this.store.select(selectManageMode);
    }
    InitializeSystemInfo() {
    this.store.dispatch(InitializeSystemInfo());
    }

    setManageModeAction(value: boolean) {
        this.store.dispatch(setManageModeAction({mode: value}))
    }
    sendClosePopupAction(arg0: boolean) {
      this.stateManager.saveChanges(GlobalConstants.Fitting2Docked);  
      this.store.dispatch(sendClosePopupAction());
    }


  

}