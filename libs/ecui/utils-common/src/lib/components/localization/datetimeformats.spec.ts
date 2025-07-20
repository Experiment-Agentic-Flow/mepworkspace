import { DateTimeFormats } from './datetimeformats';

describe('DateTimeFormats', () => {
  const dtf = new DateTimeFormats();

  beforeEach(() => {});

  it('should handler default', () => {
    
    spyOn(dtf, "getLocale").and.returnValue("en-US");

    expect(dtf.localeId.primary).toBe("en");
    expect(dtf.use24HourTime).toBe(false);
    expect(dtf.wijmoDateAndTimeControlFormat).toBe('MM/dd/yyyy hh:mm:ss tt');
    expect(dtf.wijmoDateAndTimeControlFormatShort).toBe('MM/dd/yyyy hh:mm tt');
    expect(dtf.wijmoDateControlFormat).toBe('MM/dd/yyyy');
    expect(dtf.wijmoDateControlFormatShort).toBe('MM/dd/yyyy');
    expect(dtf.wijmoTimeControlFormat).toBe('hh:mm:ss tt');
    expect(dtf.wijmoTimeControlFormatShort).toBe('hh:mm tt');
  });

  it('should handler dutch', () => {
    
    spyOn(dtf, "getLocale").and.returnValue("nl");

    expect(dtf.localeId.primary).toBe("nl");
    expect(dtf.use24HourTime).toBe(true);
    expect(dtf.wijmoDateAndTimeControlFormat).toBe('yyyy-MM-dd HH:mm:ss');
    expect(dtf.wijmoDateAndTimeControlFormatShort).toBe('yyyy-MM-dd HH:mm:ss');
    expect(dtf.wijmoDateControlFormat).toBe('yyyy-MM-dd');
    expect(dtf.wijmoDateControlFormatShort).toBe('yyyy-MM-dd');
    expect(dtf.wijmoTimeControlFormat).toBe('HH:mm:ss');
    expect(dtf.wijmoTimeControlFormatShort).toBe('HH:mm');    
  });
});
