import { Pipe, PipeTransform } from '@angular/core';

export class ConstantDateFormat {
    static readonly DATE_FMT = 'dd/MMM/yyyy';
    static readonly DATE_TIME_FMT = `${ConstantDateFormat.DATE_FMT} hh:mm:ss`;
    static readonly DATE_TIME_FMT_Day = 'dddd mmmm dS yyyy';
}

@Pipe({
    name: 'datePipe'
})
export class DateFormatPipe implements PipeTransform {  
    transform(value: any): any {    
        if (value == null || value == '' || value === undefined)
            return null;

        let datValue = new Date(value);
        var dateFormat = require('dateformat');
        value = dateFormat(datValue, ConstantDateFormat.DATE_TIME_FMT_Day);
        return value;
    }
}
