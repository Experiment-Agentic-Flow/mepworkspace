/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { BehaviorSubject, Observable, from, of } from "rxjs";
import { AddFamilyInformationReturnCodes, InputData } from "../../../../feature/src/lib/models/family-information-model";
import { IFamilyInformationItem } from "../../../../feature/src/lib/components/add-family-information/add-family-information-types";

@Injectable({
  providedIn: 'root',
})
export class FamilyInformationService {
  constructor(private messageHandler: DotNetRequestMessageService) { }

  public getAddFamilyInformationDialogType(data: InputData): Observable<string> {
    this.messageHandler.sendRequest(GlobalConstants.GET_ADD_FAMILY_INFORMATION_DIALOG_TYPE, [data]);
    return of('OK');
  }

  public saveFamilyInformationInXml(item: IFamilyInformationItem): Observable<AddFamilyInformationReturnCodes> {
    return from<Promise<AddFamilyInformationReturnCodes>>(this.messageHandler.sendRequestAsync(GlobalConstants.SAVE_FAMILY_INFORMATION_IN_XML, [item]));
  }

  public saveJunctionBoxFamilyInformationInXml(item: IFamilyInformationItem): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.SAVE_JUNCTION_BOX_FAMILY_INFORMATION_IN_XML, [item]);
  }

  public changeDialogDimensions(height: number): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.ChangeDialogDimensions, [height]);
  }

  public getPdfLocationPath(): Observable<string> {
    const result = this.messageHandler.sendRequest(GlobalConstants.GET_PDF_LOCATION_PATH_METHOD_NAME) as string;
    return of(result);
  }

  public openPdfFile(path: string): Observable<AddFamilyInformationReturnCodes> {
    const result = this.messageHandler.sendRequest(GlobalConstants.OPEN_PDF_FILE_METHOD_NAME, [path]);
    return of(result as AddFamilyInformationReturnCodes);
  }

  public sendClosePopupAction(): Observable<string> {
    this.messageHandler.sendRequest(GlobalConstants.OnCloseWindow);
    return of('OK');
  }
}
