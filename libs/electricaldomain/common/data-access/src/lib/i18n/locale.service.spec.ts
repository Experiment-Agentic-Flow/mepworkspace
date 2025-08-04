import { getBrowserCultureLang } from '@jsverse/transloco';
import { LocaleService } from './locale.service';
import { registerLocaleData } from '@angular/common';

jest.mock('@angular/common/locales/en', () => ({}));
jest.mock('@angular/common/locales/de', () => ({}));
jest.mock('@angular/common/locales/nl', () => ({}));

jest.mock('@jsverse/transloco', () => ({
  getBrowserCultureLang: jest.fn(),
}));

jest.mock('@angular/common', () => ({
  registerLocaleData: jest.fn(),
}));

describe('LocaleService', () => {
  let service: LocaleService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new LocaleService();
  });

  it('should register all locales on construction', () => {
    expect(registerLocaleData).toHaveBeenCalledWith(undefined, 'en-GB');
    expect(registerLocaleData).toHaveBeenCalledWith(undefined, 'de');
    expect(registerLocaleData).toHaveBeenCalledWith(undefined, 'nl');
  });

  it('should return nl for nl browser language', () => {
    (getBrowserCultureLang as jest.Mock).mockReturnValue('nl');
    expect(service.getLocale()).toBe('nl');
  });

  it('should return nl for nl-NL browser language', () => {
    (getBrowserCultureLang as jest.Mock).mockReturnValue('nl-NL');
    expect(service.getLocale()).toBe('nl');
  });

  it('should return de for de browser language', () => {
    (getBrowserCultureLang as jest.Mock).mockReturnValue('de');
    expect(service.getLocale()).toBe('de');
  });

  it('should return de for de-DE browser language', () => {
    (getBrowserCultureLang as jest.Mock).mockReturnValue('de-DE');
    expect(service.getLocale()).toBe('de');
  });

  it('should return en-GB for unknown browser language', () => {
    (getBrowserCultureLang as jest.Mock).mockReturnValue('fr');
    expect(service.getLocale()).toBe('en-GB');
  });
});