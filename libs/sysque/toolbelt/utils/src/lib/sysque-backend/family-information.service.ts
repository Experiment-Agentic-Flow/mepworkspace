/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { GlobalConstants } from '../../../../feature/src/lib/constants/global-constants';
import { BehaviorSubject, Observable, of } from "rxjs";
import { AddFamilyInformationReturnCodes, InputData } from "../../../../feature/src/lib/models/family-information-model";
import { IFamilyInformationItem } from "../../../../feature/src/lib/components/add-family-information/add-family-information-types";

@Injectable({
  providedIn: 'root',
})
export class FamilyInformationService {
  constructor(private messageHandler: DotNetRequestMessageService) { }

  private junctionBoxFamilyInformationSaveResultSubject: BehaviorSubject<AddFamilyInformationReturnCodes> = new BehaviorSubject<AddFamilyInformationReturnCodes>(
    AddFamilyInformationReturnCodes.NoMessage
  );

  public junctionBoxFamilyInformationSaveResult$: Observable<AddFamilyInformationReturnCodes> = this.junctionBoxFamilyInformationSaveResultSubject.asObservable();

  public setJunctionBoxFamilyInformationSaveResponse(response: AddFamilyInformationReturnCodes): void {
    this.junctionBoxFamilyInformationSaveResultSubject.next(response);
  }

  public getJunctionBoxFamilyInformationSaveResponse(): AddFamilyInformationReturnCodes {
    return this.junctionBoxFamilyInformationSaveResultSubject.getValue();
  }

  public getAddFamilyInformationDialogType(data: InputData): Observable<string> {
    this.messageHandler.sendRequest(GlobalConstants.GET_ADD_FAMILY_INFORMATION_DIALOG_TYPE, [data]);
    return of('OK');
  }

  public saveFamilyInformationInXml(item: IFamilyInformationItem): Observable<AddFamilyInformationReturnCodes> {
    const result = this.messageHandler.sendRequest(GlobalConstants.SAVE_FAMILY_INFORMATION_IN_XML, [item]);
    return of(result as AddFamilyInformationReturnCodes);
  }

  public saveJunctionBoxFamilyInformationInXml(item: IFamilyInformationItem): Observable<string> {
    this.messageHandler.sendRequest(GlobalConstants.SAVE_JUNCTION_BOX_FAMILY_INFORMATION_IN_XML, [item]);
    return of('OK');
  }

  public changeDialogDimensions(height: number): Observable<string> {
    this.messageHandler.sendRequest(GlobalConstants.ChangeDialogDimensions, [height]);
    return of('OK');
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
