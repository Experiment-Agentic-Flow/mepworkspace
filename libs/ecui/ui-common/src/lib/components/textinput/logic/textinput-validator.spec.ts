import { TextInputLogic, TextInputValidator } from './text-input-logic';

describe(TextInputValidator.name, () => {
    it('validateMinLength', () => {
        const logic = new TextInputLogic();
        expect(TextInputValidator.validateMinLength(logic, undefined)).toBeTruthy();

        logic.setInitialValue(null);
        expect(TextInputValidator.validateMinLength(logic, undefined)).toBeTruthy();

        logic.setInitialValue('');
        expect(TextInputValidator.validateMinLength(logic, undefined)).toBeTruthy();

        logic.setInitialValue('a');
        expect(TextInputValidator.validateMinLength(logic, 2)).toBeFalsy();
    });

    it('validateMaxLength', () => {
        const logic = new TextInputLogic();
        expect(TextInputValidator.validateMaxLength(logic, undefined)).toBeTruthy();

        logic.setInitialValue(null);
        expect(TextInputValidator.validateMaxLength(logic, undefined)).toBeTruthy();

        logic.setInitialValue('');
        expect(TextInputValidator.validateMaxLength(logic, undefined)).toBeTruthy();

        logic.setInitialValue('aa');
        expect(TextInputValidator.validateMaxLength(logic, 1)).toBeFalsy();
    });

    it('validateRequired', () => {
        const logic = new TextInputLogic();
        expect(TextInputValidator.validateRequired(logic)).toBeFalsy();

        logic.setInitialValue(' ');
        expect(TextInputValidator.validateRequired(logic)).toBeFalsy();

        logic.setInitialValue('aa');
        expect(TextInputValidator.validateRequired(logic)).toBeTruthy();
    });
});