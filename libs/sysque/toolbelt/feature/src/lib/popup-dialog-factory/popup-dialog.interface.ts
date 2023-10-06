/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysquePopupConfig } from "../models/sysque-popup-config";

export interface PopupDialog {
    create(sysquePopupConfig: SysquePopupConfig): any;
}

