import { Pipe, PipeTransform } from '@angular/core';
import { ViewRec} from '../view/ViewRec'
import { LocaleFormats } from '../util/Region'
//import { Logger } from "common/logging/Logger"
import { TwineException } from '../services/TwineException'

// TODO: Is it possible to seperate this from wijmo?
import { DataType } from '../field/DataType'
import { Column } from '@grapecity/wijmo.grid'
import { ViewRow } from '../view/ViewRow'
//import { Row } from '@grapecity/wijmo.grid'

/**
 * Formats a spreadsheet grid value according to the row and column information.
 */
@Pipe({ name: 'formatGridValue' })
export class FormatGridValuePipe implements PipeTransform {
    transform(value: any, column: Column, row: ViewRow): string {
        if (row == undefined || column == undefined)
          return "";
      
        return FormatGridValue.format(row.dataItem, value, column.binding, column.dataType, column.format);
    }
}

export class FormatGridValue {
    static format(dataItem: object, value: any, fieldName: string, dataTypeExpected: DataType, formatString: string): string {
        let result = "";
        let typeofValue = typeof value;
        let isValueUndefined = false;
        let dataType = dataTypeExpected;

        if (dataType === DataType.Object || dataType === DataType.Array)
            return "";

        // double check the datatype as specified by the grid
        if (typeofValue === "number")
            dataType = DataType.Number;
        else if (typeofValue === "boolean")
            dataType = DataType.Boolean;
        else if (value instanceof Date)
            dataType = DataType.Date;
        else if (value == undefined)
            isValueUndefined = true;

        if (!isValueUndefined && dataTypeExpected != dataType)
            TwineException.logException("FormatGridValuePipe(): Figure out why type does not match on field:" + fieldName);

        // detect undefined or null and give the record an opportunity to specify behavior
        if (isValueUndefined) {

            if (dataItem) {
                value = this.displayUndefinedOrNullAs(fieldName, dataTypeExpected, value === null);

                typeofValue = typeof value;

                // if displayUndefinedOrNullAs() return undefiend or null, just display an empty string
                if (typeofValue === "undefined" || value === null) {
                    dataType = DataType.String;
                    value = "";
                } else if (typeofValue === "string") {
                    dataType = DataType.String;
                    result = value;
                } else if (typeofValue === "number") {
                    dataType = DataType.Number;
                } else if (typeofValue === "boolean") {
                    dataType = DataType.Boolean;
                } else if (value instanceof Date) {
                    dataType = DataType.Date;
                }

            }
        }

        if (dataType === DataType.String) {
            result = value;
        } else if (dataType === DataType.Number) {
            result = LocaleFormats.getFormattedNumberText(value, formatString, dataItem);
        } else if (dataType === DataType.Boolean) {
            result = LocaleFormats.getFormattedBooleanText(value, formatString);
        } else if (dataType === DataType.Date) { //TODO: Dates are weird....
            result = LocaleFormats.getFormattedDateText(value, formatString);
        }

        return result;
    }

    static displayUndefinedOrNullAs(fieldName: string, dataType: DataType, isNull: boolean): any {
        let result: any = "";

        if (dataType === DataType.Number) {
            result = 0;
        } else if (dataType === DataType.Boolean) {
            result = false;
        }

        return result;
    }

}

