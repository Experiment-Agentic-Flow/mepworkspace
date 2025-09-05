import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Translation } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import { getTranslocoConfig } from './module-configs/transloco.config';
import { TranslocoHttpLoader } from './transloco.loader';

describe('TRANSLOCO LOADER', () => {
  let httpLoader: TranslocoHttpLoader;
  let httpClient: HttpClient;

  beforeEach(() => {
    httpClient = MockService(HttpClient);

    TestBed.configureTestingModule({
      providers: [TranslocoHttpLoader, { provide: HttpClient, useValue: httpClient }],
    });

    httpLoader = TestBed.inject(TranslocoHttpLoader);
  });

  it('should be created', () => {
    expect(httpLoader).toBeTruthy();
  });

  it('should have defined options for transloco service', () => {
    expect(getTranslocoConfig().availableLangs).toEqual(['en-US', 'en-GB', 'nl', 'fr']);
    expect(getTranslocoConfig().defaultLang).toBeDefined();
    expect(getTranslocoConfig().fallbackLang).toBeDefined();
    expect(getTranslocoConfig().missingHandler.useFallbackTranslation).toBe(true);
    expect(getTranslocoConfig().missingHandler.logMissingKey).toBe(true);
    expect(getTranslocoConfig().prodMode).toBe(false);
  });

  getTranslocoConfig().availableLangs.forEach((language) => {
    it(`getTranslation for language = '${language}'`, (done) => {
      let translation: Translation = {
        key: 'value_' + language,
      };
      let getTranslationsResult: Observable<Translation> = new Observable((observer) => {
        observer.next(translation);
      });
      jest.spyOn(httpClient, 'get').mockReturnValue(getTranslationsResult);

      httpLoader.getTranslation(language).subscribe((translation) => {
        expect(Object.keys(translation).includes('key'));
        expect(translation.key).toEqual('value_' + language);

        const url = `/assets/i18n/${language}.json`;
        expect(httpClient.get).toHaveBeenCalledWith(url);

        done();
      });
    });
  });
});
