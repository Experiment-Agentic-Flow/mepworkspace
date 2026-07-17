import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { FormatValue } from './formatvalue';
import { TranslationLanguageChanged } from './translation-language-changed';

describe('FormatValue', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
    }).compileComponents();
  });

  describe('format', () => {
    it('should return empty string when all arguments are undefined', () => {
      const result = FormatValue.format(undefined, undefined, undefined, undefined, undefined);
      expect(result).toBe('');
      expect(typeof result).toBe('string');
    });

    it('should return formatted number string when value is a valid number', () => {
      const result = FormatValue.format({ name: 'hello', qty: 30 }, 30, 'qty', DataType.Number, '');
      expect(result).toBe('30');
      expect(typeof result).toBe('string');
    });

    it('should round near-zero number to zero string when format is N0', () => {
      const result = FormatValue.format(
        { name: 'hello', qty: -0.000000000001 },
        -0.000000000001,
        'qty',
        DataType.Number,
        'N0'
      );
      expect(result).toBe('0');
      expect(typeof result).toBe('string');
    });

    it('should return empty string when number value is undefined and field is not in dataItem', () => {
      const result = FormatValue.format({ name: 'hello' }, undefined, 'qty', DataType.Number, '');
      expect(result).toBe('');
    });

    it('should return No when value is undefined and expected dataType is Boolean', () => {
      const result = FormatValue.format({ name: true }, undefined, 'qty', DataType.Boolean, '');
      expect(result).toBe('No');
      expect(typeof result).toBe('string');
    });

    it('should return empty string when number field is absent and expected dataType is Number', () => {
      const result = FormatValue.format({ name: true }, undefined, 'qty', DataType.Number, '');
      expect(result).toBe('');
    });

    it('should return Yes when boolean value is true', () => {
      const result = FormatValue.format({ name: 'hello', disabled: true }, true, 'disabled', DataType.Boolean, '');
      expect(result).toBe('Yes');
      expect(typeof result).toBe('string');
    });

    it('should return the string value when dataType is String', () => {
      const result = FormatValue.format({ name: 'hello', qty: 30 }, 'hello', 'name', DataType.String, '');
      expect(result).toBe('hello');
      expect(typeof result).toBe('string');
    });

    it('should return a non-empty string when date value is a valid Date', () => {
      const date = new Date(2024, 0, 15);
      const result = FormatValue.format({ name: 'hello', modified: date }, date, 'modified', DataType.Date, '');
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
      expect(result).not.toBe('');
    });

    it('should return empty string when dataType is Object', () => {
      const result = FormatValue.format({ name: 'hello', qty: 30 }, 30, 'qty', DataType.Object, '');
      expect(result).toBe('');
    });

    it('should return empty string when dataType is Array', () => {
      const result = FormatValue.format({ name: 'hello', qty: 30 }, 30, 'qty', DataType.Array, '');
      expect(result).toBe('');
    });
  });

  describe('displayUndefinedOrNullAs', () => {
    it('should return false when dataType is Boolean and value is not null', () => {
      const result = FormatValue.displayUndefinedOrNullAs('isActive', DataType.Boolean, false);
      expect(result).toBe(false);
      expect(typeof result).toBe('boolean');
    });

    it('should return false when dataType is Boolean and value is null', () => {
      const result = FormatValue.displayUndefinedOrNullAs('isActive', DataType.Boolean, true);
      expect(result).toBe(false);
      expect(typeof result).toBe('boolean');
    });

    it('should return 0 when dataType is Number', () => {
      const result = FormatValue.displayUndefinedOrNullAs('qty', DataType.Number, false);
      expect(result).toBe(0);
      expect(typeof result).toBe('number');
    });

    it('should return empty string when dataType is String', () => {
      const result = FormatValue.displayUndefinedOrNullAs('name', DataType.String, false);
      expect(result).toBe('');
      expect(typeof result).toBe('string');
    });
  });

  describe('general', () => {
    it('on Translation Language Changed ', () => {
      // COVERAGE_ONLY
      const translation = TestBed.inject(TranslocoService);
      let trans = new TranslationLanguageChanged(translation, () => {});
      trans = new TranslationLanguageChanged(translation, undefined);
      translation.load('');
      trans.destroy();
      trans.destroy();
      //TODO: couldn't able to write expect, becuase all the parameters are private
    });
  });
});
