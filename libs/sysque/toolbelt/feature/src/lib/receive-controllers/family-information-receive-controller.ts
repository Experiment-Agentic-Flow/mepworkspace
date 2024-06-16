/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddFamilyInformationReturnCodes } from '../models/family-information-model';
import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';

export class FamilyInformationReceiveController {
  constructor(private localStorageService: LocalStorageService) {}

  public FamilyInformationSaveResult(response: AddFamilyInformationReturnCodes): void {
    this.localStorageService.updateDispatchLocalStorage('familyInformationSaveResponse', JSON.stringify(response));
  }
}