/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { IAddNewSpecificationFacade } from "../../../../../data-access/src/lib/domain/facades-models/add-new-specification-facade-interface";
import { BackendService, LocalStorageService } from '../../../../../../../sysque/toolbelt/utils/src';
import { AddProjectReturnCodes } from "../../models/add-project-return-codes";
import { AddProjectInfo } from "../../models/add-project-info";

@Injectable({
    providedIn: 'root'
})
export class AddNewSpecificationFacade implements IAddNewSpecificationFacade {
    constructor(public backendService: BackendService, public localStorageService: LocalStorageService) { }

    closeWindow() {
        this.backendService.onCloseWindow();
    }

    windowResize(height: number) {
        if (height > 0) {
            this.backendService.changeDialogHeight(height);
        }
    }

    showWindow() {
        this.backendService.onShowWindow();
    }

    addProject(addProjectInfo: AddProjectInfo): AddProjectReturnCodes{
        return this.backendService.addProject(addProjectInfo);
    }

    updateDispatchLocalStorage(key: string, value: any) {
        this.localStorageService.updateStorage(key, undefined);
        this.localStorageService.updateDispatchLocalStorage(key, value);
    }
}
