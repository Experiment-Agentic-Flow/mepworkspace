/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from '@hcworkspace/sysque/toolbelt/utils';
import { AddToSystemReturnCodes } from '../models/add-to-system-return-codes';

export class AddToSystemReceiveController {
  constructor(private localStorageService: LocalStorageService) {}

  public AddToSystemResult(response: AddToSystemReturnCodes): void {
    this.localStorageService.updateDispatchLocalStorage('addToSystemResponse', JSON.stringify(response));
  }

  public CloseAction(): void {
    // This method will be used to update the electrical state with the data from the manage mode/add fittings 
    // when the window will be closed by clicking on the 'X' button

    // This is just for testing purpose, will be deleted when the logic is implemented
    this.localStorageService.updateDispatchLocalStorage('close', JSON.stringify('The window is closed'));
  }
}
