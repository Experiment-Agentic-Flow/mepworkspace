/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';

import { Observable, of } from "rxjs";
import { InputData } from "libs/sysque/toolbelt/feature/src/lib/models/family-information-model";

@Injectable({
    providedIn: 'root'
})
export class FamilyInformationService {
    constructor(private messageHandler: DotNetRequestMessageService) { } 
    
    public onShowWindow(): void {
        this.messageHandler.sendRequest(GlobalConstants.ShowWindow);
    }

    public getAddFamilyInformationDialogType(data: InputData): Observable<string>  {
        this.messageHandler.sendRequest(GlobalConstants.GET_ADD_FAMILY_INFORMATION_DIALOG_TYPE, [data]);
        return of('OK');
    }
}