/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { connectorDescription } from 'libs/sysque/toolbelt/feature/src/lib/models/family-information-model';
import { convertCableTrayStringToSysqueSizeRangeVM, convertCableTraySysqueSizeRangeVMToString, convertConduitStringToSysqueSizeRangeVM, convertConduitSysqueSizeRangeVMToString, convertFeetToMm, convertFieldFabStringToSysqueSizeRangeVM, convertHandAndMachineBendStringToSysqueSizeRangeVM, convertKickHandAndMachineBendStringToSysqueSizeRangeVM, convertMmToFeet, convertSysqueSizeRangeItemsVMToFieldFab, convertSysqueSizeRangeItemsVMToKickHandAndMachineBendString, convertSysqueSizeRangeVMToHandAndMachineBendString, getCableTrayConnectors, getConduitConnectors, getJunctionBoxConnectors } from './family-information.utils';
import { SysqueSizeRangeItemsVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm';
import { FieldFabConduitSizeRangeVM, HandAndMachineBendSizeRangeVM, KickHandAndMachineBendSizeRangeVM } from "../../../../toolbelt/feature/src/lib/components/add-family-information/add-family-information-types";

describe('Family Information Utils', () => {

  it('should convert a string to SysqueSizeRangeVM array', () => {
    const inputString = '10x20,30x40*';
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Width1: 10, Height1: 20 },
      { id: 1, isChecked: 0, Width1: 30, Height1: 40 },
    ];

    expect(convertCableTrayStringToSysqueSizeRangeVM(inputString)).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a string', () => {
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Width1: 10, Height1: 20 },
      { id: 1, isChecked: 0, Width1: 30, Height1: 40 },
    ];
    const expectedOutput = '10x20,30x40*';

    expect(convertCableTraySysqueSizeRangeVMToString(input)).toEqual(expectedOutput);
  });

  it('should return cable tray connectors', () => {
    const expectedOutput = [{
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

    expect(getCableTrayConnectors()).toEqual(expectedOutput);
  });

  it('should convert a string to SysqueSizeRangeVM array', () => {
    const inputString = '10x20,30x40*';
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Diameter1: 10, Diameter2: 20 },
      { id: 1, isChecked: 0, Diameter1: 30, Diameter2: 40 }
    ];

    expect(convertConduitStringToSysqueSizeRangeVM(inputString)).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a string', () => {
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Diameter1: 10, Diameter2: 20 },
      { id: 1, isChecked: 0, Diameter1: 30, Diameter2: 40 }
    ];
    const expectedOutput = '10x20,30x40*';

    expect(convertConduitSysqueSizeRangeVMToString(input)).toEqual(expectedOutput);
  });

  it('should return conduit connectors', () => {
    const expectedOutput = [{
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

    expect(getConduitConnectors()).toEqual(expectedOutput);
  });

  it('should convert a FieldFabConduitSizeRangeVM to SysqueSizeRangeVM array', () => {
    const input = new FieldFabConduitSizeRangeVM('1,1*', '2,2*', '3,3*', '4,4*');
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, 'Diameter': 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
      { id: 1, isChecked: 0, 'Diameter': 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 }
    ];

    expect(convertFieldFabStringToSysqueSizeRangeVM(input)).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a FieldFabConduitSizeRangeVM', () => {
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, 'Diameter': 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
      { id: 1, isChecked: 0, 'Diameter': 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 }
    ];
    const expectedOutput = new FieldFabConduitSizeRangeVM('1,1*', '2,2*', '3,3*', '4,4*');
    expect(convertSysqueSizeRangeItemsVMToFieldFab(input)).toEqual(expectedOutput);
  });

  it('should convert a HandAndMachineBendSizeRangeVM to SysqueSizeRangeVM array for saddle', () => {
    const input = new HandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '4,4*', '5,5*');
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Lead Length': 3, 'Lead Out Length': 4, 'Take Up': 5 },
      { id: 1, isChecked: 0, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Lead Length': 3, 'Lead Out Length': 4, 'Take Up': 5 }
    ];

    expect(convertHandAndMachineBendStringToSysqueSizeRangeVM(input, 'saddle')).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a HandAndMachineBendSizeRangeVM for saddle', () => {
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Lead Length': 3, 'Lead Out Length': 4, 'Take Up': 5 },
      { id: 1, isChecked: 0, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Lead Length': 3, 'Lead Out Length': 4, 'Take Up': 5 }
    ];
    const expectedOutput = new HandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '4,4*', '5,5*');
    expect(convertSysqueSizeRangeVMToHandAndMachineBendString(input, 'saddle')).toEqual(expectedOutput);
  });

  it('should convert a HandAndMachineBendSizeRangeVM to SysqueSizeRangeVM array for stub', () => {
    const input = new HandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '4,4*', '5,5*');
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, 'Maximum Tail Length': 4, 'Deduct': 5 },
      { id: 1, isChecked: 0, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, 'Maximum Tail Length': 4, 'Deduct': 5 }
    ];

    expect(convertHandAndMachineBendStringToSysqueSizeRangeVM(input, 'stub machine bend')).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a HandAndMachineBendSizeRangeVM for stub', () => {
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, 'Maximum Tail Length': 4, 'Deduct': 5 },
      { id: 1, isChecked: 0, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, 'Maximum Tail Length': 4, 'Deduct': 5 }
    ];
    const expectedOutput = new HandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '4,4*', '5,5*');
    expect(convertSysqueSizeRangeVMToHandAndMachineBendString(input, 'stub machine bend')).toEqual(expectedOutput);
  });

  it('should convert a KickHandAndMachineBendSizeRangeVM to SysqueSizeRangeVM array for stub', () => {
    const input = new KickHandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '5,5*');
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, 'Deduct': 5 },
      { id: 1, isChecked: 0, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, 'Deduct': 5 }
    ];

    expect(convertKickHandAndMachineBendStringToSysqueSizeRangeVM(input)).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a KickHandAndMachineBendSizeRangeVM for stub', () => {
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, 'Deduct': 5 },
      { id: 1, isChecked: 0, 'Diameter1': 1, 'Diameter2': 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, 'Deduct': 5 }
    ];
    const expectedOutput = new KickHandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '5,5*');
    expect(convertSysqueSizeRangeItemsVMToKickHandAndMachineBendString(input)).toEqual(expectedOutput);
  });

  it('should return junctionBox connectors', () => {
    const expectedOutput = [{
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

    expect(getJunctionBoxConnectors()).toEqual(expectedOutput);
  });

  it('should convert a feet to mm', () => {
    const input = 1;
    const expectedOutput = 304.8;

    expect(convertFeetToMm(input)).toEqual(expectedOutput);
  });

  it('should convert a mm to feet', () => {
    const input = 304.8;
    const expectedOutput = 1;

    expect(convertMmToFeet(input)).toEqual(expectedOutput);
  });
});

