/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Item } from "libs/sysque/toolbelt/data-access/src/lib/domain/item";

export class PasteFittingInfo 
{
    SrcSystemName: string;
    DestSystemName: string;
    SrcCategory:string
    DestCategory:string
    FittingItems:Item[]=[];
    Replace:boolean;
    ReplaceAll:boolean;
}