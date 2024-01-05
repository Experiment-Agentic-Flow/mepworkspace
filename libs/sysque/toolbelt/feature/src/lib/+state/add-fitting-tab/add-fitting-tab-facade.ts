import { Injectable } from "@angular/core";
import { IAddFittingTabFacade } from "@hcworkspace/sysque/toolbelt/data-access";
import { Store } from "@ngrx/store";
import { InitializeRootPath } from "../toolbelt.actions";
import { GetTreeViewRootDirectory } from "../fitting-tree-view/fitting-tree-view-actions";
import { BehaviorSubject } from "rxjs";

@Injectable({providedIn:'root'})
export class AddFittingTabFacade implements IAddFittingTabFacade{

    constructor(private store: Store){ }
    notifySelectorChange: BehaviorSubject<string> = new BehaviorSubject<string>('curateSearch');

  
    getTreeViewRootDirectory() {
        this.store.dispatch(GetTreeViewRootDirectory());
    }

    initializeRootPath() {
        this.store.dispatch(InitializeRootPath());
    }
  

}