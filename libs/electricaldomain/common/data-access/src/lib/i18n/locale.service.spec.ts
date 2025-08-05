import { getBrowserLang } from '@jsverse/transloco';
import { LocaleService } from './locale.service';
import { registerLocaleData } from '@angular/common';
import { languageEnglishGB, languageDutch, languageGerman } from '../common.constants';

jest.mock('@angular/common/locales/en', () => ({}));
jest.mock('@angular/common/locales/de', () => ({}));
jest.mock('@angular/common/locales/nl', () => ({}));

jest.mock('@jsverse/transloco', () => ({
  getBrowserLang: jest.fn(),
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
    expect(registerLocaleData).toHaveBeenCalledWith(undefined, languageEnglishGB);
    expect(registerLocaleData).toHaveBeenCalledWith(undefined, languageGerman);
    expect(registerLocaleData).toHaveBeenCalledWith(undefined, languageDutch);
  });

  it('should return nl for nl browser language', () => {
    (getBrowserLang as jest.Mock).mockReturnValue(languageDutch);
    expect(service.getLocale()).toBe(languageDutch);
  });

  it('should return de for de browser language', () => {
    (getBrowserLang as jest.Mock).mockReturnValue(languageGerman);
    expect(service.getLocale()).toBe(languageGerman);
  });

  it('should return en-GB for unknown browser language', () => {
    (getBrowserLang as jest.Mock).mockReturnValue('fr');
    expect(service.getLocale()).toBe(languageEnglishGB);
  });
});