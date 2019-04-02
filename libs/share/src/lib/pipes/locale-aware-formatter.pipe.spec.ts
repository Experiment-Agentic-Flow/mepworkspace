import { LocaleAwareFormatterPipe } from './locale-aware-formatter.pipe';

describe('LocaleAwareFormatterPipe', () => {
  it('create an instance', () => {
    const pipe = new LocaleAwareFormatterPipe({ getCountryCode: () => 'en-GB', getCurrencyCode: () => 'GBP' });
    expect(pipe).toBeTruthy();
  });

  describe('currenty formatting', () => {
    it('should replace {:$} with the currency symbol specified by the currency code', () => {
      const pipe = new LocaleAwareFormatterPipe({ getCountryCode: () => 'en-GB', getCurrencyCode: () => 'GBP' });
      const result = pipe.transform('Some text with a {:$}');
      expect(result).toBe('Some text with a £');
    });
  
    it('should handle format expressions at the start of format strings', () => {
      const pipe = new LocaleAwareFormatterPipe({ getCountryCode: () => 'en-GB', getCurrencyCode: () => 'GBP' });
      const result = pipe.transform('{:$} more text');
      expect(result).toBe('£ more text');
    });

    it('should be able to escape format expressions.', () => {
      const pipe = new LocaleAwareFormatterPipe({ getCountryCode: () => 'en-GB', getCurrencyCode: () => 'GBP' });
      const result = pipe.transform('Some text with a \\{:$}');
      expect(result).toBe('Some text with a {:$}');
    });
  
    it('should NOT replace {:%}', () => {
      const pipe = new LocaleAwareFormatterPipe({ getCountryCode: () => 'en-GB', getCurrencyCode: () => 'GBP' });
      const result = pipe.transform('Some text with a {:%}');
      expect(result).toBe('Some text with a {:%}');
    });
  
    it('should replace {0:$} with the first arg formatted as currency - en-GB/GBP', () => {
      const pipe = new LocaleAwareFormatterPipe({ getCountryCode: () => 'en-GB', getCurrencyCode: () => 'GBP' });
      const result = pipe.transform('Some text with a {0:$}', 20000.23);
      expect(result).toBe('Some text with a £20,000.23');
    });
  
    it('should replace {0:$} with the first arg formatted as currency - de-DE/EUR', () => {
      const pipe = new LocaleAwareFormatterPipe({ getCountryCode: () => 'de-DE', getCurrencyCode: () => 'EUR' });
      const result = pipe.transform('Some text with a {0:$}', 20000.23);
  
      // \xa0 is a non-breaking space.
      expect(result).toBe('Some text with a 20.000,23\xa0€');
    });

    it('should replace {0:$} and {1:$} with the correct args formatted as currency', () => {
      const pipe = new LocaleAwareFormatterPipe({ getCountryCode: () => 'en-GB', getCurrencyCode: () => 'GBP' });
      const result = pipe.transform('Some money {0:$} and more money {1:$}', 20000.23, 10);
      expect(result).toBe('Some money £20,000.23 and more money £10.00');
    });

    it('should replace {0:$} and {0:$} with the correct args formatted as currency', () => {
      const pipe = new LocaleAwareFormatterPipe({ getCountryCode: () => 'en-GB', getCurrencyCode: () => 'GBP' });
      const result = pipe.transform('Some money {0:$} and more money {0:$}', 10);
      expect(result).toBe('Some money £10.00 and more money £10.00');
    });
  });
});
