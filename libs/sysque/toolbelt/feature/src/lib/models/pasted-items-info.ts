/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

export class PastedItemsInfo 
{
    SrcSystemName: string;
    DestSystemName: string;
    SrcCategory:string
    Items:Item[]=[];
}