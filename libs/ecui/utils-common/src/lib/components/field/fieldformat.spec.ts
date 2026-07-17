import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { DisplayCategory } from './displaycategory';
import { FieldFormat, FieldFormatBooleanMode, FieldFormatMode, FieldFormatShow } from './fieldformat';

describe('FieldFormat', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('constructor', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      const fieldFormat: FieldFormat = new FieldFormat('', DataType.Number);
      expect(fieldFormat).toBeTruthy();
    });

    it('should set BooleanText mode and NoOrYesText booleanTextMode when dataType is Boolean', () => {
      const fieldFormat = new FieldFormat('', DataType.Boolean);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(fieldFormat.booleanTextMode).toBe(FieldFormatBooleanMode.NoOrYesText);
    });

    it('should set DateTime mode and default dateTimeOptions when dataType is Date', () => {
      const fieldFormat = new FieldFormat('', DataType.Date);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.DateTime);
      expect(fieldFormat.dateTimeOptions).toEqual({ dateStyle: 'medium', timeStyle: 'short' });
    });

    it('should set NumberFixedDecimal mode with default properties when dataType is Number', () => {
      const fieldFormat = new FieldFormat('', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
      expect(fieldFormat.numberOfDecimals).toBe(0);
      expect(fieldFormat.showSeparators).toBe(FieldFormatShow.Show);
      expect(fieldFormat.showZeros).toBe(FieldFormatShow.Hide);
      expect(fieldFormat.accountingNegative).toBe(false);
    });
  });

  describe('fromFormatString', () => {
    it('should set NumberFixedDecimal mode with 0 decimals when format string is empty', () => {
      const fieldFormat = new FieldFormat('', DataType.Number);
      fieldFormat.fromFormatString('', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
      expect(fieldFormat.numberOfDecimals).toBe(0);
    });

    it('should ignore empty parts when format string has trailing colon', () => {
      const fieldFormat = new FieldFormat('N0:', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
      expect(fieldFormat.numberOfDecimals).toBe(0);
    });

    it('should set showZeros to Hide when format string contains :Z-', () => {
      const fieldFormat = new FieldFormat('P2:Z-', DataType.Number);

      expect(fieldFormat.showZeros).toBe(FieldFormatShow.Hide);
    });

    it('should set showZeros to Show when format string contains :Z+', () => {
      const fieldFormat = new FieldFormat('P2:Z+', DataType.Number);

      expect(fieldFormat.showZeros).toBe(FieldFormatShow.Show);
    });

    it('should set showSeparators to Hide when format string contains :S-', () => {
      const fieldFormat = new FieldFormat('P2:S-', DataType.Number);

      expect(fieldFormat.showSeparators).toBe(FieldFormatShow.Hide);
    });

    it('should set showSeparators to Show when format string contains :S+', () => {
      const fieldFormat = new FieldFormat('P2:S+', DataType.Number);

      expect(fieldFormat.showSeparators).toBe(FieldFormatShow.Show);
    });

    it('should set DateTime mode and long dateStyle when format string is D1', () => {
      const fieldFormat = new FieldFormat('D1', DataType.Date);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.DateTime);
      expect(fieldFormat.dateTimeOptions.dateStyle).toBe('long');
    });

    it('should set BlankOrXText booleanTextMode when format string is BX', () => {
      const fieldFormat = new FieldFormat('BX', DataType.Boolean);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(fieldFormat.booleanTextMode).toBe(FieldFormatBooleanMode.BlankOrXText);
    });

    it('should set NoOrYesText booleanTextMode when format string is BY', () => {
      const fieldFormat = new FieldFormat('BY', DataType.Boolean);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(fieldFormat.booleanTextMode).toBe(FieldFormatBooleanMode.NoOrYesText);
    });
  });

  describe('toFormatString', () => {
    it('should return V2:S+:Z- when mode is NumberVariableDecimal with 2 decimals', () => {
      const fieldFormat = new FieldFormat('V2', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberVariableDecimal);
      expect(fieldFormat.numberOfDecimals).toBe(2);
      expect(fieldFormat.toFormatString()).toEqual('V2:S+:Z-');
    });

    it('should set NumberVariableDecimal mode with 0 decimals when format string is V without number', () => {
      const fieldFormat = new FieldFormat('V', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberVariableDecimal);
      expect(fieldFormat.numberOfDecimals).toBe(0);
    });

    it('should return N3:S+:Z- when mode is NumberFixedDecimal with 3 decimals', () => {
      const fieldFormat = new FieldFormat('N3', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
      expect(fieldFormat.numberOfDecimals).toBe(3);
      expect(fieldFormat.toFormatString()).toEqual('N3:S+:Z-');
    });

    it('should return Nc:S+:Z- and set useCurrencyNumberOfDecimals when format string is Nc', () => {
      const fieldFormat = new FieldFormat('Nc', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
      expect(fieldFormat.useCurrencyNumberOfDecimals).toBeTruthy();
      expect(fieldFormat.toFormatString()).toEqual('Nc:S+:Z-');
    });

    it('should return P1:S+:Z- when mode is NumberPercent with 1 decimal', () => {
      const fieldFormat = new FieldFormat('P1', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberPercent);
      expect(fieldFormat.numberOfDecimals).toBe(1);
      expect(fieldFormat.toFormatString()).toEqual('P1:S+:Z-');
    });

    it('should return C2:S+:Z- when mode is NumberCurrency with 2 decimals', () => {
      const fieldFormat = new FieldFormat('C2', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberCurrency);
      expect(fieldFormat.numberOfDecimals).toBe(2);
      expect(fieldFormat.toFormatString()).toEqual('C2:S+:Z-');
    });

    it('should set NumberCurrency mode with 0 decimals when format string is C without number', () => {
      const fieldFormat = new FieldFormat('C', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberCurrency);
      expect(fieldFormat.numberOfDecimals).toBe(0);
    });

    it('should set BooleanText mode for all boolean format variants', () => {
      expect(new FieldFormat('B', DataType.Boolean).fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(new FieldFormat('BT', DataType.Boolean).fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(new FieldFormat('BY', DataType.Boolean).fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(new FieldFormat('B1', DataType.Boolean).fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(new FieldFormat('BX', DataType.Boolean).fieldFormatMode).toBe(FieldFormatMode.BooleanText);
    });

    it('should return BX when booleanTextMode is BlankOrXText', () => {
      const fieldFormat = new FieldFormat('BX', DataType.Boolean);

      expect(fieldFormat.toFormatString()).toBe('BX');
    });

    it('should return BY when booleanTextMode is NoOrYesText', () => {
      const fieldFormat = new FieldFormat('BY', DataType.Boolean);

      expect(fieldFormat.toFormatString()).toBe('BY');
    });

    it('should return D2:T3 when DateTime mode with default medium date and short time', () => {
      const fieldFormat = new FieldFormat('', DataType.Date);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.DateTime);
      expect(fieldFormat.toFormatString()).toEqual('D2:T3');
    });
  });

  describe('general', () => {
    it('Display Category creation', () => {
      // COVERAGE_ONLY
      let displayCatoegory = new DisplayCategory('name', 'icon', [], '', '');
      expect(displayCatoegory).toBeDefined();

      displayCatoegory = new DisplayCategory('name', 'icon');
      expect(displayCatoegory).toBeDefined();
    });
  });
});
