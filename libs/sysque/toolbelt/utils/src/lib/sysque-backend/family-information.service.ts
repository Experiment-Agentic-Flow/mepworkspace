/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from "@angular/core";
import { DotNetRequestMessageService } from "@mep/web-browser-bridge";
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';

import { Observable, of } from "rxjs";
import { AddFamilyInformationReturnCodes, InputData } from "libs/sysque/toolbelt/feature/src/lib/models/family-information-model";
import { IFamilyInformationItem } from "libs/sysque/toolbelt/feature/src/lib/components/add-family-information/add-family-information-types";


@Injectable({
    providedIn: 'root'
})
export class FamilyInformationService {
    constructor(private messageHandler: DotNetRequestMessageService) { }

    public getAddFamilyInformationDialogType(data: InputData): Observable<string> {
        this.messageHandler.sendRequest(GlobalConstants.GET_ADD_FAMILY_INFORMATION_DIALOG_TYPE, [data]);
        return of('OK');
    }

    public saveFamilyInformationInXml(item: IFamilyInformationItem): Observable<AddFamilyInformationReturnCodes> {
        const result = this.messageHandler.sendRequest(GlobalConstants.SAVE_FAMILY_INFORMATION_IN_XML, [item]);
        return of(result as AddFamilyInformationReturnCodes);
    }

    public changeDialogDimensions(height: number): Observable<string> {
        this.messageHandler.sendRequest(GlobalConstants.ChangeDialogDimensions, [height]);
        return of('OK');
    }

    public sendClosePopupAction(): Observable<string> {
        this.messageHandler.sendRequest(GlobalConstants.OnCloseWindow);
        return of('OK');
    }

    public onClickedToOpenProjectData(routePath: string, width: number, height: number): Observable<string> {
        this.messageHandler.sendRequest(GlobalConstants.OnClickedToOpenProjectData,[routePath, width, height]);       
        return of('OK');
    }
}