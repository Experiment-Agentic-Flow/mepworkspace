/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { ReceiveMessageHandler } from "@mep/web-browser-bridge";
import { Store } from "@ngrx/store";
import { ApplyIdReceiveController } from "../../receive-controllers/apply-id-receive-controller";
import { ApplyIdClick, ChangeDialogDimensions, ValidateSelection } from "./apply-id-actions";
import { selectValidSelection } from "./apply-id-selector";
import { IApplyIdFacade } from "../../../../../data-access/src/lib/domain/facades-models/apply-id-facade";
import { Observable } from "rxjs";
import { ApplyIdState } from "./apply-id-reducer";
import { LocalStorageService } from "../../../../../utils/src/lib/local-storage/local-storage.service";
import { BackendService } from '../../../../../utils/src/lib/sysque-backend/backend.service';

@Injectable({
    providedIn: 'root'
})
export class ApplyIdFacade implements IApplyIdFacade{
    constructor(private store: Store<ApplyIdState>, private readonly receiveMessageHandler: ReceiveMessageHandler, private localStorage: LocalStorageService,
        public backendService: BackendService) {
        this.receiveMessageHandler.registerController(new ApplyIdReceiveController(localStorage));
    }

    showWindow(): void {
        this.backendService.onShowWindow();
    }

    windowResize(height: number, width: number) {
        this.store.dispatch(ChangeDialogDimensions({ height: height, width: width }));
    }

    validateApplySelection(): Observable<any>{
        this.store.dispatch(ValidateSelection());
        return this.store.select(selectValidSelection);
    }

    applyIdClick(id: string){
        localStorage.setItem('applyIdResponse', '');
        this.store.dispatch(ApplyIdClick({ id: id }));
    }
}