import { TextInputLogic, TextInputValidator } from '@hcworkspace/ecui/ui-common';

export const CostLibraryCreationComponentConsts = {
  maxLengths: {
    costLibraryName: 100,
  },
  minLengths: {
    costLibraryName: 3,
  },
  key: 'costlibrary',
};

export class CostLibraryNameValidator {
  static validateKey(name: TextInputLogic) {
    if (!TextInputValidator.validateMaxLength(name, CostLibraryCreationComponentConsts.maxLengths.costLibraryName)) {
      return false;
    }
    return TextInputValidator.clearErrorCode(name);
  }
}
