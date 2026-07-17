import { isValid, parse, toDate } from 'date-fns';
import { DateFnsType } from '../../../models/date-fns-type';

export const dateFns: DateFnsType = { isValid, parse, toDate };
export const getDateFormatter = (includeTime: boolean, activeLanguage: string) => {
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
      const date = dateFns.parse(value, 's', new Date());
      return dateFns.isValid(date) ? dateFns.toDate(date) : '';
    },
  };
  return dateFormatter;
};
