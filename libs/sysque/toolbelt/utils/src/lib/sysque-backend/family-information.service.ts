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

  public getAddFamilyInformationDialogType(data: InputData): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.GET_ADD_FAMILY_INFORMATION_DIALOG_TYPE, [data]);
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

  public sendClosePopupAction(): void {
    this.messageHandler.sendRequestAsync(GlobalConstants.OnCloseWindow);
  }
}
