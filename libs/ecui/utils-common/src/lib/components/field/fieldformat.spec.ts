import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { DisplayCategory } from './displaycategory';
import { FieldFormat, FieldFormatBooleanMode, FieldFormatMode, FieldFormatShow } from './fieldformat';

describe('FieldFormat', () => {
  describe('constructor', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const fieldFormat: FieldFormat = new FieldFormat('', DataType.Number);
      expect(fieldFormat).toBeTruthy();
    });

    it('check for boolean format', () => {
      let fieldFormat = new FieldFormat('', DataType.Boolean);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);

      fieldFormat = new FieldFormat('', DataType.Date);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.DateTime);

      // fieldFormat.fieldFormatMode = FieldFormatMode.Date;
      // expect(fieldFormat.toFormatString()).toEqual('N0');

      // fieldFormat.currencyCodeOverride = 'c';
      // fieldFormat.transformOperator = 't';
      // expect(fieldFormat.toFormatString()).toEqual('N0');
    });
  });

  describe('fromFormatString', () => {
    it('check empty', () => {
      const fieldFormat = new FieldFormat('', DataType.Number);
      fieldFormat.fromFormatString('', DataType.Number);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
      expect(fieldFormat.numberOfDecimals).toBe(0);
    });

    it('check empty part, ignore', () => {
      const fieldFormat = new FieldFormat('N0:', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
      expect(fieldFormat.numberOfDecimals).toBe(0);
    });

    it('should save and get :Z- format', () => {
      const fieldFormat = new FieldFormat('P2:Z-', DataType.Number);

      expect(fieldFormat.showZeros).toBe(FieldFormatShow.Hide);
    });

    it('should save and get :Z+ format', () => {
      const fieldFormat = new FieldFormat('P2:Z+', DataType.Number);

      expect(fieldFormat.showZeros).toBe(FieldFormatShow.Show);
    });

    it('should save and get :S- format', () => {
      const fieldFormat = new FieldFormat('P2:S-', DataType.Number);

      expect(fieldFormat.showSeparators).toBe(FieldFormatShow.Hide);
    });

    it('should save and get :S+ format', () => {
      const fieldFormat = new FieldFormat('P2:S+', DataType.Number);

      expect(fieldFormat.showSeparators).toBe(FieldFormatShow.Show);
    });

    it('should save and get date format', () => {
      const fieldFormat = new FieldFormat('D1', DataType.Date);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.DateTime);
    });

    it('check for boolean datatype', () => {
      let fieldFormat = new FieldFormat('BX', DataType.Boolean);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(fieldFormat.booleanTextMode).toBe(FieldFormatBooleanMode.BlankOrXText);

      fieldFormat = new FieldFormat('BY', DataType.Boolean);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(fieldFormat.booleanTextMode).toBe(FieldFormatBooleanMode.NoOrYesText);
    });
  });

  describe('toFormatString', () => {
    it('should save and get V format', () => {
      let fieldFormat = new FieldFormat('V2', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberVariableDecimal);
      expect(fieldFormat.toFormatString()).toEqual('V2:S+:Z-');
      expect(fieldFormat.numberOfDecimals).toBe(2);

      fieldFormat = new FieldFormat('V', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberVariableDecimal);
    });

    it('should save and get N format', () => {
      let fieldFormat = new FieldFormat('', DataType.Boolean);

      fieldFormat = new FieldFormat('N3', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberFixedDecimal);
      expect(fieldFormat.numberOfDecimals).toBe(3);

      fieldFormat = new FieldFormat('Nc', DataType.Number);
      expect(fieldFormat.useCurrencyNumberOfDecimals).toBeTruthy();

      expect(fieldFormat.toFormatString()).toEqual('Nc:S+:Z-');
    });

    it('should save and get P format', () => {
      const fieldFormat = new FieldFormat('P1', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberPercent);
      expect(fieldFormat.toFormatString()).toEqual('P1:S+:Z-');
      expect(fieldFormat.numberOfDecimals).toBe(1);
    });

    it('should save and get C format', () => {
      let fieldFormat = new FieldFormat('C2', DataType.Number);

      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberCurrency);
      expect(fieldFormat.toFormatString()).toEqual('C2:S+:Z-');
      expect(fieldFormat.numberOfDecimals).toBe(2);

      fieldFormat = new FieldFormat('C', DataType.Number);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.NumberCurrency);
    });

    it('should save and get B format', () => {
      let fieldFormat = new FieldFormat('B', DataType.Boolean);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);

      fieldFormat = new FieldFormat('BT', DataType.Boolean);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);

      fieldFormat = new FieldFormat('BY', DataType.Boolean);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);

      fieldFormat = new FieldFormat('B1', DataType.Boolean);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);

      fieldFormat = new FieldFormat('BX', DataType.Boolean);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);
      expect(fieldFormat.toFormatString()).toBe('BX');
    });

    it('check for boolean format toFormatString', () => {
      let fieldFormat = new FieldFormat('', DataType.Boolean);
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.BooleanText);

      fieldFormat = new FieldFormat('', DataType.Date);
      expect(fieldFormat.toFormatString()).toEqual('D2:T3');
      expect(fieldFormat.fieldFormatMode).toBe(FieldFormatMode.DateTime);
    });
  });

  describe('general', () => {
    it('Display Category creation', () => { // COVERAGE_ONLY
      let displayCatoegory = new DisplayCategory('name', 'icon', [], '', '');
      expect(displayCatoegory).toBeDefined();

      displayCatoegory = new DisplayCategory('name', 'icon');
      expect(displayCatoegory).toBeDefined();
    });
  });
});
