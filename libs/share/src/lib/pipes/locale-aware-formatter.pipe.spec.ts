import { LocaleAwareFormatterPipe } from './locale-aware-formatter.pipe';

fdescribe('LocaleAwareFormatterPipe', () => {
  it('create an instance', () => {
    const pipe = new LocaleAwareFormatterPipe({ countryCode: 'en-GB', currencyCode: 'GBP' });
    expect(pipe).toBeTruthy();
  });
});
