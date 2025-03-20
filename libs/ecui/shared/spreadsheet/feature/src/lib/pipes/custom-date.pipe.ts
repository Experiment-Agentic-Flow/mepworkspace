import { Pipe, PipeTransform } from '@angular/core';
import { FormatParse } from '@hcworkspace/ecui/utils-common';

/**
 * Formats a spreadsheet grid value according to the row and column information.
 */
@Pipe({
  name: 'customdate',
  standalone: false
})
export class CustomDatePipe implements PipeTransform {
    transform(value: string, format: string): string {
        const result = FormatParse.getFormattedDateText(value, format);    
        return result;
    }
}

