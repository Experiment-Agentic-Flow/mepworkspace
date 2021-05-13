import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { NumberFormatPipe } from './number-format.pipe';

describe('NumberFormatPipe', () => {
  let pipe: any;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        NumberFormatPipe,
      ],
    });
    pipe = TestBed.inject(NumberFormatPipe);
  });

  const testCases = [
    { sign: '’', language: 'de-CH', expectedValue: '50’000.50' },
    { sign: ',', language: 'en-US', expectedValue: '50,000.50' },
    { sign: ',', language: 'en-GB', expectedValue: '50,000.50' },
  ];
  testCases.forEach((testData) => {
    it(`should add ${testData.sign} as thousands separator if language is ${testData.language}`, () => {
      pipe.translocoLocaleService.setLocale(testData.language);
      expect(pipe.transform('50000.5')).toEqual(testData.expectedValue);
    });
  });

  it('should set value as 0.00 when value is undefined', () => {
    pipe.translocoLocaleService.setLocale('en-US');
    expect(pipe.transform(undefined)).toEqual('0.00');
  });
});
