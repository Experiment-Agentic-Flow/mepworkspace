import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SignedDecimalPipe } from './signed-decimal.pipe';

describe('SignedDecimalPipe', () => {
  let pipe: any;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        SignedDecimalPipe,
      ],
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
