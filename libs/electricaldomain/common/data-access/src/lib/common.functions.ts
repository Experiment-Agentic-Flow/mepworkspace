import { NgModel, ValidationErrors } from '@angular/forms';
import { TranslocoService } from '@jsverse/transloco';
import { isNumber } from '@jsverse/utils';
import { Observable, throwError } from 'rxjs';
import {
  CircuitProtectionDeviceType,
  DefaultRegulation,
  ElectricalConnectionType,
  NumberOptions,
  ProtectiveDevice,
  ProviderUiConfig,
  Regulation,
  RegulatoryAuthority,
  SelectionOption,
  SystemEarthing,
} from './common.models';
import { AFDD, OCPD, RCD, UICONFIG_TOKEN } from './common.constants';

/**
 * Determines the Phase count of the ConnectionType
 * @param connectionType
 * @returns 1 for AcSinglePhaseNeutral and 3 for others.
 */
export const phaseCountFromConnectionType = (connectionType: ElectricalConnectionType): number => {
  switch (connectionType) {
    case ElectricalConnectionType.AcThreePhase:
    case ElectricalConnectionType.AcThreePhaseNeutral:
      return 3;
    case ElectricalConnectionType.AcSinglePhaseNeutral:
      return 1;
  }
};

/**
 * Determines if the ConnectionType is of type three phase.
 * @param connectionType
 * @returns true if phase is of type three phase.
 */
export const isConnectionType3Phase = (connectionType: ElectricalConnectionType): boolean => {
  return phaseCountFromConnectionType(connectionType) == 3;
};

/**
 * Determines if the system earthing is of type TN.
 * @param phase
 * @returns true if the system earthing is of type TN.
 */
export const isTnSystemEarthing = (systemEarthing: SystemEarthing): boolean => {
  return SystemEarthing[systemEarthing] === 'Tn';
};

/**
 * Checks if the value of type number is valid based on the numberOptions.
 * @param value The number that needs to be checked
 * @param numberOptions The options for the number
 * @param ignoreDecimalPlaces Flag to determine whether or not to check the decimal places
 * @returns true if the value of type number is valid based on the numberOptions.
 */
export const isNumberValid = (
  value: number | null | undefined,
  numberOptions: NumberOptions,
  ignoreDecimalPlaces: boolean = true
): boolean => {
  if (!isNumber(value)) {
    return false;
  }

  if (isNaN(value)) {
    return false;
  }

  if (numberOptions.minValueInclusive && value < numberOptions.minValue) {
    return false;
  }

  if (!numberOptions.minValueInclusive && value <= numberOptions.minValue) {
    return false;
  }

  if (numberOptions.maxValueInclusive && value > numberOptions.maxValue) {
    return false;
  }

  if (!numberOptions.maxValueInclusive && value >= numberOptions.maxValue) {
    return false;
  }

  // Checks if the number must be an integer
  if ((numberOptions.decimalPlaces === undefined || numberOptions.decimalPlaces === 0) && !Number.isInteger(value)) {
    return false;
  }

  if (ignoreDecimalPlaces) {
    return true;
  }

  if (numberOptions.decimalPlaces !== undefined && countDecimals(value) > numberOptions.decimalPlaces) {
    console.log('countDecimals(value): ' + countDecimals(value));
    return false;
  }

  return true;
};

/**
 * Returns the number of decimals.
 * It works by converting the number to a string, splitting at the . and returning the last part of the array,
 * or 0 if the last part of the array is undefined (which will occur if there was no decimal point).
 * @param value
 * @param numberOptions
 * @returns returns the number of decimals.
 */
export const countDecimals = (value: number): number => {
  if (Math.floor(value) === value) {
    return 0;
  }

  return value.toString().split('.')[1].length || 0;
};

/**
 * Checks and coerces the value of type number.
 * @param value The number that needs to be checked and coerced
 * @param numberOptions The options for the number
 * @param coerceToMax Flag to determine whether or not to coerce to the maximum value
 * @returns Returns the checked and coerced value of type number.
 */
export const checkAndCoerceNumber = (
  value: number | null | undefined,
  numberOptions: NumberOptions,
  coerceToMax: boolean = false
): number => {
  if (isNumberValid(value, numberOptions)) {
    return value!;
  }

  if (coerceToMax) {
    return selectMaxAlternative(numberOptions);
  }

  return selectAlternative(value!, numberOptions);
};

/**
 * Coerces the value of type number.
 * @param value The number that needs to be coerced.
 * @param numberOptions The options for the number.
 * @returns Returns the coerced value of type number.
 */
const selectAlternative = (value: number, numberOptions: NumberOptions): number => {
  if (
    numberOptions.preferredAlternativeValue &&
    isNumberValid(numberOptions.preferredAlternativeValue, numberOptions)
  ) {
    return numberOptions.preferredAlternativeValue;
  }

  if (numberOptions.minValueInclusive && value < numberOptions.minValue) {
    return numberOptions.minValue;
  }

  if (!numberOptions.minValueInclusive && value <= numberOptions.minValue) {
    return numberOptions.minValue + numberOptions.selectAlternativeStep;
  }

  if (numberOptions.maxValueInclusive && value > numberOptions.maxValue) {
    return numberOptions.maxValue;
  }

  if (!numberOptions.maxValueInclusive && value >= numberOptions.maxValue) {
    return numberOptions.maxValue - numberOptions.selectAlternativeStep;
  }

  return numberOptions.minValue + numberOptions.selectAlternativeStep;
};

/**
 * Coerces to the max the value of type number.
 * @param value The number that needs to be coerced.
 * @param numberOptions The options for the number.
 * @returns Returns the max coerced value of type number.
 */
const selectMaxAlternative = (numberOptions: NumberOptions): number => {
  return numberOptions.maxValueInclusive
    ? numberOptions.maxValue
    : numberOptions.maxValue - numberOptions.selectAlternativeStep;
};

/**
 * Creates the proper localized validation error message for value of type number based on the numberOptions.
 * @param propertyName
 * @param value
 * @param includePropertyMeasurementUnit
 * @param propertyMeasurementUnit
 * @param numberOptions
 * @param translocoService
 * @returns the proper localized validation error message for value of type number based on the numberOptions.
 */
export const numberValidationError = (
  propertyName: string,
  value: number,
  includePropertyMeasurementUnit: boolean,
  propertyMeasurementUnit: string,
  numberOptions: NumberOptions,
  translocoService: TranslocoService
): string => {
  // Checks if the number must be an integer
  if ((numberOptions.decimalPlaces === undefined || numberOptions.decimalPlaces === 0) && !Number.isInteger(value)) {
    if (includePropertyMeasurementUnit) {
      return translocoService.translate('common.error.errorIntegerWithMeasurementUnit', {
        propertyName,
        min: numberOptions.minValue,
        measurementUnit: propertyMeasurementUnit,
        minComparison: numberOptions.minValueInclusive ? '≤' : '<',
        maxComparison: numberOptions.maxValueInclusive ? '≤' : '<',
        max: numberOptions.maxValue,
      });
    }
    return translocoService.translate('common.error.errorInteger', {
      propertyName,
      min: numberOptions.minValue,
      minComparison: numberOptions.minValueInclusive ? '≤' : '<',
      maxComparison: numberOptions.maxValueInclusive ? '≤' : '<',
      max: numberOptions.maxValue,
    });
  }

  if (includePropertyMeasurementUnit) {
    return translocoService.translate('common.error.errorWithMeasurementUnit', {
      propertyName,
      min: numberOptions.minValue,
      measurementUnit: propertyMeasurementUnit,
      minComparison: numberOptions.minValueInclusive ? '≤' : '<',
      maxComparison: numberOptions.maxValueInclusive ? '≤' : '<',
      max: numberOptions.maxValue,
    });
  }
  return translocoService.translate('common.error.error', {
    propertyName,
    min: numberOptions.minValue,
    minComparison: numberOptions.minValueInclusive ? '≤' : '<',
    maxComparison: numberOptions.maxValueInclusive ? '≤' : '<',
    max: numberOptions.maxValue,
  });
};

/**
 * Creates a short validation error message for value of type number based on the numberOptions.
 * @param propertyName The name of the property for the number
 * @param numberOptions The options for the number
 * @returns the short validation error message for value of type number based on the numberOptions.
 */
export const numberValidationErrorShort = (propertyName: string, numberOptions: NumberOptions): string => {
  var decimalPlaces = numberOptions.decimalPlaces;
  var minComparison = numberOptions.minValueInclusive ? '≤' : '<';
  var maxComparison = numberOptions.maxValueInclusive ? '≤' : '<';

  // Format the values directly in the error message using decimalPlaceFormatter for precision
  const minValueNumber = decimalPlaceFormatter(numberOptions.minValue, decimalPlaces);
  const maxValueNumber = decimalPlaceFormatter(numberOptions.maxValue, decimalPlaces);

  // Convert to strings with proper locale formatting
  // This will use the browser's locale by default, or a specific locale if provided
  const minValueStr = minValueNumber.toLocaleString(undefined, { useGrouping: true });
  const maxValueStr = maxValueNumber.toLocaleString(undefined, { useGrouping: true });

  return `${minValueStr} ${minComparison} ${propertyName} ${maxComparison} ${maxValueStr}`;
};

/**
 * Creates a short validation error message for value of type number based on the numberOptions (includes an Integer Check)
 * @param propertyName The name of the property for the number
 * @param value The number that needs to be checked
 * @param numberOptions The options for the number
 * @param translocoService
 * @returns the short validation error message for value of type number based on the numberOptions (includes an Integer Check).
 */
export const numberValidationErrorShortWithIntegerCheck = (
  propertyName: string,
  value: number,
  numberOptions: NumberOptions,
  translocoService: TranslocoService
): string => {
  let errorMessage = '';

  // Checks if the number must be an integer
  if ((numberOptions.decimalPlaces === undefined || numberOptions.decimalPlaces === 0) && !Number.isInteger(value)) {
    errorMessage += translocoService.translate('common.error.errorNotInteger') + '\n';
  }

  errorMessage += numberValidationErrorShort(propertyName, numberOptions);
  return errorMessage;
};

/**
 * Validates a numeric model based on specified criteria and updates the model's validation state.
 *
 * This function checks if the provided value meets the validation criteria such as being a valid number,
 * required status, and whether it must be an integer. If the value does not meet the criteria, it updates
 * the model's error state by calling `setNumberErrors`.
 *
 * Note: The function always returns `true`, enabling it to be used in an '@if' statement.
 *
 * @param {NgModel} model - The Angular `NgModel` instance associated with the numeric input. This model is
 *                          updated if the validation fails.
 * @param {number | null} value - The numeric value to validate. Can be `null` if no value is provided.
 * @param {boolean} isValueValid - A flag indicating if the provided value is considered valid based on
 *                                 custom validation logic outside this function.
 * @param {boolean} isRequired - Specifies whether the value is required. If `true`, a `null` value is
 *                               considered invalid.
 * @param {boolean} mustBeInteger - Indicates whether the value must be an integer. This flag can be used
 *                                  for additional validation but is not directly checked within this function.
 *
 * @returns {boolean} Always returns `true`. The actual validation effect is applied through `setNumberErrors`.
 */
export const validateNumberModel = (
  model: NgModel,
  value: number | null,
  isValueValid: boolean,
  isRequired: boolean,
  mustBeInteger: boolean
): boolean => {
  let isModelValid = value !== null ? isValueValid : !isRequired;

  if (!isModelValid) {
    setNumberErrors(model, value, isRequired, mustBeInteger);
  }

  return true;
};

/**
 * Updates the validation errors of a numeric input model based on specific criteria.
 *
 * This function assesses the provided value against criteria such as whether it is required and whether it
 * must be an integer. Based on these checks, it constructs an object of validation errors and applies these
 * errors to the model's control. This effectively updates the model's state to reflect the validation status
 * of the input.
 *
 * The function handles three specific validation scenarios:
 * 1. Marks the control as not valid by default.
 * 2. If the value is `null` and the field is required, it adds a 'required' error.
 * 3. If the value is not `null` and must be an integer but is not, it adds a 'notInteger' error.
 *
 * @param {NgModel} model - The Angular `NgModel` instance associated with the numeric input. This model's
 *                          control is updated with the appropriate validation errors.
 * @param {number | null} value - The numeric value to validate. Can be `null` if no value is provided.
 * @param {boolean} isRequired - Specifies whether the value is required. If `true` and the value is `null`,
 *                               a 'required' error is added to the model's control.
 * @param {boolean} mustBeInteger - Indicates whether the value must be an integer. If `true` and the value
 *                                  is not an integer, a 'notInteger' error is added to the model's control.
 *
 * @returns {void} This function does not return a value. It updates the model's control with validation errors.
 */
export const setNumberErrors = (
  model: NgModel,
  value: number | null,
  isRequired: boolean,
  mustBeInteger: boolean
): void => {
  const updatedErrors: ValidationErrors = { ...(model.control.errors || {}) };

  // Mark the input control as not valid:
  updatedErrors['notValid'] = true;

  // Check that a number has been entered:
  if (value === null) {
    if (isRequired) {
      updatedErrors['errorRequired'] = true;
    }
  } else {
    // (value !== null)
    // Check that the number is an integer:
    if (mustBeInteger && !Number.isInteger(value)) {
      updatedErrors['errorNotInteger'] = true;
    }
  }

  model.control.setErrors(updatedErrors);
};

/**
 * Calculate the value for voltage drop setting limit percent
 * @param actual1PhaseVoltage Single phase actual voltage
 * @param inputValue User value
 * @param isMinVoltChanged Determine if user changed minimum voltage at load termimals
 * @returns Limit percent calculated value
 */
export const calcVoltageDropLimitPercent = (
  actual1PhaseVoltage: number,
  inputValue: number,
  isMinVoltChanged: boolean
): number => {
  var value = isMinVoltChanged ? actual1PhaseVoltage - inputValue : inputValue;
  return (value / actual1PhaseVoltage) * 100;
};

/**
 * Calculated the value for minimum voltage at load termimals
 * @param actual1PhaseVoltage Single phase actual voltage
 * @param limitPercent Limit percent value
 * @returns Calculated value
 */
export const calcVoltageDropMinVoltageLimit = (actual1PhaseVoltage: number, limitPercent: number): number => {
  return actual1PhaseVoltage - (limitPercent * actual1PhaseVoltage) / 100;
};

/**
 * Calculated the value for voltage drop limit voltage
 * @param singlePhaseVoltage Single phase voltage
 * @param limitPercent Limit percent value
 * @returns Calculated value
 */
export const calcVoltageDropVoltageLimit = (singlePhaseVoltage: number, limitPercent: number): number => {
  return (limitPercent * singlePhaseVoltage) / 100;
};

/**
 * Formatting number input with specified decimal places
 * @param value Input value
 * @param allowedDecimalPlaces Maximum allowed decimal places
 * @returns return formatted value e.g. value is 123.45678 and allowedDecimalPlaces is 4 then formatted value is 123.4568
 */
export const decimalPlaceFormatter = (value: number, allowedDecimalPlaces: number | undefined): number => {
  if (allowedDecimalPlaces === undefined) {
    return value;
  }

  return Number(value?.toFixed(allowedDecimalPlaces));
};

/**
 * Throws error of type Observable and triggers an Alarm, with the appropriate error/alarm message.
 * @param errorMessage The error/alarm message
 * @returns an Observable that emits no items to the Observer and immediately emits an error notification.
 */
export const throwErrorObservableWithAlertMessage = (errorMessage: string): Observable<never> => {
  console.log(errorMessage);
  alert(errorMessage);
  return throwError(() => new Error(errorMessage));
};

/**
 * Gets the selection option display value.
 * @param selectionOptions The input selection options.
 * @param value The input value.
 * @returns Returns the display value from the input selection options that corresponds to the input value,
 * if the input value is not present in the input selection options then it returns undefined.
 */
export const getSelectionOptionDisplayValue = <T>(
  selectionOptions: Array<SelectionOption<T>>,
  value: T
): string | null | undefined => {
  var displayValue = selectionOptions.find((p) => p.value == value)?.displayValue;
  //console.log("getSelectionOptionDisplayValue-> displayValue: " + displayValue);
  return displayValue;
};

/**
 * Gets the selection option value.
 * @param selectionOptions The input selection options.
 * @param displayValue The input display value.
 * @returns Returns the value from the input selection options that corresponds to the input display value,
 * if the input display value is not present in the input selection options then it returns undefined.
 */
export const getSelectionOptionValue = <T>(
  selectionOptions: Array<SelectionOption<T>>,
  displayValue: string | null
): T | null | undefined => {
  var value = selectionOptions.find((p) => p.displayValue == displayValue)?.value;
  //console.log("getSelectionOptionValue-> value: " + value);
  return value;
};

/**
 * Gets the name of the device.
 * @param device Data about a device.
 * @param auto The string that represents that the device has an auto rating.
 * @returns Returns the name of the device.
 */
export const getDeviceName = (
  device: ProtectiveDevice | null,
  auto: string,
  calculatedNominalRating?: number | null
): string => {
  if (device == null) {
    return '';
  }

  let pdName = '';
  let manufacturerIsFalsy = !device.manufacturer;
  let familyIsFalsy = !device.family;
  let typeIsFalsy = !device.type;
  let protectionIsFalsy = !device.protection;
  let namesAreFalsy = manufacturerIsFalsy && familyIsFalsy && typeIsFalsy && protectionIsFalsy;
  let ratingIsFalsy = !device.rating;

  if (!manufacturerIsFalsy) {
    pdName += device.manufacturer;
  }

  if (!familyIsFalsy) {
    if (!manufacturerIsFalsy) {
      pdName += ' ';
    }
    pdName += device.family;
  }

  if (!typeIsFalsy) {
    if (!familyIsFalsy) {
      pdName += ' ';
    }
    pdName += device.type;
  }

  if (!protectionIsFalsy) {
    if (!typeIsFalsy) {
      pdName += ' ';
    }
    pdName += device.protection;
  }

  if (!protectionIsFalsy) {
    pdName += ' ';
  }

  if (!namesAreFalsy && !ratingIsFalsy) {
    pdName += formatDeviceRating(device, auto, calculatedNominalRating);
  }
  return pdName;
};

export function formatDeviceRating(
  device: ProtectiveDevice,
  auto: string,
  calculatedNominalRating?: number | null
): string {
  const AMPERE_UNIT = 'A';
  if (device.isAutoRating) {
    if (calculatedNominalRating !== undefined && calculatedNominalRating !== null) {
      return `${auto} (${calculatedNominalRating.toLocaleString(undefined, { useGrouping: true })} ${AMPERE_UNIT})`;
    } else {
      return auto;
    }
  } else {
    return device.rating.toLocaleString(undefined, { useGrouping: true }) + ` ${AMPERE_UNIT}`;
  }
}

//Temporary solution
export function convertRegulationToRegAuth(regulation: Regulation | null | undefined): RegulatoryAuthority {
  const reg = regulation ?? DefaultRegulation;
  switch (reg) {
    case Regulation.Uk:
      return RegulatoryAuthority.UK;
    case Regulation.UkAmendment2:
      return RegulatoryAuthority.UKAMD2;
    case Regulation.Addc:
      return RegulatoryAuthority.ADDC;
    case Regulation.Dewa:
      return RegulatoryAuthority.DEWA;
    case Regulation.Iec:
      return RegulatoryAuthority.IEC;
    case Regulation.Nen:
      return RegulatoryAuthority.NEN;
    case Regulation.Nen2020:
      return RegulatoryAuthority.NEN2020;
    case Regulation.Vde:
      return RegulatoryAuthority.VDE;
    case Regulation.UkAmendment3:
      return RegulatoryAuthority.UKAMD3;
    case Regulation.Vde2023:
      return RegulatoryAuthority.VDE2023;
    case Regulation.UkAmendment4:
      return RegulatoryAuthority.UKAMD4;
  }

  return RegulatoryAuthority.UKAMD2;
}

/**
 * Provides the UiConfig using the UICONFIG_TOKEN.
 * @param provider The array of providers for the supported clients.
 */
export function provideUiConfig(...provider: ProviderUiConfig[]) {
  return provider.map((prov) => ({
    provide: UICONFIG_TOKEN,
    useValue: prov,
    multi: true,
  }));
}

/**
 * Returns the display name of the client application based on its configuration key.
 * @param clientConfiguration The configuration key for the client application.
 * @returns The display name if the configuration key is recognized; otherwise, returns the original configuration key.
 */
export function getClientApplicationName(clientConfiguration: string): string {
  const configMap: Record<string, string> = {
    nova: 'Nova',
    // Add other mappings here
  };

  return configMap[clientConfiguration] ?? clientConfiguration;
}

export function getDeviceUITypeName(deviceType: number): string {
  switch (deviceType) {
    case 0:
      return 'OCPD';
    case 1:
      return 'RCD';
    case 2:
      return 'AFDD';
    default:
      return 'Unknown';
  }
}

export function getCircuitProtectionDeviceType(deviceField: string): CircuitProtectionDeviceType {
  switch (deviceField) {
    case OCPD:
      return CircuitProtectionDeviceType.Ocpd;
    case RCD:
      return CircuitProtectionDeviceType.AddOnRcd;
    case AFDD:
      return CircuitProtectionDeviceType.AddOnAfdd;
    default:
      return 'unknown' as any;
  }
}

/**
 * Calculates the number of circuits per support.
 * @param noOfSupports Number of supports.
 * @param noInGroup Number of grouped circuits.
 * @param notApplicableLabel The label to use when the number of supports is 0.
 * @returns The number of circuits per support as a string, or the "not applicable" label if supports is 0.
 */
export const getNumberOfCircuitsPerSupport = (
  noOfSupports: number | null,
  noInGroup: number | null,
  notApplicableLabel: string
): string => {
  return noInGroup == null || noOfSupports == null || noOfSupports <= 0
    ? notApplicableLabel
    : Math.ceil(noInGroup / noOfSupports).toString();
};
