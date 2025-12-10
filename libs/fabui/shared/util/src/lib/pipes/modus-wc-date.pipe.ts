import {Pipe, PipeTransform} from '@angular/core';
@Pipe({
  name: 'modusWcDateFormat',
})
export class ModusWcDateFormatPipe implements PipeTransform {
  
	transform(value: string | Date, format: string, reverse: boolean = false): string {

		if (typeof value !== 'string') {
			return ``;
		}
	
		if (reverse === false) {
			//--- from ISO to formatted date string
			const cdate = new Date(value);
			if (Number.isNaN(cdate.valueOf()) || cdate.toISOString() !== value) {
				return ``;
			}
			const year  = cdate.getFullYear();
			const month = (cdate.getMonth() + 1).toString().padStart(2, '0');
			const day   = cdate.getDate().toString().padStart(2, '0');
			switch ( format ) {
				case 'dd-mm-yyyy':
					return `${day}-${month}-${year}`;
				case 'dd/mm/yyyy':
					return `${day}/${month}/${year}`;
				case 'yyyy/mm/dd':
					return `${year}/${month}/${day}`;
				case 'yyyy-mm-dd':
					return `${year}-${month}-${day}`;
			}
			return ``;
		} else {
			//--- from formatted date string to ISO
			var _a: any;
			if (!value) {
				return ``;
			}
			let yearStr: string = '', monthStr: string = '', dayStr: string = '';
			const separator = ((_a = format) === null || _a === void 0 ? void 0 : _a.includes('/')) ? '/' : '-';
			const parts = value.split(separator);
			if (parts.length !== 3) {
				return ``;
			}
			if (format === 'dd-mm-yyyy' || format === 'dd/mm/yyyy') {
				[dayStr, monthStr, yearStr] = parts;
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
			const currentDate = new Date();
			const date = new Date(year, month, day, currentDate.getHours(), currentDate.getMinutes(), currentDate.getSeconds(), currentDate.getMilliseconds());
			if (date.getFullYear() !== year ||
				date.getMonth() !== month ||
				date.getDate() !== day) {
				return ``;
			}
			return date.toISOString();
		}
	
	}
	
}
