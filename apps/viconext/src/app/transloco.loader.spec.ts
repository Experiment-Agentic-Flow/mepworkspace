import { TestBed } from "@angular/core/testing";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Translation, } from "@ngneat/transloco";
import { httpClientStub } from './../../stubs/angularStubs'
import { TranslocoHttpLoader } from './transloco.loader'
import { defaultsTranslocoConfig } from './module-configs/transloco.config'

describe('TRANSLOCO LOADER', () => {
	let httpLoader: TranslocoHttpLoader

	beforeEach(() => {
		TestBed.configureTestingModule({
			providers: [
				TranslocoHttpLoader,
				{ provide: HttpClient, useFactory: () => httpClientStub },
			]
		});

		httpLoader = TestBed.inject(TranslocoHttpLoader);
	});

	it('should be created', () => {
		expect(httpLoader).toBeTruthy();
	});

	it('should have defined options for transloco service', () => {
		expect(defaultsTranslocoConfig.availableLangs).toEqual(['en-US', 'en-GB']);
		expect(defaultsTranslocoConfig.defaultLang).toBeDefined();
		expect(defaultsTranslocoConfig.fallbackLang).toBeDefined();
		expect(defaultsTranslocoConfig.missingHandler.useFallbackTranslation).toBe(true);
		expect(defaultsTranslocoConfig.missingHandler.logMissingKey).toBe(true);
		expect(defaultsTranslocoConfig.prodMode).toBe(false);
		expect(defaultsTranslocoConfig.scopeStrategy).toBe('shared');
	})

	defaultsTranslocoConfig.availableLangs.forEach(language => {
		it(`getTranslation for language = '${language}'`, (done) => {
			let translation: Translation = {
				key: 'value_' + language,
			};
			let getTranslationsResult: Observable<Translation> = new Observable(observer => {
				observer.next(translation);
			});
			httpClientStub.get.and.returnValue(getTranslationsResult);

			httpLoader.getTranslation(language).subscribe(translation => {
				expect(Object.keys(translation).includes('key'));
				expect(translation.key).toEqual('value_' + language);

				const url = `/assets/i18n/${language}.json`;
				expect(httpClientStub.get).toHaveBeenCalledWith(url);

				done();
			});
		});
	});
});
