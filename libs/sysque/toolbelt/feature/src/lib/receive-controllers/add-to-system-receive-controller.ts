/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { LocalStorageService } from "@hcworkspace/sysque/toolbelt/utils";
import { AddToSystemReturnCodes } from "../models/add-to-system-return-codes";

export class AddToSystemReceiveController {
    constructor(private localStorageService: LocalStorageService) {}

    public AddToSystemResult(response: AddToSystemReturnCodes): void {
        this.localStorageService.updateDispatchLocalStorage('addToSystemResponse', JSON.stringify(response));
    }
}