import { Pipe, PipeTransform } from '@angular/core';
import { ViewRec} from '../view/ViewUtils'
import { LocaleFormats } from '../data/Region'
//import { Logger } from "common/logging/Logger"
import { TwineException } from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException'

// TODO: Is it possible to seperate this from wijmo?
import { DataType } from 'wijmo/wijmo'
import { Column } from 'wijmo/wijmo.grid'
import { Row } from '../view/ViewTable'
//import { Row } from 'wijmo/wijmo.grid'

/**
 * Formats a spreadsheet grid value according to the row and column information.
 */
@Pipe({ name: 'formatGridValue' })
export class FormatGridValuePipe implements PipeTransform {
    transform(value: any, column: Column, row: Row): any {
        let dataType: DataType = column.dataType;
        let result: any = value;
        let typeofValue = typeof value;
        let isUndefined = false;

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
            isUndefined = true;

        if (!isUndefined && column.dataType != dataType)
            TwineException.logException("FormatGridValuePipe(): Figure out why type does not match on field:" + column.binding);

        let viewRec: ViewRec | undefined;
        if (row && row.dataItem)
            viewRec = row.dataItem;

        // detect undefined or null and give the record an opportunity to specify behavior
        if (isUndefined) {

            if (viewRec) {
                value = viewRec.displayUndefinedOrNullAs(column.binding, column.dataType, value === null);

                typeofValue = typeof value;

                // if displayUndefinedOrNullAs() return undefiend or null, just display an empty string
                if (typeofValue === "undefined" || value === null) {
                    dataType = DataType.String;
                    value = "";
                } else if (typeofValue === "string") {
                    dataType = DataType.String;
                } else if (typeofValue === "number") {
                    dataType = DataType.Number;
                } else if (typeofValue === "boolean") {
                    dataType = DataType.Boolean;
                } else if (value instanceof Date) {
                    dataType = DataType.Date;
                }

                result = value;
            }
        }

        if (dataType === DataType.Number) {
            result = LocaleFormats.getFormattedNumberText(value, column.format, viewRec);
        } else if (dataType === DataType.Boolean) {
            result = LocaleFormats.getFormattedBooleanText(value, column.format);
        } else if (dataType === DataType.Date) { //TODO: Dates are weird....
            result = LocaleFormats.getFormattedDateText(value, column.format);
        }

        return result;
    }
}