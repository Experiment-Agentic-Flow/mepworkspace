/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { AddDefaultItem } from 'libs/sysque/toolbelt/data-access/src/lib/domain/add-default-item';

export class HangerItemResult {
  isHangerSetupNeeded!: boolean;
  hangerItems!: AddDefaultItem[];
}
