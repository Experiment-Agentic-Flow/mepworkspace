/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface SysqueSizeRangeVM {
    id: number;
    [key: string]: number
}

export interface ColumnsData {
    dataField: string;
    caption: string;
}

export interface SysqueSelectionVM {
    allowSelectAll?: boolean;
    deferred?: boolean;
    mode?: string;
    selectAllMode?: string;
    showCheckBoxesMode?: string;
}

export function convertSysqueSizeRangeVMToColumns(sizeRangeItems: SysqueSizeRangeVM[]): ColumnsData[] {
    const columns: ColumnsData[] = [];
        // Iterate over the keys of each data object
        Object.keys(sizeRangeItems[0]).forEach(key => {
            // Check if the key starts with 'Width' or 'Height'
            if (!key.toLowerCase().startsWith('id')) {
                columns.push({ dataField: key, caption: `${key.charAt(0).toUpperCase()}${key.slice(1)}` });
            }
        });
    return columns;
}

export function getSysqueSizeRangeVMByColumnMinValue(sizeRangeItems: SysqueSizeRangeVM[], value: number): SysqueSizeRangeVM[] {
    return sizeRangeItems.filter(row => {
        const firstColumnName = Object.keys(row)[1];
        return row[firstColumnName] >= value;
    });
}

export function getSysqueSizeRangeVMByColumnMaxValue(sizeRangeItems: SysqueSizeRangeVM[], value: number): SysqueSizeRangeVM[] {
    return sizeRangeItems.filter(row => {
        const firstColumnName = Object.keys(row)[1];
        return row[firstColumnName] <= value;
    });
}