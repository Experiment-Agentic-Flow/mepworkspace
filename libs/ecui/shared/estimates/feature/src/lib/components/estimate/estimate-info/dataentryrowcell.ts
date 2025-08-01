import { TextInputLogicMode } from "@hcworkspace/ecui/ui-common";
import { DataEntryMode, DataType, ValueToText } from "@hcworkspace/ecui/utils-common-model";

export interface DataEntryCell {
    fieldName: string;
    fieldDisplayName: string;
    labelTranslocoKey: string;
    dataType: DataType;
    dataEntryMode: DataEntryMode;
    isReadOnly?: boolean;
    textInputLogicMode?: TextInputLogicMode;
    format?: string;
    valueToTextMap?: ValueToText[];
    colClassNumber?: number;
    minTextLength?: number;
    maxTextLength?: number;
    minNumericValue?: number;
    maxNumericValue?: number;
    dateTimeValidator?: (date: Date) => boolean
}

export interface DataEntryRow {
    dataEntryCells: DataEntryCell[];
}
