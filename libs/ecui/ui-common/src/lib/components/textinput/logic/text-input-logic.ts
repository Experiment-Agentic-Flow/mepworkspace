//TODO: import should be start with '@hcworkspace/ecui/'
import { FormatParse } from '@hcworkspace/ecui/utils-common';
import { BaseInputLogic } from './base-input-logic';
import { AlignText } from '@hcworkspace/ecui/utils-common-model';

export enum TextInputLogicMode {
  Text = 0,
  Integer = 1,
  FloatingPoint = 2,
  IntegerOrUndefined = 3, // Support the idea of a numeric edit control that can hold
  FloatingPointOrUndefined = 4, // zero or blank, and blank means "no numeric value specified"
  EmailAddress = 5,
}

export enum TextInputErrorCodes {
  FieldMustBeEmailAddress = 'invalidEmailAddress',
  FieldMustBeNumeric = 'fieldMustBeNumeric',
  FieldMustBeInteger = 'fieldMustBeInteger',
  FieldMustBeMoreChars = 'fieldMustBeMoreChars',
  FieldMustBeFewerChars = 'fieldMustBeFewerChars',
  FieldMustBeCtrlCharFree = 'fieldMustBeCtrlCharFree',
  FieldIsRequired = 'fieldIsRequired',
}

export class TextInputLogic extends BaseInputLogic {
  constructor(
    logicMode: TextInputLogicMode = TextInputLogicMode.Text,
    floatingPointFormat: string = '',
    numberFormatterParser: NumberFormatterParser | undefined = undefined,
    public errorStateChanged?: (inErrorState: boolean) => void
  ) {
    super();
    this.textAlign =
      logicMode === TextInputLogicMode.Text || logicMode === TextInputLogicMode.EmailAddress ? 'left' : 'right';
    this.logicMode = logicMode;
    this._numberValue = 0;
    this._floatingPointFormat = floatingPointFormat;
    this._valueOriginal = undefined;

    if (numberFormatterParser) {
      this._numberFormatterParser = numberFormatterParser;
    } else {
      this._numberFormatterParser = {
        formatNumber: (valueNumber: number, format: string) => FormatParse.getFormattedNumberText(valueNumber, format),
        parseNumber: (valueText: string, format: string) => FormatParse.parseFloatFromFormat(valueText, 'V12'),
      };
    }
  }

  public textAlign: AlignText;

  private _value: string;
  private _valueOriginal: string | undefined;
  private _numberFormatterParser: NumberFormatterParser;
  private _numberValue: number;
  private _floatingPointFormat: string;

  public numberMinimumValue = -1_000_000_000_000_000; // this is the EsCon default max value, you can change after constructing the TextInputLogic
  public numberMaximumValue = 1_000_000_000_000_000; // this is the EsCon default min value, you can change after constructing the TextInputLogic

  // if this is non zero, we will "complete" the edit for the user afte this delay in milliseconds.  If the user makes more
  // changes befor the millisecond deley, we resit the timer.  This allows the user to type out a multi character number and
  // have the system detect when they are done, without requiring th euser to hit the Tab or Enter keys.  Typical value is 750.
  public completeEditAfterMillisecondDelay = 0;

  public logicMode: TextInputLogicMode;
  public isFloatingPointThrowError = true;
  public dirty = false;
  public userTypedSinceLastCommit = false;
  public focused = false;
  public hoverErrorIcon = false;
  // Indicate if input is ending during tab key down/up
  public tabDown = false;
  // Functions to validate input and if error, set message and return false
  // For key event
  public validatorKey: () => boolean;
  // For blur
  public validatorBlur: () => boolean;

  // Turn it off if caller shows input error itself
  showError = true;

  // largest useful max integer is approx 9E^16, so we will go with 15 here
  // and for floats, 30 digits is quite reasonable
  isPendingNumber: boolean;
  isWarning = false;
  // optional
  revertToOriginal() {
    if (this._valueOriginal !== undefined) {
      this._value = this._valueOriginal;
      this.dirty = false;
      this.clearError();
      this.parseNumberValues(this._value);
      if (!this.hasError) {
        this.validateKey();
      }

      // seems we need to do this too because some things are tested only in blur,
      // and the revert might because a blur caused an error originally
      if (!this.hasError) {
        this.validateBlur();
      }
    }
  }

  commitChanges() {
    if (!this.hasError || this.isWarning) {
      this._valueOriginal = this._value;
    }

    this.userTypedSinceLastCommit = false;
  }

  get hasChanges() {
    return this._valueOriginal !== this._value;
  }

  // To hold value from inputs like project name or code
  get value() {
    return this._value;
  }
  set value(val: string) {
    if (val !== this._value) {
      this._value = val;

      // we keep track of an initial (original) value for the textInput, and escape (after editing) will revert to the initial value
      if (this._valueOriginal == undefined) {
        this._valueOriginal = this._value;
      }
      this.dirty = true;
      this.clearError();
      this.parseNumberValues(val);
      if (!this.hasError) {
        this.validateKey();
      }
    }
  }

  // this is the ngModel binding, which handles parseNumberValues differently from set/get value()
  get ngModelValue() {
    return this.isPendingNumber ? '---' : this._value;
  }
  set ngModelValue(val: string) {
    if (val !== this._value) {
      this.clearError();
      this._value = val;
      this.dirty = true;
      this.parseNumberValues(val, true); // setting value here could be a partial change, so don't throw error in parseNumberValues
      if (!this.hasError) {
        this.validateKey();
      }
    }
  }

  // if you are supporting escape-key revert, you will want to
  // use this to initialize the value
  setInitialValue(val: string | number, validateKey: boolean = false) {
    this.clearError();
    if (typeof val === 'number') {
      this._valueOriginal = this._numberFormatterParser.formatNumber(val, this._floatingPointFormat);
      this._value = this._valueOriginal;
      this._numberValue = val;
      this.validateNumberRange(val);
    } else {
      this._valueOriginal = val ? val : '';
      this._value = val;
      this.parseNumberValues(val);
      if (validateKey && !this.hasError) {
        this.validateKey();
      }
    }
  }

  // this avoids setting the dirty flag
  setValueDirect(val: string | number) {
    this.clearError();
    if (typeof val === 'number') {
      this._value = this._numberFormatterParser.formatNumber(val, this._floatingPointFormat);
      this.validateKey();
      this._numberValue = val;
      this.validateNumberRange(val);
    } else {
      this._value = val;
      this.parseNumberValues(val);
      if (!this.hasError) {
        this.validateKey();
      }
    }
  }

  get hasValue(): boolean {
    const isText = this.logicMode === TextInputLogicMode.Text || this.logicMode === TextInputLogicMode.EmailAddress;
    if (isText) {
      return this.value != undefined && this.value.trim().length > 0;
    }

    const undefinedAllowed =
      this.logicMode === TextInputLogicMode.FloatingPointOrUndefined ||
      this.logicMode === TextInputLogicMode.IntegerOrUndefined;

    return undefinedAllowed ? true : this.value != undefined;
  }

  // get hasOptionFieldValue(): boolean {
  //   const isText = this.logicMode === TextInputLogicMode.Text;
  //   return this.value != undefined && this.value.trim().length >= 0;
  // }

  validateKey(): boolean {
    let isValid = true;
    if (this.validatorKey) {
      isValid = this.validatorKey();
    }

    if (isValid) {
      this.clearError();
    }

    return isValid;
  }

  validateBlur(): boolean {
    let isValid = true;

    if (this.logicMode === TextInputLogicMode.FloatingPoint) {
      const result = this._numberFormatterParser.parseNumber(this._value, this._floatingPointFormat);
      isValid = !isNaN(result);
      if (isValid) {
        this._numberValue = result;
      }
    } else if (this.logicMode === TextInputLogicMode.Integer) {
      const result = this._numberFormatterParser.parseNumber(this._value, 'N0');
      isValid = !isNaN(result);
      if (isValid) {
        this._numberValue = result;
      }
    } else if (this.logicMode === TextInputLogicMode.EmailAddress) {
      isValid = !this._value || TextInputValidator.validateEmailAddress(this._value);
    }

    if (this.hasError) {
      return false;
    }

    if (isValid) {
      this.clearError();
      if (this.errorStateChanged) {
        this.errorStateChanged(false);
      }
    } else {
      this.errorCode =
        this.logicMode === TextInputLogicMode.EmailAddress
          ? TextInputErrorCodes.FieldMustBeEmailAddress
          : TextInputErrorCodes.FieldMustBeNumeric;
      if (this.errorStateChanged) {
        this.errorStateChanged(true);
      }
    }

    const res = this.validatorBlur ? this.validatorBlur() : true;

    // DVR: I don't understand why we would clear the dirty flag here.  Especially for when
    // there is no blur validator.  It seems that the owner of the logic should be the one to clear the
    // dirty flag if they want
    if (res) {
      this.dirty = false;
    }

    return res;
  }

  public get integerValue(): number {
    if (typeof this._numberValue === 'number') {
      return Math.round(this._numberValue);
    }
    //else if (this._numberValue == undefined && (this.logicMode == TextInputLogicMode.FloatingPointOrUndefined || this.logicMode == TextInputLogicMode.IntegerOrUndefined))

    return undefined;
  }

  public get floatingPointValue(): number {
    return this._numberValue;
  }

  public localeChanged() {
    if (this.logicMode === TextInputLogicMode.FloatingPoint) {
      this._value = this._numberFormatterParser.formatNumber(this._numberValue, this._floatingPointFormat);
    } else if (this.logicMode === TextInputLogicMode.Integer) {
      this._value = this._numberFormatterParser.formatNumber(this._numberValue, 'N0');
    }
  }

  public checkNumberRangeError(
    numberValue: number,
    minimumValue: number | undefined,
    maximumValue: number | undefined
  ): string {
    const hasMinimum = minimumValue != undefined;
    const hasMaximum = maximumValue != undefined;

    let minMaxErrorCode = '';

    if (hasMinimum && hasMaximum) {
      minMaxErrorCode = numberValue < minimumValue || numberValue > maximumValue ? 'fieldMustBeNumericInRange' : '';
    } else if (hasMinimum && !hasMaximum) {
      minMaxErrorCode = numberValue < minimumValue ? 'fieldMustBeNumericGreaterThan' : '';
    } else if (!hasMinimum && hasMaximum) {
      minMaxErrorCode = numberValue > maximumValue ? 'fieldMustBeNumericLessThan' : '';
    }

    return minMaxErrorCode;
  }

  // if we are handling a number, parse the text and store the number.  Show error if the text is not a number.
  parseNumberValues(value: string, dontSetErrorOnThisChange: boolean = false) {
    const previousErrorCode = this.errorCode;
    const numberMode =
      this.logicMode === TextInputLogicMode.Integer || this.logicMode === TextInputLogicMode.FloatingPoint;
    const numberOrUnassignedMode =
      this.logicMode === TextInputLogicMode.IntegerOrUndefined ||
      this.logicMode === TextInputLogicMode.FloatingPointOrUndefined;

    if (numberMode || numberOrUnassignedMode) {
      let result = numberOrUnassignedMode ? undefined : 0;
      let validNumber = true; // Valid for empty string
      if (value) {
        value = value.trim();
      }

      if (value) {
        result = this._numberFormatterParser.parseNumber(value, this._floatingPointFormat);
        validNumber = !isNaN(result);
      }

      if (!validNumber && this.isFloatingPointThrowError && !dontSetErrorOnThisChange) {
        this.errorCode = TextInputErrorCodes.FieldMustBeNumeric;
      } else {
        this.errorCode = '';
        this._numberValue = result;
        if (validNumber) {
          this.validateNumberRange(result);
        }
      }

      if (this.errorStateChanged) {
        if (previousErrorCode && !this.errorCode) {
          this.errorStateChanged(false);
        } else if (!previousErrorCode && this.errorCode) {
          this.errorStateChanged(true);
        }
      }
    }
  }

  validateNumberRange(value: number) {
    if (
      (this.logicMode === TextInputLogicMode.Integer || this.logicMode === TextInputLogicMode.IntegerOrUndefined) &&
      value != Math.trunc(value)
    ) {
      this.errorCode = TextInputErrorCodes.FieldMustBeInteger;
    } else {
      const minMaxErrorCode = this.checkNumberRangeError(
        this._numberValue,
        this.numberMinimumValue,
        this.numberMaximumValue
      );
      if (minMaxErrorCode) {
        this.errorCode = minMaxErrorCode;
        this.errorArgs = { minimumValue: this.numberMinimumValue, maximumValue: this.numberMaximumValue };
      }
    }
  }
}

export interface NumberFormatterParser {
  formatNumber(valueNumber: number, format: string): string;
  // NOTE that a format string in TWINE can optionally contain locale info so we should pass it to parseNumber to ensure non-digit chars are parsed correctly
  parseNumber(valueText: string, format: string): number;
}

// Basic validators for text input, to be composited as complex ones for the likes of CL name.
// Suggested by Dan, key validation only concider accepted chars and max length, leaving others to blur one.
export class TextInputValidator {
  static validateMinLength(logic: TextInputLogic, minLength: number) {
    const isText = logic.logicMode === TextInputLogicMode.Text || logic.logicMode === TextInputLogicMode.EmailAddress;
    if (isText && logic.hasValue && logic.value.length > 0 && logic.value.length < minLength) {
      logic.errorCode = TextInputErrorCodes.FieldMustBeMoreChars;
      logic.errorArgs = { minLength: minLength };
      return false;
    }
    return true;
  }

  // Ditto
  static validateMaxLength(logic: TextInputLogic, maxLength: number) {
    const isText = logic.logicMode === TextInputLogicMode.Text || logic.logicMode === TextInputLogicMode.EmailAddress;
    if (isText && logic.hasValue && logic.value.length > maxLength) {
      logic.errorCode = TextInputErrorCodes.FieldMustBeFewerChars;
      logic.errorArgs = { maxLength: maxLength };
      return false;
    }
    return true;
  }

  static validateRequired(logic: TextInputLogic) {
    const isText = logic.logicMode === TextInputLogicMode.Text || logic.logicMode === TextInputLogicMode.EmailAddress;
    if (isText && (!logic.hasValue || logic.value.trim() === '')) {
      logic.errorCode = TextInputErrorCodes.FieldIsRequired;
      return false;
    }
    return true;
  }

  static validateNoControlCharacters(logic: TextInputLogic): boolean {
    if (logic.hasValue && !logic.value.isControlCharacterFree()) {
      logic.errorCode = TextInputErrorCodes.FieldMustBeCtrlCharFree;
      return false;
    }

    return true;
  }

  static clearErrorCode(logic: TextInputLogic) {
    logic.errorCode = '';
    return true;
  }

  static validateEmailAddress(address: string): boolean {
    var input = document.createElement('input');
    input.type = 'email';
    input.value = address;

    const isValidEmailAddress = input.checkValidity();
    return isValidEmailAddress;
  }
}
