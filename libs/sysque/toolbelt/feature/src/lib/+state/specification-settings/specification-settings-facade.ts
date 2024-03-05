/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ISpecificationSettingsFacade } from "../../../../../data-access/src/lib/domain/facades-models/specification-settings-facade-interface";
import { BackendService } from '../../../../../../../sysque/toolbelt/utils/src';
import { Store } from '@ngrx/store';
import { GetProjectsList, onAddProjectClickAction } from "../toolbelt.actions";
import { ProjectRecords } from "../../models/project-records";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class SpecificationSettingsFacade implements ISpecificationSettingsFacade {
    constructor(private store: Store, public backendService: BackendService) { }

    closeWindow() {
        this.backendService.messageHandler.sendRequest('OnCloseWindow');
    }

    windowResize(height: number) {
        if (height > 0) {
            this.backendService.messageHandler.sendRequest('ChangeHeight', [height]);
        }
    }

    showWindow() {
        this.backendService.onShowWindow();
    }

    onAddProjectClick(width: number, height: number): void {
        this.store.dispatch(onAddProjectClickAction({width: width, height: height }));
    }

    getProjectsList(): Observable<ProjectRecords[]>{
        return this.backendService.getProjectsList();
    }

    updateProjectList() {
        this.store.dispatch(GetProjectsList());
      }
}
