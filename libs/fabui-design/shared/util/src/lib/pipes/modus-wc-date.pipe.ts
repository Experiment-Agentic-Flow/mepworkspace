import { Pipe, PipeTransform } from '@angular/core';
@Pipe({
  name: 'modusWcDateFormat',
  standalone: true,
})
export class ModusWcDateFormatPipe implements PipeTransform {
  isISOString(val: string): boolean {
    const d = new Date(val);
    return !Number.isNaN(d.valueOf()) && d.toISOString() === val;
  }

  isoToPicker(value: string, format: string): string {
    const cdate = new Date(value);
    if (Number.isNaN(cdate.valueOf()) || cdate.toISOString() !== value) {
      return ``;
    }
    const year = cdate.getFullYear();
    const month = (cdate.getMonth() + 1).toString().padStart(2, '0');
    const day = cdate.getDate().toString().padStart(2, '0');
    switch (format) {
      case 'dd-mm-yyyy':
        return `${day}-${month}-${year}`;
      case 'dd/mm/yyyy':
        return `${day}/${month}/${year}`;
      case 'mm/dd/yyyy':
        return `${month}/${day}/${year}`;
      case 'mm-dd-yyyy':
        return `${month}-${day}-${year}`;
      case 'yyyy/mm/dd':
        return `${year}/${month}/${day}`;
      case 'yyyy-mm-dd':
        return `${year}-${month}-${day}`;
    }
    return ``;
  }

  pickerToIso(value: string, format: string): string {
    if (!value) {
      return ``;
    }
    let yearStr: string = '',
      monthStr: string = '',
      dayStr: string = '';
    const separator = format.includes('/') ? '/' : '-';
    const parts = value.split(separator);
    if (parts.length !== 3) {
      return ``;
    }
    if (format === 'dd-mm-yyyy' || format === 'dd/mm/yyyy') {
      [dayStr, monthStr, yearStr] = parts;
    }
    if (format === 'mm-dd-yyyy' || format === 'mm/dd/yyyy') {
      [monthStr, dayStr, yearStr] = parts;
    }
    if (format === 'yyyy-mm-dd' || format === 'yyyy/mm/dd') {
      [yearStr, monthStr, dayStr] = parts;
    }
    if (yearStr.length === 0 || monthStr.length === 0 || dayStr.length === 0) {
      return ``;
    }
    const year = Number(yearStr);
    const month = typeof monthStr === 'number' ? monthStr : Number(monthStr) - 1;
    const day = Number(dayStr);
    if (Number.isNaN(year) || Number.isNaN(month) || Number.isNaN(day)) {
      return ``;
    }
    const date = new Date(year, month, day, 0, 0, 0, 0); //local time midnight
    if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
      return ``;
    }
    return date.toISOString();
  }

  transform(value: string | Date, format: string, option: string): string {
    if (option === 'datepicker') {
      //--- from ISO/Date to picker formatted date string
      let isovalue: string = '';
      if (value instanceof Date && !Number.isNaN(value.valueOf())) {
        isovalue = value.toISOString();
      }
      if (typeof value === 'string' && this.isISOString(value)) {
        isovalue = value;
      }
      //---
      if (!this.isISOString(isovalue)) {
        isovalue = '';
      }
      return this.isoToPicker(isovalue, format);
    }

    if (option === 'iso8601') {
      //--- from picker formatted date string to ISO8601
      if (typeof value !== 'string') {
        //picker input is always string
        return ``;
      }
      return this.pickerToIso(value, format);
    }

    return ``;
  }
}
