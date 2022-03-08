import { DateFormatter } from './date-formatter';

describe('EstimateGridColumnDefinition', () => {
  it('should format date', () => {
    const expectedDate = '09/24/2020';
    const date = new Date(2020, 8, 24);

    const result = DateFormatter.getDateFormatter(false, 'en').formatter(date);
    expect(result).toEqual(expectedDate);
  });
  it('should format date with time', () => {
    const expectedDate = '09/24/2020, 08:20 AM';
    const date = new Date(2020, 8, 24, 8, 20, 30);

    const result = DateFormatter.getDateFormatter(true, 'en').formatter(date);
    expect(result).toEqual(expectedDate);
  });

  it('should return date if date is valid while parsing it', () => {
    const date = new Date(2020, 8, 24);
    spyOn(DateFormatter.dateFns, 'parse').and.returnValues(date);
    spyOn(DateFormatter.dateFns, 'isValid').and.returnValues(true);
    spyOn(DateFormatter.dateFns, 'toDate').and.callThrough();

    const result = DateFormatter.getDateFormatter(false, 'en').parser(date);

    expect(result).toEqual(date);
  });

  it('should return empty string if date is not valid while parsing it', () => {
    const date = 'invalid date';
    spyOn(DateFormatter.dateFns, 'parse').and.returnValues(date);
    spyOn(DateFormatter.dateFns, 'isValid').and.returnValues(false);
    spyOn(DateFormatter.dateFns, 'toDate').and.callThrough();

    const result = DateFormatter.getDateFormatter(false, 'en').parser(date);

    expect(result).toEqual('');
  });
});
