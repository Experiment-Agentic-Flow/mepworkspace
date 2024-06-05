/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SysqueSizeRangeItemsVM } from "libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm";
import { connectorDescription } from "libs/sysque/toolbelt/feature/src/lib/models/family-information-model";

//#region CableTray
export function convertCableTrayStringToSysqueSizeRangeVM(inputString: string): SysqueSizeRangeItemsVM[] {
  const stringRows = inputString.trim().split(',');

  const result: SysqueSizeRangeItemsVM[] = [];

  for (let j = 0; j < stringRows.length; j++) {
    const data: SysqueSizeRangeItemsVM = { id: j };
    if (stringRows[j].includes('*')) {
      data.isChecked = 0;
      stringRows[j] = stringRows[j].replace('*', '');
    } else {
      data.isChecked = 1;
    }
    const rows = stringRows[j].trim().split('x');
    const numColumns = rows.length / 2;

    for (let i = 0; i < numColumns; i++) {
      data[`Width${i + 1}`] = Number(rows[2 * i]);
      data[`Height${i + 1}`] = Number(rows[2 * i + 1]);
    }

    result.push(data);
  }

  return result;
}

export function convertCableTraySysqueSizeRangeVMToString(sysqueSizeRangeItems: SysqueSizeRangeItemsVM[]): string {
  let outputString = '';

  for (let i = 0; i < sysqueSizeRangeItems.length; i++) {
    const data = sysqueSizeRangeItems[i];

    for (let j = 2; j <= Object.keys(data).length - 1; j += 2) {
      outputString += `${data[`Width${Math.ceil(j / 2)}`]}${'x'}${data[`Height${Math.ceil(j / 2)}`]}`;

      if (j !== Object.keys(data).length - 2) {
        outputString += 'x';
      }
      if (data.isChecked === 0) {
        outputString += '*';
      }
    }

    if (i !== sysqueSizeRangeItems.length - 1) {
      outputString += ',';
    }
  }

  return outputString;
}

export function getCableTrayConnectors(): connectorDescription[] {
  return [{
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

//#region Conduit
export function convertConduitStringToSysqueSizeRangeVM(inputString: string): SysqueSizeRangeItemsVM[] {
  const stringRows = inputString.trim().split(',');

  const result: SysqueSizeRangeItemsVM[] = [];

  for (let j = 0; j < stringRows.length; j++) {
    const data: SysqueSizeRangeItemsVM = { id: j };
    if (stringRows[j].includes('*')) {
      data.isChecked = 0;
      stringRows[j] = stringRows[j].replace('*', '');
    } else {
      data.isChecked = 1;
    }
    const rows = stringRows[j].trim().split('x');

    for (let i = 0; i < rows.length; i++) {
      data[`Diameter${i + 1}`] = Number(rows[i]);
    }

    result.push(data);
  }

  return result;
}

export function convertConduitSysqueSizeRangeVMToString(sysqueSizeRangeItems: SysqueSizeRangeItemsVM[]): string {
  let outputString = '';

  for (let i = 0; i < sysqueSizeRangeItems.length; i++) {
    const data = sysqueSizeRangeItems[i];
    let isFirstDiameter = true;

    for (const key in data) {
      if (key.startsWith('Diameter')) {
        if (!isFirstDiameter) {
          outputString += 'x';
        }
        outputString += `${data[key]}`;
        isFirstDiameter = false;
      }
    }

    if (data.isChecked === 0) {
      outputString += '*';
    }

    if (i !== sysqueSizeRangeItems.length - 1) {
      outputString += ',';
    }
  }

  return outputString;
}

export function getConduitConnectors(): connectorDescription[] {
  return [{
    connector: 'Male Threads',
    connectsTo: 'Female Threads',
    notation: 100
  },
  {
    connector: 'Female Threads',
    connectsTo: 'Male Threads',
    notation: 101
  },
  {
    connector: 'Compression Male',
    connectsTo: 'Compression Female',
    notation: 102
  },
  {
    connector: 'Compression Female',
    connectsTo: 'Compression Male',
    notation: 103
  },
  {
    connector: 'PVC Plain',
    connectsTo: 'PVC Socket',
    notation: 104
  },
  {
    connector: 'PVC Socket',
    connectsTo: 'PVC Plain',
    notation: 105
  },
  {
    connector: 'Plain',
    connectsTo: 'Bell',
    notation: 106
  },
  {
    connector: 'Bell',
    connectsTo: 'Plain',
    notation: 107
  },
  {
    connector: 'Knockout Male',
    connectsTo: 'Knockout Female',
    notation: 108
  },
  {
    connector: 'Knockout Female',
    connectsTo: 'Knockout Male',
    notation: 109
  }
  ] as connectorDescription[];
}

export function getJunctionBoxConnectors(): connectorDescription[] {
  return [{
    connector: 'Knockout Male',
    connectsTo: 'Knockout Female',
    notation: 108
  },
  {
    connector: 'Knockout Female',
    connectsTo: 'Knockout Male',
    notation: 109
  }];

}