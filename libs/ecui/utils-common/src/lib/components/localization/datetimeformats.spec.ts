import { DateTimeFormats } from './datetimeformats';
import { LocaleId, LocalizationManager } from './LocalizationManager';

describe('DateTimeFormats', () => {
  const dtf = new DateTimeFormats(new LocalizationManager());

  beforeEach(() => {});

  it('should handler default', () => {
    dtf.localeId = new LocaleId('en-US');
    console.log('locale: ' + JSON.stringify(dtf.localeId));
    expect(dtf.use24HourTime).toBe(false);
    expect(dtf.wijmoDateAndTimeControlFormat).toBe('dddd, MMMM dd yyyy hh:mm:ss tt');
    expect(dtf.wijmoDateControlFormat).toBe('dddd, MMMM dd yyyy');
    expect(dtf.wijmoDateFormat).toBe('dddd, MMMM dd, yyyy');
    expect(dtf.wijmoTimeControlFormat).toBe('hh:mm:ss tt');
  });

});
