import { isValid, parse, toDate } from 'date-fns';
import { DateFnsType } from '../../../models/date-fns-type';

export class DateFormatter {
  static dateFns: DateFnsType = { isValid, parse, toDate };
  public static getDateFormatter(includeTime, activeLanguage) {
    let dateOptions = {};
    if (includeTime) {
      dateOptions = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' };
    } else {
      dateOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
    }

    const dateFormatter = {
      formatter: (date) => {
        const value = new Intl.DateTimeFormat(activeLanguage, dateOptions).format(date);
        return value;
      },
      parser: (value) => {
        const date = this.dateFns.parse(value, 's', new Date());
        return this.dateFns.isValid(date) ? this.dateFns.toDate(date) : '';
      },
    };
    return dateFormatter;
  }
}
