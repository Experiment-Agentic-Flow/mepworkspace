/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { connectorDescription } from 'libs/sysque/toolbelt/feature/src/lib/models/family-information-model';
import {
  convertCableTrayStringToSysqueSizeRangeVM,
  convertCableTraySysqueSizeRangeVMToString,
  convertConduitStringToSysqueSizeRangeVM,
  convertConduitSysqueSizeRangeVMToString,
  convertFeetToMm,
  convertFieldFabStringToSysqueSizeRangeVM,
  convertHandAndMachineBendStringToSysqueSizeRangeVM,
  convertMmToFeet,
  convertSysqueSizeRangeItemsVMToFieldFab,
  convertSysqueSizeRangeVMToHandAndMachineBendString,
  getCableTrayConnectors,
  getConduitConnectors,
  getJunctionBoxConnectors,
  getUserCustomContentConnectors,
  getDeviceEquipmentConnectors,
  applyChangesForLineGraphics,
  applyCreateServiceTypeChanges,
  applyDeleteServiceTypeChanges,
  convertKickHandAndMachineBendStringToSysqueSizeRangeVM,
  convertSysqueSizeRangeItemsVMToKickHandAndMachineBendString,
  convertIntARGBToRGBHex,
  convertRGBHexToIntARGB,
  convertRGBAStringToIntARGB,
} from './family-information.utils';
import { SysqueSizeRangeItemsVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm';
import {
  FieldFabConduitSizeRangeVM,
  HandAndMachineBendSizeRangeVM,
  KickHandAndMachineBendSizeRangeVM,
} from '../../../../toolbelt/feature/src/lib/components/add-family-information/add-family-information-types';
import { IFamilyInformationItem } from '../../../feature/src/lib/components/add-family-information/add-family-information-types';
import { LineGraphicsDialogConfig } from '../../../feature/src/lib/components/add-family-information/line-graphics';

describe('Family Information Utils', () => {
  it('should convert a string to SysqueSizeRangeVM array', () => {
    // Arrange
    const inputString = '10x20,30x40*';
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Width1: 10, Height1: 20 },
      { id: 1, isChecked: 0, Width1: 30, Height1: 40 },
    ];

    // Act & Assert
    expect(convertCableTrayStringToSysqueSizeRangeVM(inputString)).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a string', () => {
    // Arrange
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Width1: 10, Height1: 20 },
      { id: 1, isChecked: 0, Width1: 30, Height1: 40 },
    ];
    const expectedOutput = '10x20,30x40*';

    // Act & Assert
    expect(convertCableTraySysqueSizeRangeVMToString(input)).toEqual(expectedOutput);
  });

  it('should return cable tray connectors', () => {
    // Arrange
    const expectedOutput = [
      {
        connector: 'Plain End',
        connectsTo: 'Female End',
        notation: 200,
      },
      {
        connector: 'Female End',
        connectsTo: 'Plain End',
        notation: 201,
      },
      {
        connector: 'Flanged End',
        connectsTo: 'Flanged End',
        notation: 202,
      },
    ] as connectorDescription[];

    // Act & Assert
    expect(getCableTrayConnectors()).toEqual(expectedOutput);
  });

  it('should convert a string to SysqueSizeRangeVM array', () => {
    // Arrange
    const inputString = '10x20,30x40*';
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Diameter1: 10, Diameter2: 20 },
      { id: 1, isChecked: 0, Diameter1: 30, Diameter2: 40 },
    ];

    // Act & Assert
    expect(convertConduitStringToSysqueSizeRangeVM(inputString)).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a string', () => {
    // Arrange
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Diameter1: 10, Diameter2: 20 },
      { id: 1, isChecked: 0, Diameter1: 30, Diameter2: 40 },
    ];
    const expectedOutput = '10x20,30x40*';

    // Act & Assert
    expect(convertConduitSysqueSizeRangeVMToString(input)).toEqual(expectedOutput);
  });

  it('should return conduit connectors', () => {
    // Arrange
    const expectedOutput = [
      {
        connector: 'Male Threads',
        connectsTo: 'Female Threads',
        notation: 100,
      },
      {
        connector: 'Female Threads',
        connectsTo: 'Male Threads',
        notation: 101,
      },
      {
        connector: 'Compression Male',
        connectsTo: 'Compression Female',
        notation: 102,
      },
      {
        connector: 'Compression Female',
        connectsTo: 'Compression Male',
        notation: 103,
      },
      {
        connector: 'PVC Plain',
        connectsTo: 'PVC Socket',
        notation: 104,
      },
      {
        connector: 'PVC Socket',
        connectsTo: 'PVC Plain',
        notation: 105,
      },
      {
        connector: 'Plain',
        connectsTo: 'Bell',
        notation: 106,
      },
      {
        connector: 'Bell',
        connectsTo: 'Plain',
        notation: 107,
      },
      {
        connector: 'Knockout Male',
        connectsTo: 'Knockout Female',
        notation: 108,
      },
      {
        connector: 'Knockout Female',
        connectsTo: 'Knockout Male',
        notation: 109,
      },
    ] as connectorDescription[];

    // Act & Assert
    expect(getConduitConnectors()).toEqual(expectedOutput);
  });

  it('should convert a FieldFabConduitSizeRangeVM to SysqueSizeRangeVM array', () => {
    // Arrange
    const input = new FieldFabConduitSizeRangeVM('1,1*', '2,2*', '3,3*', '4,4*');
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
      { id: 1, isChecked: 0, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
    ];

    // Act & Assert
    expect(convertFieldFabStringToSysqueSizeRangeVM(input)).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a FieldFabConduitSizeRangeVM', () => {
    // Arrange
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
      { id: 1, isChecked: 0, Diameter: 1, 'Bend Radius': 2, 'Lead Length': 3, 'Take Up': 4 },
    ];
    const expectedOutput = new FieldFabConduitSizeRangeVM('1,1*', '2,2*', '3,3*', '4,4*');

    // Act & Assert
    expect(convertSysqueSizeRangeItemsVMToFieldFab(input)).toEqual(expectedOutput);
  });

  it('should convert a HandAndMachineBendSizeRangeVM to SysqueSizeRangeVM array for saddle', () => {
    // Arrange
    const input = new HandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '4,4*', '5,5*');
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      {
        id: 0,
        isChecked: 1,
        Diameter1: 1,
        Diameter2: 1,
        'Bend Radius': 2,
        'Lead Length': 3,
        'Lead Out Length': 4,
        'Take Up': 5,
      },
      {
        id: 1,
        isChecked: 0,
        Diameter1: 1,
        Diameter2: 1,
        'Bend Radius': 2,
        'Lead Length': 3,
        'Lead Out Length': 4,
        'Take Up': 5,
      },
    ];

    // Act & Assert
    expect(convertHandAndMachineBendStringToSysqueSizeRangeVM(input, 'saddle')).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a HandAndMachineBendSizeRangeVM for saddle', () => {
    // Arrange
    const input: SysqueSizeRangeItemsVM[] = [
      {
        id: 0,
        isChecked: 1,
        Diameter1: 1,
        Diameter2: 1,
        'Bend Radius': 2,
        'Lead Length': 3,
        'Lead Out Length': 4,
        'Take Up': 5,
      },
      {
        id: 1,
        isChecked: 0,
        Diameter1: 1,
        Diameter2: 1,
        'Bend Radius': 2,
        'Lead Length': 3,
        'Lead Out Length': 4,
        'Take Up': 5,
      },
    ];
    const expectedOutput = new HandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '4,4*', '5,5*');

    // Act & Assert
    expect(convertSysqueSizeRangeVMToHandAndMachineBendString(input, 'saddle')).toEqual(expectedOutput);
  });

  it('should convert a HandAndMachineBendSizeRangeVM to SysqueSizeRangeVM array for stub', () => {
    // Arrange
    const input = new HandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '4,4*', '5,5*');
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      {
        id: 0,
        isChecked: 1,
        Diameter1: 1,
        Diameter2: 1,
        'Bend Radius': 2,
        'Minimum Stub Length': 3,
        'Maximum Tail Length': 4,
        Deduct: 5,
      },
      {
        id: 1,
        isChecked: 0,
        Diameter1: 1,
        Diameter2: 1,
        'Bend Radius': 2,
        'Minimum Stub Length': 3,
        'Maximum Tail Length': 4,
        Deduct: 5,
      },
    ];

    // Act & Assert
    expect(convertHandAndMachineBendStringToSysqueSizeRangeVM(input, 'stub machine bend')).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a HandAndMachineBendSizeRangeVM for stub', () => {
    // Arrange
    const input: SysqueSizeRangeItemsVM[] = [
      {
        id: 0,
        isChecked: 1,
        Diameter1: 1,
        Diameter2: 1,
        'Bend Radius': 2,
        'Minimum Stub Length': 3,
        'Maximum Tail Length': 4,
        Deduct: 5,
      },
      {
        id: 1,
        isChecked: 0,
        Diameter1: 1,
        Diameter2: 1,
        'Bend Radius': 2,
        'Minimum Stub Length': 3,
        'Maximum Tail Length': 4,
        Deduct: 5,
      },
    ];
    const expectedOutput = new HandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '4,4*', '5,5*');

    // Act & Assert
    expect(convertSysqueSizeRangeVMToHandAndMachineBendString(input, 'stub machine bend')).toEqual(expectedOutput);
  });

  it('should convert a KickHandAndMachineBendSizeRangeVM to SysqueSizeRangeVM array for stub', () => {
    const input = new KickHandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '5,5*');
    const expectedOutput: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Diameter1: 1, Diameter2: 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, Deduct: 5 },
      { id: 1, isChecked: 0, Diameter1: 1, Diameter2: 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, Deduct: 5 },
    ];

    expect(convertKickHandAndMachineBendStringToSysqueSizeRangeVM(input)).toEqual(expectedOutput);
  });

  it('should convert a SysqueSizeRangeVM array to a KickHandAndMachineBendSizeRangeVM for stub', () => {
    const input: SysqueSizeRangeItemsVM[] = [
      { id: 0, isChecked: 1, Diameter1: 1, Diameter2: 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, Deduct: 5 },
      { id: 1, isChecked: 0, Diameter1: 1, Diameter2: 1, 'Bend Radius': 2, 'Minimum Stub Length': 3, Deduct: 5 },
    ];
    const expectedOutput = new KickHandAndMachineBendSizeRangeVM('1x1,1x1*', '2,2*', '3,3*', '5,5*');
    expect(convertSysqueSizeRangeItemsVMToKickHandAndMachineBendString(input)).toEqual(expectedOutput);
  });

  it('should return junctionBox connectors', () => {
    // Arrange
    const expectedOutput = [
      {
        connector: 'Knockout Male',
        connectsTo: 'Knockout Female',
        notation: 108,
      },
      {
        connector: 'Knockout Female',
        connectsTo: 'Knockout Male',
        notation: 109,
      },
    ] as connectorDescription[];

    // Act & Assert
    expect(getJunctionBoxConnectors()).toEqual(expectedOutput);
  });

  it('should return user custom content connectors', () => {
    // Arrange
    const expectedOutput = [
      {
        connector: 'Male Threads',
        connectsTo: 'Female Threads',
        notation: 100,
      },
      {
        connector: 'Female Threads',
        connectsTo: 'Male Threads',
        notation: 101,
      },
      {
        connector: 'Plain',
        connectsTo: 'Bell',
        notation: 106,
      },
      {
        connector: 'Bell',
        connectsTo: 'Plain',
        notation: 107,
      },
      {
        connector: 'Knockout Male',
        connectsTo: 'Knockout Female',
        notation: 108,
      },
      {
        connector: 'Knockout Female',
        connectsTo: 'Knockout Male',
        notation: 109,
      },
    ] as connectorDescription[];

    // Act & Assert
    expect(getUserCustomContentConnectors()).toEqual(expectedOutput);
  });

  it('should return device equipment connectors', () => {
    // Arrange
    const expectedOutput = [
      {
        connector: 'Male Threads',
        connectsTo: 'Female Threads',
        notation: 100,
      },
      {
        connector: 'Female Threads',
        connectsTo: 'Male Threads',
        notation: 101,
      },
      {
        connector: 'Compression Male',
        connectsTo: 'Compression Female',
        notation: 102,
      },
      {
        connector: 'Compression Female',
        connectsTo: 'Compression Male',
        notation: 103,
      },
      {
        connector: 'PVC Plain',
        connectsTo: 'PVC Socket',
        notation: 104,
      },
      {
        connector: 'PVC Socket',
        connectsTo: 'PVC Plain',
        notation: 105,
      },
      {
        connector: 'Plain',
        connectsTo: 'Bell',
        notation: 106,
      },
      {
        connector: 'Bell',
        connectsTo: 'Plain',
        notation: 107,
      },
      {
        connector: 'Knockout Male',
        connectsTo: 'Knockout Female',
        notation: 108,
      },
      {
        connector: 'Knockout Female',
        connectsTo: 'Knockout Male',
        notation: 109,
      },
      {
        connector: 'Plain End',
        connectsTo: 'Female End',
        notation: 200,
      },
      {
        connector: 'Female End',
        connectsTo: 'Plain End',
        notation: 201,
      },
      {
        connector: 'Flanged End',
        connectsTo: 'Flanged End',
        notation: 202,
      },
    ] as connectorDescription[];

    // Act & Assert
    expect(getDeviceEquipmentConnectors()).toEqual(expectedOutput);
  });

  it('should convert a feet to mm', () => {
    // Arrange
    const input = 1;
    const expectedOutput = 304.8;

    // Act & Assert
    expect(convertFeetToMm(input)).toEqual(expectedOutput);
  });

  it('should convert a mm to feet', () => {
    // Arrange
    const input = 304.8;
    const expectedOutput = 1;

    // Act & Assert
    expect(convertMmToFeet(input)).toEqual(expectedOutput);
  });

  it('should apply line graphics changes to the item', () => {
    // Arrange
    const item: IFamilyInformationItem = {
      name: 'name',
      systemName: 'system',
      category: 'category',
    } as IFamilyInformationItem;

    const lineGraphicsDialogConfig: LineGraphicsDialogConfig = {
      currentPattern: 'pattern',
      lineWeight: 1,
      color: 'color',
      patterns: [],
      apply: () => {
        console.log('Button clicked');
      },
      close: () => {
        console.log('Button clicked');
      },
    };

    // Act
    const updatedItem = applyChangesForLineGraphics(item, lineGraphicsDialogConfig);

    // Assert
    expect(updatedItem.linePattern).toBe(lineGraphicsDialogConfig.currentPattern);
    expect(updatedItem.lineWeight).toBe(lineGraphicsDialogConfig.lineWeight.toString());
    expect(updatedItem.serviceTypeColor).toBe(lineGraphicsDialogConfig.color);
  });

  it('should call applyCreateServiceTypeChanges', () => {
    // Arrange
    const item: IFamilyInformationItem = {
      name: 'name',
      systemName: 'system',
      category: 'category',
      serviceTypes: [{ Id: '1', ServiceName: 'ServiceType' }],
    } as IFamilyInformationItem;

    const createServiceTypeDialogConfig = {
      serviceTypeName: 'ServiceType',
      serviceTypes: ['ServiceType1', 'ServiceType'],
      apply: () => {
        console.log('Button clicked');
      },
      close: () => {
        console.log('Button clicked');
      },
    };

    // Act
    const updatedServiceType = applyCreateServiceTypeChanges(item, createServiceTypeDialogConfig);

    // Assert
    expect(updatedServiceType).toStrictEqual({ Id: '2', ServiceName: 'ServiceType' });
  });

  it('should call applyDeleteServiceTypeChanges', () => {
    // Arrange
    const item = {
      serviceType: 'ServiceType',
      serviceTypes: [{ Id: '1', ServiceName: 'ServiceType' }],
    } as IFamilyInformationItem;

    // Act
    const wasDeleted = applyDeleteServiceTypeChanges(item);

    // Assert
    expect(item.serviceTypes.filter((x) => x.ServiceName)).not.toContain('ServiceType');
    expect(wasDeleted).toBe(true);
  });

  it('should convert int ARGB to RGB hex', () => {
    // Arrange
    const input = 255;
    const expectedOutput = '#0000FF';

    // Act & Assert
    expect(convertIntARGBToRGBHex(input)).toEqual(expectedOutput);
  });

  it('should convert RGB hex to int ARGB', () => {
    // Arrange
    const input = '#0000FF';
    const expectedOutput = -16776961;

    // Act & Assert
    expect(convertRGBHexToIntARGB(input)).toEqual(expectedOutput);
  });

  it('should convert RGBA string to int ARGB', () => {
    // Arrange
    const input = 'rgba(0, 0, 255, 1)';
    const expectedOutput = -16776961;

    // Act & Assert
    expect(convertRGBAStringToIntARGB(input)).toEqual(expectedOutput);
  });
});
