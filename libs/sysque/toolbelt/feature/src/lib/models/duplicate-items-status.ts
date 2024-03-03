/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

export class DuplicateItemStatus
{
    fittingName: string;
    item :Item
    isReplace: boolean;
    isReplaceAll: boolean;
    isCancel: boolean;
    srcSelectedSystem: string;
    destSelectedSystem: string;
}