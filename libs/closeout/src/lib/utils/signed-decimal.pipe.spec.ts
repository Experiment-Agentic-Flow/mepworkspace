import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SignedDecimalPipe } from './signed-decimal.pipe';

describe('SignedDecimalPipe', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        SignedDecimalPipe
      ]
    });
  });

  it('create an instance', () => {
    const pipe = TestBed.get(SignedDecimalPipe);
    expect(pipe).toBeTruthy();
  });

  it("should add '+' for positive values", () => {
    const pipe = TestBed.get(SignedDecimalPipe);
    expect(pipe.transform('+5.000')).toEqual('+5.000');
  });

  it('should not change value if value is negative', () => {
    const pipe = TestBed.get(SignedDecimalPipe);
    expect(pipe.transform('-5.000')).toEqual('-5.000');
  });
});
