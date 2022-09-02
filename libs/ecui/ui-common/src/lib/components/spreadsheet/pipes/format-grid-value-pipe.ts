import { Pipe, PipeTransform } from '@angular/core';
import { FormatValue } from '@hcworkspace/ecui/utils-common';
import { Column } from '@grapecity/wijmo.grid'
import { ViewRow } from '../view/view-row'

/**
 * Formats a spreadsheet grid value according to the row and column information.
 */
@Pipe({ name: 'formatGridValue' })
export class FormatGridValuePipe implements PipeTransform {
    transform(value: any, column: Column, row: ViewRow): string {
        if (row === undefined || column === undefined)
          return "";
      
        return FormatValue.format(row.dataItem, value, column.binding, column.dataType, column.format);
    }
}

