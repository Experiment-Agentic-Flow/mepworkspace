/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { IConvertOptionsFacade } from '../../../../../data-access/src/lib/domain/facades-models/convert-options-facade-interface';
import { BackendService, LocalStorageService } from '../../../../../utils/src';
import { GlobalConstants } from '../../constants/global-constants';
import { ConvertSystemInfo } from '../../models/convert-system-info';
import { ConvertOptionReturnCodes } from '../../models/place-coupling-return-codes';
import { ConvertOptionState } from '../../models/convert-option-state';
import { ReceiveMessageHandler } from '@mep/web-browser-bridge';
import { PlaceCouplingReceiveController } from '../../receive-controllers/place-coupling-receive-controller';

@Injectable({
  providedIn: 'root',
})
export class ConvertOptionsFacade implements IConvertOptionsFacade {
  constructor(
    public backendService: BackendService,
    public localStorageService: LocalStorageService,
    public readonly receiveMessageHandler: ReceiveMessageHandler) {}

  public changeDialogSizes(height: number): void{
    this.backendService.messageHandler.sendRequest(GlobalConstants.ChangeDialogDimensions, [height]);
  }
  
  public saveData(convertSystemInfo: ConvertSystemInfo): void {
    this.backendService.messageHandler.sendRequest(GlobalConstants.ApplyBtnClick, [convertSystemInfo]);
  }

  public updateRetianvalue(value: boolean): void{
    this.backendService.messageHandler.sendRequest(GlobalConstants.UpdateRetainValue, [value]);
  }

  public updateIsIgnoreValue(value: boolean): void{
    this.backendService.messageHandler.sendRequest(GlobalConstants.UpdateIsIgnoreValue, [value]);
  }

  public getInitialData(): ConvertSystemInfo{
    return this.backendService.messageHandler.sendRequest(GlobalConstants.InitializeData);
  }

  public closeWindow(): void{
    this.backendService.messageHandler.sendRequest(GlobalConstants.CloseBtnClick);
  }

  public validateSelection(convertOptionState: ConvertOptionState): ConvertOptionReturnCodes{
    return this.backendService.messageHandler.sendRequest(GlobalConstants.ValidateSelection, [convertOptionState]);
  }

  public registerControllers(): void {
    this.receiveMessageHandler.registerController(
      new PlaceCouplingReceiveController(this.localStorageService)
    );
  }

  public updateLocalStorage(key: string, value: any): void{
    this.localStorageService.updateStorage(key, value);
  }

  public getLocalStorage(key: string): any{
    return this.localStorageService.getStorage(key);
  }
}
