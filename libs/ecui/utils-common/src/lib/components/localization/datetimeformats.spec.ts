import { DateTimeFormats } from './datetimeformats';

describe('DateTimeFormats', () => {
  const dtf = new DateTimeFormats();

  beforeEach(() => {});

  describe('getLocale', () => {
    it('should handle US english', () => {
      
      jest.spyOn(dtf, "getLocale").mockReturnValue("en-US");

      expect(dtf.localeId.primary).toBe("en");
      expect(dtf.use24HourTime).toBe(false);
      expect(dtf.wijmoDateAndTimeControlFormat).toBe('M/d/yyyy h:mm:ss tt');
      expect(dtf.wijmoDateAndTimeControlFormatShort).toBe('M/d/yyyy h:mm tt');
      expect(dtf.wijmoDateControlFormat).toBe('M/d/yyyy');
      expect(dtf.wijmoDateControlFormatShort).toBe('M/d/yyyy');
      expect(dtf.wijmoTimeControlFormat).toBe('h:mm:ss tt');
      expect(dtf.wijmoTimeControlFormatShort).toBe('h:mm tt');
    });

    it('should handle dutch', () => {
      
      jest.spyOn(dtf, "getLocale").mockReturnValue("nl");

      expect(dtf.localeId.primary).toBe("nl");
      expect(dtf.use24HourTime).toBe(true);
      expect(dtf.wijmoDateAndTimeControlFormat).toBe('dd-MM-yyyy HH:mm:ss');
      expect(dtf.wijmoDateAndTimeControlFormatShort).toBe('dd-MM-yyyy HH:mm');
      expect(dtf.wijmoDateControlFormat).toBe('dd-MM-yyyy');
      expect(dtf.wijmoDateControlFormatShort).toBe('dd-MM-yyyy');
      expect(dtf.wijmoTimeControlFormat).toBe('HH:mm:ss');
      expect(dtf.wijmoTimeControlFormatShort).toBe('HH:mm');    
    });
  });
});
