import { Injectable } from "@angular/core";
import { IAddFittingTabFacade } from "@hcworkspace/sysque/toolbelt/data-access";
import { Store } from "@ngrx/store";
import { GetTreeViewRootDirectory, InitializeRootPath } from "../toolbelt.actions";

@Injectable({providedIn:'root'})
export class AddFittingTabFacade implements IAddFittingTabFacade{
    constructor(private store: Store){ }

  
    getTreeViewRootDirectory() {
        this.store.dispatch(GetTreeViewRootDirectory());
    }

    initializeRootPath() {
        this.store.dispatch(InitializeRootPath());
    }
  

}