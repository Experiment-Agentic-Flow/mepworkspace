import { TextInputLogic, TextInputValidator } from '@hcworkspace/ecui/ui-common';
import { ProjectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

export class WizardHelper {
    static readonly None = 'None';
    static readonly Update = 'Update';
    static readonly Create = 'Create';

    static prepareAddUpdate(self: object, name: string, propName: string, searchProvider: any) {
        let create = WizardHelper.None;

        if (self.hasOwnProperty(propName) && searchProvider.suggestions.length > 0) {
            // Compare names
            if (name !== self[propName]['name']) {
                // Update
                create = WizardHelper.Update;
                self[propName]['name'] = name;
            }
        } else {
            const item = searchProvider.findItem(name);
            if (item) {
                // TODO: Revise logic for this clause
                this[propName] = item.getValue();
                if (self[propName] && name !== self[propName]['name']) {
                    create = WizardHelper.Update;
                    self[propName]['name'] = name;
                }
            } else {
                create = WizardHelper.Create;
            }
        }
        return create;
    }
  
    static validateAddressNameKey(input: TextInputLogic, maxLength: number): boolean {
        if (input.hasValue) {
            // if (!input.value.isAlphaNumericSpecials1()) {
            //   input.errorCode = 'fieldMustBeSpecial1';
            //   return false;
            // }
    
            // Is input blank?
            const cut = input.value.trim();
            if (cut.length === 0) {
                input.errorCode = 'blankFieldNotAllowed';
                return false;
            }
    
            if (input.value.length > maxLength) {
                input.errorCode = 'fieldMustBeFewerChars';
                input.errorArgs = { maxLength: maxLength };
                return false;
            }
        }
    
        if (!input.hasError) {
            input.errorCode = '';
            return true;
        }
    }
  
    static validateLength(logic: TextInputLogic, minLength: number, maxLength: number): boolean {
        // Allow empty input for optional ones
        if (!TextInputValidator.validateMinLength(logic, minLength)) return false;
        if (!TextInputValidator.validateMaxLength(logic, maxLength)) return false;
        return TextInputValidator.clearErrorCode(logic);
    }

    // Copied from create-project
    // TODO: Delete originals once verified w/ those in project-settings
    static validateProjectNameKey(logic: TextInputLogic): boolean {
        if (logic.value.length > ProjectDto.constraints.name.maxLength) {
            logic.errorCode = 'fieldMustBeFewerChars';
            logic.errorArgs = { maxLength: ProjectDto.constraints.name.maxLength };
            return false;
        } else if (logic.value.match(/[/:*?"<>|\\]/)) {
            logic.errorCode = 'fieldMustBeSpecial3';
            logic.errorArgs = { fieldName: 'Project Name', specialChar: '/:*?' + '"' + '<>|\\' };
            return false;
        } else if (logic.value.endsWith('.')) {
            logic.errorCode = 'fieldEndsWithDot';
            logic.errorArgs = { fieldName: 'Project Name', specialChar: '.' };
            return false;
        }
        logic.errorCode = '';
        return true;
    }

    static validateProjectNameBlur(logic: TextInputLogic, names: string[] = undefined): boolean {
        if (!logic.hasValue || logic.value.trim() === '') {
            logic.errorCode = 'fieldIsRequired';
            return false;
        }
        if (logic.dirty && logic.value !== undefined) {
            const trim = logic.value.trim();
            // trim = trim.replace(/ +/g, " ");
            if (logic.value !== trim) logic.value = trim;
        
            if (logic.value.length > ProjectDto.constraints.name.maxLength) {
                logic.errorCode = 'fieldMustBeFewerChars';
                logic.errorArgs = { maxLength: ProjectDto.constraints.name.maxLength };
                return false;
            }
        
            if (logic.value.length > 0 && logic.value.length < ProjectDto.constraints.name.minLength) {
                logic.errorCode = 'fieldMustBeMoreChars';
                logic.errorArgs = { minLength: ProjectDto.constraints.name.minLength };
                return false;
            }
        
            if (logic.value.match(/[/:*?"<>|\\]/)) {
                logic.errorCode = 'fieldMustBeSpecial3';
                logic.errorArgs = { fieldName: 'Project Name', specialChar: '/:*?' + '"' + '<>|\\' };
                return false;
            }
        
            if (logic.value.endsWith('.')) {
                logic.errorCode = 'fieldEndsWithDot';
                logic.errorArgs = { fieldName: 'Project Name', specialChar: '.' };
                return false;
            }
        
            if (logic.hasError) return false;
        }
    
        if (names && logic.dirty) {
            const nameInUse = names.some(name => FieldUtils.sameLocaleLowerCase(name, logic.value));
            logic.errorCode = nameInUse ? 'projectNameAlreadyExists' : '';
        }
        return true;
    }

    static validateLocationKey(logic: TextInputLogic): boolean {
        if (!TextInputValidator.validateMaxLength(logic, ProjectDto.constraints.location.maxLength)) return false;
        return TextInputValidator.clearErrorCode(logic);
    }

    static validateProjectCodeKey(logic: TextInputLogic): boolean {
        if (!TextInputValidator.validateMaxLength(logic, ProjectDto.constraints.code.maxLength)) return false;
        if (logic.value.match(/[/^|"<>{}\\]/)) {
            logic.errorCode = 'fieldMustBeSpecial3';
            logic.errorArgs = { fieldName: 'Project Code', specialChar: '/^{}\\' + '"' + '<>|' };
            return false;
        }
        return TextInputValidator.clearErrorCode(logic);
      }
    // TODO: More to share w/ PS
}