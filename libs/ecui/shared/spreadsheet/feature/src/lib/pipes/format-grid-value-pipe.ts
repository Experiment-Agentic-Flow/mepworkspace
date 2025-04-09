import { Pipe, PipeTransform } from '@angular/core';
import { FormatValue } from '@hcworkspace/ecui/utils-common';
import { ViewColumn } from '@hcworkspace/ecui/ui-common';
import { ViewRow } from '@hcworkspace/ecui/ui-common'

/**
 * Formats a spreadsheet grid value according to the row and column information.
 */
@Pipe({
  name: 'formatGridValue',
  standalone: false
})
export class FormatGridValuePipe implements PipeTransform {
    transform(value: any, column: ViewColumn, row: ViewRow): string {
        if (row === undefined || column === undefined)
          return "";
      
        return FormatValue.format(row.dataItem, value, column.binding, column.dataType, column.format);
    }
}

