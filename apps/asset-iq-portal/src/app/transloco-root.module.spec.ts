import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { TranslocoHttpLoader, getTranslocoConfig, normalizeBrowserLang } from './transloco-root.module';

describe('TranslocoHttpLoader', () => {
  let loader: TranslocoHttpLoader;
  let httpClient: { get: jest.Mock };

  beforeEach(() => {
    httpClient = {
      get: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [TranslocoHttpLoader, { provide: HttpClient, useValue: httpClient }],
    });

    loader = TestBed.inject(TranslocoHttpLoader);
  });

  it('should load translations for the requested language', (done) => {
    const translations = { greeting: 'Hello' };
    httpClient.get.mockReturnValue(of(translations));

    loader.getTranslation('en-US').subscribe((result) => {
      expect(httpClient.get).toHaveBeenCalledWith('/assets/i18n/en-US.json');
      expect(result).toEqual(translations);
      done();
    });
  });

  it('should reuse en-US translations for en-GB', (done) => {
    const translations = { greeting: 'Hello' };
    httpClient.get.mockReturnValue(of(translations));

    loader.getTranslation('en-GB').subscribe((result) => {
      expect(httpClient.get).toHaveBeenCalledWith('/assets/i18n/en-US.json');
      expect(result).toEqual(translations);
      done();
    });
  });

  it('should return an empty translation object when the request fails', (done) => {
    httpClient.get.mockReturnValue(throwError(() => new Error('network error')));

    loader.getTranslation('de').subscribe((result) => {
      expect(result).toEqual({});
      done();
    });
  });
});

describe('normalizeBrowserLang', () => {
  it.each([
    ['de-CH', 'de'],
    ['de-DE', 'de'],
    ['fr-CH', 'fr'],
    ['fr-FR', 'fr'],
    ['en-US', 'en-US'],
  ])('should normalize %s to %s', (input, expected) => {
    expect(normalizeBrowserLang(input)).toBe(expected);
  });
});

describe('getTranslocoConfig', () => {
  it('should resolve config using the browser culture language by default', () => {
    const config = getTranslocoConfig();

    expect(config.availableLangs).toEqual(['en-US', 'en-GB', 'de', 'fr']);
    expect(config.defaultLang).toBeTruthy();
    expect(config.fallbackLang).toBe('en-US');
    expect(config.reRenderOnLangChange).toBe(true);
  });

  it('should resolve a supported browser language with en-US fallback', () => {
    const config = getTranslocoConfig('de');

    expect(config.availableLangs).toEqual(['en-US', 'en-GB', 'de', 'fr']);
    expect(config.defaultLang).toBe('de');
    expect(config.fallbackLang).toBe('en-US');
    expect(config.reRenderOnLangChange).toBe(true);
  });

  it('should fall back to en-US for unsupported languages', () => {
    const config = getTranslocoConfig('es-ES');

    expect(config.defaultLang).toBe('en-US');
    expect(config.fallbackLang).toBe('en-US');
  });

  it('should normalize regional browser languages before resolving', () => {
    const config = getTranslocoConfig('fr-FR');

    expect(config.defaultLang).toBe('fr');
    expect(config.fallbackLang).toBe('en-US');
  });
});
