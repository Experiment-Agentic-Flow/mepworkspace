import { FieldInfo } from './fieldinfo'

export interface ColumnInfo extends FieldInfo {
    label: string;
    hidden: boolean;
    visible: boolean; // this is usually just "! hidden", but not necessarily.  "hidden" is user-settable state, whereas visible is used by the grid
    locked: boolean;
    placeholder?: string
}

