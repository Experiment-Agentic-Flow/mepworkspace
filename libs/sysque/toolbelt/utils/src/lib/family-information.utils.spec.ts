/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { connectorDescription } from 'libs/sysque/toolbelt/feature/src/lib/models/family-information-model';
import { convertCableTrayStringToSysqueSizeRangeVM, convertCableTraySysqueSizeRangeVMToString, getCableTrayConnectors } from './family-information.utils';
import { SysqueSizeRangeItemsVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm';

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
        const expectedOutput = [ {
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
            
});