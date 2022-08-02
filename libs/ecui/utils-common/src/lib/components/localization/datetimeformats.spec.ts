import { DateTimeFormats } from './datetimeformats';
import { LocaleId, LocalizationManager } from './LocalizationManager';

describe('DateTimeFormats', () => {
  const dtf = new DateTimeFormats(new LocalizationManager());

  beforeEach(() => {});

  it('should handler default', () => {
    dtf.localeId = new LocaleId('en-US');
    console.log('locale: ' + JSON.stringify(dtf.localeId));
    // expect(dtf.shortDate).toBe('MM/dd/yy');
    // expect(dtf.mediumDate).toBe('MMM dd yyyy');
    // expect(dtf.mediumTime).toBe('hh:mm a');
    // expect(dtf.shortTime).toBe('h:mm a');
    // expect(dtf.shortDateWithoutYear).toBe('MMM d');
    // expect(dtf.shortDayOfWeek).toBe('EEE');
    // expect(dtf.mediumDateAndTime).toBe('MMM dd yyyy hh:mm a');
    // expect(dtf.longDate).toBe('EEEE MMMM d yyyy');
    expect(dtf.use24HourTime).toBe(false);
    expect(dtf.wijmoDateAndTimeControlFormat).toBe('dddd, MMMM dd yyyy hh:mm:ss tt');
    expect(dtf.wijmoDateControlFormat).toBe('dddd, MMMM dd yyyy');
    expect(dtf.wijmoDateFormat).toBe('dddd, MMMM dd, yyyy');
    expect(dtf.wijmoTimeControlFormat).toBe('hh:mm:ss tt');
  });

//   it('should handler fr-FR', () => {
//     dtf.localeId = new LocaleId('fr-FR');
//     expect(dtf.mediumDate).toBe('dd-MM-yyyy');
//     expect(dtf.mediumTime).toBe('HH:mm');
//     expect(dtf.shortTime).toBe('H:mm');
//     expect(dtf.shortDateWithoutYear).toBe('d MMM');
//   });

//   it('should handler in-IN', () => {
//     dtf.localeId = new LocaleId('in-IN');
//     expect(dtf.mediumDate).toBe('dd-MM-yyyy');
//     expect(dtf.shortDate).toBe('dd-MM-yy');

//     dtf.localeId = new LocaleId('sw-SW');
//     expect(dtf.shortDate).toBe('dd/MM/yy');
//   });

//   it('should handler de-', () => {
//     const date = new DateTimeFormats(undefined);
//     dtf.localeId = new LocaleId('de-DE');
//     expect(dtf.shortDate).toBe('dd.MM.yy');
//     expect(dtf.mediumDate).toBe('dd.MM.yyyy');
//     dtf.localeId = new LocaleId('de-AT');
//     expect(dtf.mediumDate).toBe('dd.MM.yyyy');
//     dtf.localeId = new LocaleId('de-CH');
//     expect(dtf.mediumDate).toBe('dd.MM.yyyy');
//   });
});
