import { NameAndId } from '@hcworkspace/ecui/utils-common-model';
import { TextInputLogic, TextInputValidator } from '@hcworkspace/ecui/ui-common';

export class EstimateValidator {
  static validateNameKey(name: TextInputLogic, maxLength: number): boolean {
    if (!TextInputValidator.validateMaxLength(name, maxLength)) {
      return false;
    }
    return TextInputValidator.clearErrorCode(name);
  }

  static validateNameBlur(name: TextInputLogic, estimates: NameAndId[]): boolean {
    if (!TextInputValidator.validateRequired(name)) {
      return false;
    }

    name.value = name.value.trim();

    if (!TextInputValidator.validateNoControlCharacters(name)) {
      return false;
    }

    return TextInputValidator.clearErrorCode(name);
  }
}
