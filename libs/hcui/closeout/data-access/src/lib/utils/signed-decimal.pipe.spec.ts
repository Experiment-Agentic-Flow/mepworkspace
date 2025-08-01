import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { SignedDecimalPipe } from './signed-decimal.pipe';

describe('SignedDecimalPipe', () => {
  let pipe: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        SignedDecimalPipe,
        provideTranslocoLocale(),
      ]
    });
    pipe = TestBed.inject(SignedDecimalPipe);
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it("should add '+' for positive values if language is en-US", () => {
    pipe.translocoLocaleService.setLocale('en-US');
    expect(pipe.transform('+5000.5')).toEqual('+5,000.500');
  });

  it('should not change value if value is negative and language is en-US', () => {
    pipe.translocoLocaleService.setLocale('en-US');
    expect(pipe.transform('-5000.5')).toEqual('-5,000.500');
  });

  it("should add '+' for positive values if language is en-GB", () => {
    pipe.translocoLocaleService.setLocale('en-GB');
    expect(pipe.transform('+5000.5')).toEqual('+5,000.500');
  });

  it('should not change value if value is negative and language is en-GB', () => {
    pipe.translocoLocaleService.setLocale('en-GB');
    expect(pipe.transform('-5000.5')).toEqual('-5,000.500');
  });

  it("should add '+' for positive values if language is de-CH", () => {
    pipe.translocoLocaleService.setLocale('de-CH');
    expect(pipe.transform('+5000.5')).toEqual('+5’000.500');
  });

  it('should not change value if value is negative and language is de-CH', () => {
    pipe.translocoLocaleService.setLocale('de-CH');
    expect(pipe.transform('-5000.5')).toEqual('-5’000.500');
  });
});
