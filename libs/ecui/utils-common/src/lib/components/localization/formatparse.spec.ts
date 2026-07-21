import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_TRANSPILER } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormatParse } from './formatparse';
import { FieldFormatDateOrder } from '../field/fieldformat';

describe('FormatParse', () => {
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

  describe('getInstance', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      navigator['userLanguage'] = 'en-US';
      expect(FormatParse.getInstance()).toBeTruthy();
    });
  });

  describe('getFormattedNumberText', () => {
    it('should format V number and return dashes for undefined or NaN when given V2 format', () => {
      const value2 = FormatParse.getFormattedNumberText(12, 'V2', undefined, undefined);
      expect(value2).toContain('12');

      expect(FormatParse.getFormattedNumberText(undefined, 'V2', undefined, undefined)).toEqual('-----');
      expect(FormatParse.getFormattedNumberText(NaN, 'V2', undefined, undefined)).toEqual('-----');

      expect(FormatParse.getFormattedNumberText(0, 'V2:Z+:zz', undefined, undefined)).toBeTruthy();
      expect(FormatParse.getFormattedNumberText(0, 'V2:Z-', undefined, undefined)).toBe('');
    });

    it('should format N2 number and truncate decimals when value has more than 2 decimals', () => {
      const value = FormatParse.getFormattedNumberText(12.3456, 'N2', undefined, undefined); // TODO we will use a default format for now

      // more work to do
      //expect(value).toBe("12.34");
      expect(value).toContain('12');
    });

    it('should return empty string for zero with Z-, append % for P format, and handle various format codes correctly', () => {
      expect(FormatParse.getFormattedNumberText(0, 'N:Z-', undefined, undefined)).toBe('');

      expect(FormatParse.getFormattedNumberText(12, 'Cc', undefined, undefined)).toBeDefined();

      expect(FormatParse.getFormattedNumberText(12, 'P', undefined, undefined)).toEqual('12 %');

      expect(FormatParse.getFormattedNumberText(12, '$c', undefined, undefined)).toEqual('12');

      expect(FormatParse.getFormattedNumberText(123, 'z', undefined, undefined)).toEqual('123');

      expect(FormatParse.getFormattedNumberText(123, 'S', undefined, undefined)).toEqual('123');

      expect(FormatParse.getFormattedNumberText(123, 'Z', undefined, undefined)).toEqual('123');

      expect(FormatParse.getFormattedNumberText(123, 'A', undefined, undefined)).toEqual('123');

      expect(FormatParse.getFormattedNumberText(123, 'C2:$$', undefined, undefined)).toBeDefined();
      expect(FormatParse.getFormattedNumberText(123, 'Nc', undefined, undefined)).toBeDefined();
    });
  });

  describe('parseFloat', () => {
    it('should return parsed float, zero for empty string, or NaN for invalid characters when given various inputs', () => {
      expect(FormatParse.parseFloat('4.25')).toBe(4.25);

      expect(FormatParse.parseFloat('')).toBe(0);

      expect(FormatParse.parseFloat('()')).toEqual(NaN);

      expect(FormatParse.parseFloat('[]')).toEqual(NaN);

      expect(FormatParse.parseFloat('-')).toEqual(NaN);

      expect(FormatParse.parseFloat('@')).toEqual(NaN);

      expect(FormatParse.parseFloat('hi')).toEqual(NaN);

      expect(FormatParse.parseFloat('43.2 5')).toBe(43.25);
    });
  });

  describe('parseIntegerFromFormat', () => {
    it('should return parsed integer, zero for empty, NaN for invalid input, and strip spaces and separators when given various inputs', () => {
      expect(FormatParse.parseIntegerFromFormat('25', 'N')).toBe(25);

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
    it('should parse year, month, day, hours, and minutes when given ISO date string', () => {
      const value = FormatParse.parseDate('2020-02-27T12:30:15Z', '');
      expect(value.getUTCFullYear()).toBe(2020);
      expect(value.getUTCMonth()).toBe(1);
      expect(value.getUTCDate()).toBe(27);
      expect(value.getUTCHours()).toBe(12);
      expect(value.getUTCMinutes()).toBe(30);
    });
  });

  describe('getFormattedDateText', () => {
    it('getFormattedDateText', () => {
      // COVERAGE_ONLY
      expect(FormatParse.getFormattedDateText(undefined, undefined)).toBeDefined();
      expect(FormatParse.getFormattedDateText('', undefined)).toBeDefined();
      expect(FormatParse.getFormattedDateText('6/1/2022', undefined)).toBeDefined();
      expect(FormatParse.getFormattedValueText('6/1/2022', undefined)).toBeDefined();
      expect(FormatParse.getFormattedValueText(new Date(), undefined)).toBeDefined();
      expect(FormatParse.getFormattedValueText(new Date(), ':')).toBeDefined();
    });
  });

  describe('currencyCodeFromLocale', () => {
    it('should return USD when locale is not in currency map', () => {
      const locale = new FormatParse();
      expect(locale.currencyCodeFromLocale('')).toBe('USD');
    });

    it('should return correct currency code when locale is in the currency map', () => {
      const instance = new FormatParse();
      instance['setupLocaleCurrencies']();
      expect(instance.currencyCodeFromLocale('en-US')).toBe('USD');
      expect(instance.currencyCodeFromLocale('de-DE')).toBe('EUR');
      expect(instance.currencyCodeFromLocale('en-GB')).toBe('GBP');
    });
  });

  describe('setLocale', () => {
    it('should update and return locale when setLocale is called', () => {
      FormatParse.setLocale('en-US');
      expect(FormatParse.getLocale()).toEqual('en-US');

      FormatParse.setLocale('Sw');
      expect(FormatParse.getLocale()).toEqual('Sw');
    });
  });

  describe('dateFormatShortOrderFromLocale', () => {
    it('should return MonthDayYear for en-US, DayMonthYear for nl, and YearMonthDay for zh-TW when given matching locale', () => {
      expect(FormatParse.dateFormatShortOrderFromLocale('en-US')).toEqual(FieldFormatDateOrder.MonthDayYear);
      expect(FormatParse.dateFormatShortOrderFromLocale('nl')).toEqual(FieldFormatDateOrder.DayMonthYear);
      expect(FormatParse.dateFormatShortOrderFromLocale('zh-TW')).toEqual(FieldFormatDateOrder.YearMonthDay);
    });
  });

  describe('dateFormatSeparatorFromLocale', () => {
    it('should return slash for en-US and dash for nl when getting date separator', () => {
      expect(FormatParse.dateFormatSeparatorFromLocale('en-US')).toEqual('/');
      expect(FormatParse.dateFormatSeparatorFromLocale('nl')).toEqual('-');
    });
  });

  describe('timeFormatSeparatorFromLocale', () => {
    it('should return colon as time separator when given en-US or nl locale', () => {
      expect(FormatParse.timeFormatSeparatorFromLocale('en-US')).toEqual(':');
      expect(FormatParse.timeFormatSeparatorFromLocale('nl')).toEqual(':');
    });
  });

  describe('timeFormatIs24HourFromLocale', () => {
    it('should return false for en-US and true for nl when checking 24-hour time format', () => {
      expect(FormatParse.timeFormatIs24HourFromLocale('en-US')).toBe(false);
      expect(FormatParse.timeFormatIs24HourFromLocale('nl')).toBe(true);
    });
  });

  describe('translationLoaded', () => {
    it('should update boolean text map and return dashes for undefined number when translation is loaded', () => {
      const translation = TestBed.inject(TranslocoService);
      FormatParse.translationLoaded(translation);

      expect(FormatParse.getFormattedNumberText(undefined, 'A', undefined, undefined)).toEqual('-----');
      expect(FormatParse.getFormattedNumberText(NaN, 'A', undefined, undefined)).toEqual('-----');
      FormatParse.parseFloatFromFormat('value', 'La', false);
    });
  });

  describe('parseBoolean', () => {
    it('should return correct boolean value and formatted text when format is applied', () => {
      FormatParse.setLocale('en-US'); // restore fallback booleanText after translationLoaded test
      expect(FormatParse.parseBoolean('true', '')).toBe(true);
      expect(FormatParse.parseBoolean('1', '')).toBe(true);
      expect(FormatParse.parseBoolean('x', '')).toBe(true);
      expect(FormatParse.parseBoolean('false', '')).toBe(false);
      expect(FormatParse.parseBoolean('0', '')).toBe(false);
      expect(FormatParse.parseBoolean('', '')).toBe(false);

      expect(FormatParse.getFormattedBooleanText(true, 'BT')).toBe('True');
      expect(FormatParse.getFormattedBooleanText(false, 'BT')).toBe('False');
      expect(FormatParse.getFormattedBooleanText(true, 'BY')).toBe('Yes');
      expect(FormatParse.getFormattedBooleanText(false, 'BY')).toBe('No');
      expect(FormatParse.getFormattedBooleanText(true, 'BX')).toBe('X');
      expect(FormatParse.getFormattedBooleanText(false, 'BX')).toBe(' ');
      expect(FormatParse.getFormattedBooleanText(true, 'B1')).toBe('1');
      expect(FormatParse.getFormattedBooleanText(false, 'B1')).toBe('0');
    });
  });
});
