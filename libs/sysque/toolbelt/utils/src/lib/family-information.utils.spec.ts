/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { convertCableTrayStringToSysqueSizeRangeVM, convertCableTraySysqueSizeRangeVMToString } from './family-information.utils';
import { SysqueSizeRangeItemsVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-size-range-vm';

describe('Family Information Utils', () => {

    it('should convert a string to SysqueSizeRangeVM array', () => {
        const inputString = '10x20,30x40';
        const expectedOutput: SysqueSizeRangeItemsVM[] = [
            { id: 0, Width1: 10, Height1: 20 },
            { id: 1, Width1: 30, Height1: 40 },
        ];

        expect(convertCableTrayStringToSysqueSizeRangeVM(inputString)).toEqual(expectedOutput);
    });

    it('should convert a SysqueSizeRangeVM array to a string', () => {
        const input: SysqueSizeRangeItemsVM[] = [
            { id: 0, Width1: 10, Height1: 20 },
            { id: 1, Width1: 30, Height1: 40 },
        ];
        const expectedOutput = '10x20,30x40';

        expect(convertCableTraySysqueSizeRangeVMToString(input)).toEqual(expectedOutput);
    });
});