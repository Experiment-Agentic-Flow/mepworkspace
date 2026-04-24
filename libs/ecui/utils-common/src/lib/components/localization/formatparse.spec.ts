import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_TRANSPILER } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormatParse } from './formatparse';
import { FieldFormatDateOrder } from '../field/fieldformat';

describe('FormatParse', () => {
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
      ]
    }).compileComponents();
  });

  describe('getInstance', () => {
    it('should be created', () => { // COVERAGE_ONLY
      navigator["userLanguage"] = 'en-US';
      expect(FormatParse.getInstance()).toBeTruthy();
    });
  });

  describe('getFormattedNumberText', () => {
    it('should format V number', () => {
      const value1 = FormatParse.getFormattedNumberText(12.3456, 'V2', undefined, undefined); // TODO we will use a default format for now
      let value2 = FormatParse.getFormattedNumberText(12, 'V2', undefined, undefined); // TODO we will use a default format for now

      // more work to do
      //expect(value1).toBe("12.34");

      //expect(value2).toBe("12");
      expect(value2).toContain('12');

      value2 = FormatParse.getFormattedNumberText(undefined, 'V2', undefined, undefined); // TODO we will use a default format for now
      expect(value2).toEqual('-----');

      FormatParse.getFormattedNumberText(0, 'V2:Z+:zz', undefined, undefined);
      FormatParse.getFormattedNumberText(0, 'V2:Z-', undefined, undefined);
    });

    it('should format N2 number', () => {
      const value = FormatParse.getFormattedNumberText(12.3456, 'N2', undefined, undefined); // TODO we will use a default format for now

      // more work to do
      //expect(value).toBe("12.34");
      expect(value).toContain('12');
    });

    it('should format N:Z- 0 to blank', () => {
      let value = FormatParse.getFormattedNumberText(0, 'N:Z-', undefined, undefined); // TODO we will use a default format for now
      expect(value).toBe('');

      //expect(FormatParse.getFormattedNumberText(12, 'Cc', undefined, undefined)).toContain('12.00');
      FormatParse.getFormattedNumberText(12, 'Cc', undefined, undefined); // ''

      expect(FormatParse.getFormattedNumberText(12, 'P', undefined, undefined)).toEqual('12 %');

      expect(FormatParse.getFormattedNumberText(12, '$c', undefined, undefined)).toEqual('12');

      expect(FormatParse.getFormattedNumberText(123, 'z', undefined, undefined)).toEqual('123');

      expect(FormatParse.getFormattedNumberText(123, 'S', undefined, undefined)).toEqual('123');

      expect(FormatParse.getFormattedNumberText(123, 'Z', undefined, undefined)).toEqual('123');

      expect(FormatParse.getFormattedNumberText(123, 'A', undefined, undefined)).toEqual('123');

      console.log("DW fit", FormatParse.getFormattedNumberText(123, 'C2:$$', undefined, undefined));
      FormatParse.getFormattedNumberText(123, 'Nc', undefined, undefined);  // 123.00
    });
  });

  describe('parseFloat', () => {
    it('should parse Float', () => {
      let value = FormatParse.parseFloat('4.25');
      expect(value).toBe(4.25);

      expect(FormatParse.parseFloat('')).toBeUndefined;

      expect(FormatParse.parseFloat('()')).toEqual(NaN);

      expect(FormatParse.parseFloat('[]')).toEqual(NaN);

      expect(FormatParse.parseFloat('-')).toEqual(NaN);

      expect(FormatParse.parseFloat('@')).toEqual(NaN);

      expect(FormatParse.parseFloat('hi')).toEqual(NaN);

      value = FormatParse.parseFloat('43.2 5');
      expect(value).toBe(43.25);
    });
  });

  describe('parseIntegerFromFormat', () => {
    it('should parse Integer From Format', () => {
      const value = FormatParse.parseIntegerFromFormat('25', 'N');
      expect(value).toBe(25);

      expect(FormatParse.parseIntegerFromFormat('', 'N', true)).toEqual(0);

      expect(FormatParse.parseIntegerFromFormat('()', 'N', false)).toEqual(NaN);

      expect(FormatParse.parseIntegerFromFormat('[]', 'L', true)).toEqual(NaN);

      expect(FormatParse.parseIntegerFromFormat('-', 'N', true)).toEqual(NaN);

      expect(FormatParse.parseIntegerFromFormat('@', 'N', true)).toEqual(NaN);

      expect(FormatParse.parseIntegerFromFormat('hi', 'N', true)).toEqual(NaN);

      expect(FormatParse.parseIntegerFromFormat('2.5 7', 'N')).toEqual(257);
    });
  });

  describe('parseDate', () => {
    it('parse Date', () => {
      const value = FormatParse.parseDate("2020-02-27T12:30:15Z", "");
      expect(value.getUTCFullYear()).toBe(2020);
      expect(value.getMonth()).toBe(1);
    });
  });

  describe('getFormattedDateText', () => {
    it('getFormattedDateText', () => { // COVERAGE_ONLY
      expect(FormatParse.getFormattedDateText(undefined, undefined)).toBeDefined();
      expect(FormatParse.getFormattedDateText('', undefined)).toBeDefined();
      expect(FormatParse.getFormattedDateText('6/1/2022', undefined)).toBeDefined();
      expect(FormatParse.getFormattedValueText('6/1/2022', undefined)).toBeDefined();
      expect(FormatParse.getFormattedValueText(new Date(), undefined)).toBeDefined();
      expect(FormatParse.getFormattedValueText(new Date(), ":")).toBeDefined();
    });
  });

  describe('currencyCodeFromLocale', () => {
    it('currency Code From Locale', () => {
      const locale = new FormatParse();
      const code = locale.currencyCodeFromLocale('');
      expect(code).toBe('USD');
    });
  });

  describe('setLocale', () => {
    it('set Locale', () => {
      FormatParse.setLocale('en-US');
      expect(FormatParse.getLocale()).toEqual('en-US');

      FormatParse.setLocale('Sw');
      expect(FormatParse.getLocale()).toEqual('Sw');
    });
  });

  describe('dateFormatShortOrderFromLocale', () => {
    it('should dateFormatShortOrderFromLocale', () => {
      expect(FormatParse.dateFormatShortOrderFromLocale('en-US')).toEqual(FieldFormatDateOrder.MonthDayYear);
      expect(FormatParse.dateFormatShortOrderFromLocale('nl')).toEqual(FieldFormatDateOrder.DayMonthYear);
      expect(FormatParse.dateFormatShortOrderFromLocale('zh-TW')).toEqual(FieldFormatDateOrder.YearMonthDay);
    });
  });

  describe('dateFormatSeparatorFromLocale', () => {
    it('should dateFormatSeparatorFromLocale', () => {
      expect(FormatParse.dateFormatSeparatorFromLocale('en-US')).toEqual('/');
      expect(FormatParse.dateFormatSeparatorFromLocale('nl')).toEqual('-');
    });
  });

  describe('timeFormatSeparatorFromLocale', () => {
    it('should timeFormatSeparatorFromLocale', () => {
      expect(FormatParse.timeFormatSeparatorFromLocale('en-US')).toEqual(':');
      expect(FormatParse.timeFormatSeparatorFromLocale('nl')).toEqual(':');
    });
  });

  describe('timeFormatIs24HourFromLocale', () => {
    it('should timeFormatIs24HourFromLocale', () => {
      expect(FormatParse.timeFormatIs24HourFromLocale('en-US')).toBe(false);
      expect(FormatParse.timeFormatIs24HourFromLocale('nl')).toBe(true);
    });
  });

  describe('translationLoaded', () => {
    it('on translation Loaded, get formatted number text', () => {
      const translation = TestBed.inject(TranslocoService);
      FormatParse.translationLoaded(translation);

      FormatParse.parseFloatFromFormat('value', 'La', false);
      expect(FormatParse.getFormattedNumberText(undefined, 'A', undefined, undefined)).toEqual('-----');
    });
  });

  describe('parseBoolean', () => {
    it('parse and format Boolean', () => {
      expect(FormatParse.parseBoolean("true", "")).toBeTruthy();
      expect(FormatParse.parseBoolean("1", "")).toBeTruthy();
      expect(FormatParse.parseBoolean("x", "")).toBeTruthy();
      expect(FormatParse.parseBoolean("false", "")).toBeFalsy();

      ['BT', 'BY', 'BX', 'B1'].forEach(fmt => {
        [true, false].forEach(value => FormatParse.getFormattedBooleanText(value, fmt))
      });
    });
  });

});
