/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { CircuitList } from "./paneldata-info";

export class SelectedPanelDataItem
{
    selectedProjectName:string="";
    selectedPanelName:string="";
    selectedCircuitLists:CircuitList[]=[];
    selectedSystemName:string="";
    selectedCategory:string="";
    selectedWireFillSpec:string="";
}