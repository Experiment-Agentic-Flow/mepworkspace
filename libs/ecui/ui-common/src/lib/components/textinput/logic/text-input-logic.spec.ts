import { TextInputErrorCodes, TextInputLogic, TextInputLogicMode, TextInputValidator } from './text-input-logic';

describe('TextInputValidator', () => {
  let logic: TextInputLogic;

  beforeEach(() => {
    jest.resetAllMocks();
    logic = new TextInputLogic();
  });

  describe('validateMinLength', () => {
    it('should return true when value is undefined', () => {
      expect(TextInputValidator.validateMinLength(logic, undefined)).toBe(true);
    });

    it('should return true when value is null', () => {
      logic.setInitialValue(null);
      expect(TextInputValidator.validateMinLength(logic, undefined)).toBe(true);
    });

    it('should return true when value is empty string', () => {
      logic.setInitialValue('');
      expect(TextInputValidator.validateMinLength(logic, undefined)).toBe(true);
    });

    it('should return false and set FieldMustBeMoreChars error when value is shorter than minLength', () => {
      logic.setInitialValue('a');
      expect(TextInputValidator.validateMinLength(logic, 2)).toBe(false);
      expect(logic.errorCode).toBe(TextInputErrorCodes.FieldMustBeMoreChars);
      expect(logic.errorArgs).toEqual({ minLength: 2 });
    });

    it('should return true when value length equals minLength', () => {
      logic.setInitialValue('ab');
      expect(TextInputValidator.validateMinLength(logic, 2)).toBe(true);
    });

    it('should return true when value length exceeds minLength', () => {
      logic.setInitialValue('abc');
      expect(TextInputValidator.validateMinLength(logic, 2)).toBe(true);
    });

    it('should return true when logic mode is not text or email', () => {
      const numericLogic = new TextInputLogic(TextInputLogicMode.Integer);
      numericLogic.setInitialValue('1');
      expect(TextInputValidator.validateMinLength(numericLogic, 5)).toBe(true);
    });
  });

  describe('validateMaxLength', () => {
    it('should return true when value is undefined', () => {
      expect(TextInputValidator.validateMaxLength(logic, undefined)).toBe(true);
    });

    it('should return true when value is null', () => {
      logic.setInitialValue(null);
      expect(TextInputValidator.validateMaxLength(logic, undefined)).toBe(true);
    });

    it('should return true when value is empty string', () => {
      logic.setInitialValue('');
      expect(TextInputValidator.validateMaxLength(logic, undefined)).toBe(true);
    });

    it('should return false and set FieldMustBeFewerChars error when value exceeds maxLength', () => {
      logic.setInitialValue('aa');
      expect(TextInputValidator.validateMaxLength(logic, 1)).toBe(false);
      expect(logic.errorCode).toBe(TextInputErrorCodes.FieldMustBeFewerChars);
      expect(logic.errorArgs).toEqual({ maxLength: 1 });
    });

    it('should return true when value length equals maxLength', () => {
      logic.setInitialValue('a');
      expect(TextInputValidator.validateMaxLength(logic, 1)).toBe(true);
    });

    it('should return true when logic mode is not text or email', () => {
      const numericLogic = new TextInputLogic(TextInputLogicMode.Integer);
      numericLogic.setInitialValue('12345');
      expect(TextInputValidator.validateMaxLength(numericLogic, 2)).toBe(true);
    });
  });

  describe('validateRequired', () => {
    it('should return false and set FieldIsRequired error when value is undefined', () => {
      expect(TextInputValidator.validateRequired(logic)).toBe(false);
      expect(logic.errorCode).toBe(TextInputErrorCodes.FieldIsRequired);
    });

    it('should return false and set FieldIsRequired error when value is whitespace only', () => {
      logic.setInitialValue(' ');
      expect(TextInputValidator.validateRequired(logic)).toBe(false);
      expect(logic.errorCode).toBe(TextInputErrorCodes.FieldIsRequired);
    });

    it('should return true when value has non-whitespace content', () => {
      logic.setInitialValue('aa');
      expect(TextInputValidator.validateRequired(logic)).toBe(true);
    });

    it('should return true when logic mode is not text or email', () => {
      const numericLogic = new TextInputLogic(TextInputLogicMode.Integer);
      expect(TextInputValidator.validateRequired(numericLogic)).toBe(true);
    });
  });
});
