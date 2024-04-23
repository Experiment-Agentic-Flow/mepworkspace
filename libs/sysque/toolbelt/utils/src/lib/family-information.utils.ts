/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysqueSizeRangeItemsVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";
import { connectorDescription } from "libs/sysque/toolbelt/feature/src/lib/models/family-information-model";

//#region CableTray
export function convertCableTrayStringToSysqueSizeRangeVM(inputString: string): SysqueSizeRangeItemsVM[] {
    const rows = inputString.trim().split(',').map(row => row.trim().split('x').map(Number));
    const numColumns = rows[0].length / 2;
    const result: SysqueSizeRangeItemsVM[] = [];
  
    for (let j = 0; j < rows.length; j++) {
      const data: SysqueSizeRangeItemsVM = { id: j };
  
      for (let i = 0; i < numColumns; i++) {
        data[`Width${i + 1}`] = rows[j][2 * i];
        data[`Height${i + 1}`] = rows[j][2 * i + 1];
      }
  
      result.push(data);
    }
  
    return result;
  }

  export function convertCableTraySysqueSizeRangeVMToString(sysqueSizeRangeItems: SysqueSizeRangeItemsVM[]): string {
    let outputString = '';
  
    for (let i = 0; i < sysqueSizeRangeItems.length; i++) {
      const data = sysqueSizeRangeItems[i];
  
      for (let j = 1; j <= Object.keys(data).length - 1; j += 2) {
        outputString += `${data[`Width${Math.ceil(j / 2)}`]}${'x'}${data[`Height${Math.ceil(j / 2)}`]}`;
  
        if (j !== Object.keys(data).length - 2) {
          outputString += 'x';
        }
      }
  
      if (i !== sysqueSizeRangeItems.length - 1) {
        outputString += ',';
      }
    }
  
    return outputString;
  }

  export function  getCableTrayConnectors(): connectorDescription[] {
    return [ {
        connector: 'Plain End',
        connectsTo: 'Female End',
        notation: 200

    },
    {
        connector: 'Female End',
        connectsTo: 'Plain End',
        notation: 201
    },
    {
        connector: 'Flanged End',
        connectsTo: 'Flanged End',
        notation: 202
    }

] as connectorDescription[];
}
//#endregion