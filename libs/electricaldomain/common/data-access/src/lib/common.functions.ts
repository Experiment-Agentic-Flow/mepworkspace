import { TranslocoService } from "@ngneat/transloco";
import { Observable, throwError } from "rxjs";
import { ElectricalConnectionType, NumberOptions, ProtectiveDevice, SelectionOption, SystemEarthing } from './common.models';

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
  return SystemEarthing[systemEarthing] === "Tn";
};

/**
 * Checks if the value of type number is valid based on the numberOptions.
 * @param value The number that needs to be checked
 * @param numberOptions The options for the number
 * @param ignoreDecimalPlaces Flag to determine whether or not to check the decimal places
 * @returns true if the value of type number is valid based on the numberOptions.
 */
export const isNumberValid = (value: number, numberOptions: NumberOptions, ignoreDecimalPlaces: boolean = true): boolean => {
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
    return true
  }

  if (numberOptions.decimalPlaces !== undefined && countDecimals(value) > numberOptions.decimalPlaces) {
    console.log("countDecimals(value): " + countDecimals(value));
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

  return value.toString().split(".")[1].length || 0;
};

/**
 * Creates the proper validation error message for value of type number based on the numberOptions.
 * @param propertyName
 * @param includePropertyMeasurementUnit
 * @param propertyMeasurementUnit
 * @param numberOptions
 * @returns the proper validation error message for value of type number based on the numberOptions.
 */
export const numberValidationError = (propertyName: string, includePropertyMeasurementUnit: boolean, propertyMeasurementUnit: string, numberOptions: NumberOptions): string => {
  var measurementUnitText = includePropertyMeasurementUnit ? (" " + propertyMeasurementUnit) : "";

  var typeText = "";
  // (numberOptions.decimalPlaces === undefined || numberOptions.decimalPlaces === 0), checks if the number must be an integer.
  if (numberOptions.decimalPlaces === undefined || numberOptions.decimalPlaces === 0) {
    typeText = "an integer, which is "
  }
  else if (numberOptions.decimalPlaces !== undefined && numberOptions.decimalPlaces > 0) {
    typeText = "a number with a maximum of " + numberOptions.decimalPlaces + " decimal places, which is "
  }

  return propertyName + " must be " + typeText +
    (numberOptions.minValueInclusive ? 'greater than or equal to ' : 'greater than ') + numberOptions.minValue +
    measurementUnitText + " and " +
    (numberOptions.maxValueInclusive ? 'less than or equal to ' : 'less than ') + numberOptions.maxValue +
    measurementUnitText + ".";
};

/**
* Creates the proper validation error message for value of type integer number based on the numberOptions.
* @param propertyName
* @param value
* @param includePropertyMeasurementUnit
* @param propertyMeasurementUnit
* @param numberOptions
* @param translocoService
* @returns the proper validation error message for value of type integer number based on the numberOptions.
*/
export const numberIntegerValidationError = (propertyName: string, value: number, includePropertyMeasurementUnit: boolean, propertyMeasurementUnit: string, numberOptions: NumberOptions,
  translocoService: TranslocoService): string => {
  if (!Number.isInteger(value)) {
    // (numberOptions.decimalPlaces !== undefined && numberOptions.decimalPlaces === 0), checks if the number must be an integer.
    if (numberOptions.decimalPlaces === undefined || (numberOptions.decimalPlaces !== undefined && numberOptions.decimalPlaces === 0)) {
      if (includePropertyMeasurementUnit) {
        return translocoService.translate("common.error.errorIntegerWithMeasurementUnit", {
          propertyName,
          min: numberOptions.minValue,
          measurementUnit: propertyMeasurementUnit,
          minComparison: numberOptions.minValueInclusive ? "≤" : "<",
          maxComparison: numberOptions.maxValueInclusive ? "≤" : "<",
          max: numberOptions.maxValue
        });
      }
      return translocoService.translate("common.error.errorInteger", {
        propertyName,
        min: numberOptions.minValue,
        minComparison: numberOptions.minValueInclusive ? "≤" : "<",
        maxComparison: numberOptions.maxValueInclusive ? "≤" : "<",
        max: numberOptions.maxValue
      });
    }
  }

  if (includePropertyMeasurementUnit) {
    return translocoService.translate("common.error.errorWithMeasurementUnit", {
      propertyName,
      min: numberOptions.minValue,
      measurementUnit: propertyMeasurementUnit,
      minComparison: numberOptions.minValueInclusive ? "≤" : "<",
      maxComparison: numberOptions.maxValueInclusive ? "≤" : "<",
      max: numberOptions.maxValue
    });
  }
  return translocoService.translate("common.error.error", {
    propertyName,
    min: numberOptions.minValue,
    minComparison: numberOptions.minValueInclusive ? "≤" : "<",
    maxComparison: numberOptions.maxValueInclusive ? "≤" : "<",
    max: numberOptions.maxValue
  });
};

/**
 * Creates the proper validation error message for value of type number based on the numberOptions.
 * @param propertyName The name of the property for the number
 * @param numberOptions The options for the number
 * @returns the short validation error message for value of type number based on the numberOptions.
 */
export const numberValidationErrorShort = (propertyName: string, numberOptions: NumberOptions): string => {
  var decimalPlaces = numberOptions.decimalPlaces;
  var minComparison = numberOptions.minValueInclusive ? "≤" : "<";
  var maxComparison = numberOptions.maxValueInclusive ? "≤" : "<";

  return `${decimalPlaceFormatter(numberOptions.minValue, decimalPlaces)} 
  ${minComparison} ${propertyName} ${maxComparison} 
  ${decimalPlaceFormatter(numberOptions.maxValue, decimalPlaces)}`;
};

/**
 * Calculate the value for voltage drop setting limit percent
 * @param actual1PhaseVoltage Single phase actual voltage
 * @param inputValue User value
 * @param isMinVoltChanged Determine if user changed minimum voltage at load termimals
 * @returns Limit percent calculated value
 */
export const calcVoltageDropLimitPercent = (actual1PhaseVoltage: number, inputValue: number, isMinVoltChanged: boolean): number => {
  var value = isMinVoltChanged ? (actual1PhaseVoltage - inputValue) : inputValue;
  return (value / actual1PhaseVoltage * 100);
}

/**
 * Calculated the value for minimum voltage at load termimals
 * @param actual1PhaseVoltage Single phase actual voltage
 * @param limitPercent Limit percent value
 * @returns Calculated value
 */
export const calcVoltageDropMinVoltageLimit = (actual1PhaseVoltage: number, limitPercent: number): number => {
  return actual1PhaseVoltage - (limitPercent * actual1PhaseVoltage) / 100;
}

/**
 * Calculated the value for voltage drop limit voltage
 * @param singlePhaseVoltage Single phase voltage
 * @param limitPercent Limit percent value
 * @returns Calculated value
 */
export const calcVoltageDropVoltageLimit = (singlePhaseVoltage: number, limitPercent: number): number => {
  return (limitPercent * singlePhaseVoltage) / 100;
}

/**
 * Formatting number input with specified decimal places
 * @param value Input value
 * @param allowedDecimalPlaces Maximum allowed decimal places
 * @returns return formatted value e.g. value is 123.45678 and allowedDecimalPlaces is 4 then formatted value is 123.4568
 */
export const decimalPlaceFormatter = (value: number, allowedDecimalPlaces: number): number => {
  return Number(value.toFixed(allowedDecimalPlaces));
}

/**
 * Throws error of type Observable and triggers an Alarm, with the appropriate error/alarm message.
 * @param errorMessage The error/alarm message
 * @returns an Observable that emits no items to the Observer and immediately emits an error notification.
 */
export const throwErrorObservableWithAlertMessage = (errorMessage: string): Observable<never> => {
  console.log(errorMessage);
  alert(errorMessage);
  return throwError(() => new Error(errorMessage));
}

/**
 * Gets the selection option display value.
 * @param selectionOptions The input selection options.
 * @param value The input value.
 * @returns Returns the display value from the input selection options that corresponds to the input value,
 * if the input value is not present in the input selection options then it returns undefined.
 */
export const getSelectionOptionDisplayValue = <T>(selectionOptions: Array<SelectionOption<T>>, value: T): string | null | undefined => {
  var displayValue = selectionOptions.find(p => p.value == value)?.displayValue;
  //console.log("getSelectionOptionDisplayValue-> displayValue: " + displayValue);
  return displayValue;
}

/**
 * Gets the selection option value.
 * @param selectionOptions The input selection options.
 * @param displayValue The input display value.
 * @returns Returns the value from the input selection options that corresponds to the input display value,
 * if the input display value is not present in the input selection options then it returns undefined.
 */
export const getSelectionOptionValue = <T>(selectionOptions: Array<SelectionOption<T>>, displayValue: string | null): T | null | undefined => {
  var value = selectionOptions.find(p => p.displayValue == displayValue)?.value;
  //console.log("getSelectionOptionValue-> value: " + value);
  return value;
}

/**
 * Gets the name of the device.
 * @param device Data about a device.
 * @param auto The string that represents that the device has an auto rating.
 * @param translocoService The service that provides the string translations
 * @returns Returns the name of the device.
 */
export const getDeviceName = (device: ProtectiveDevice | null, translocoService: TranslocoService): string => {
  if (device == null) {
    return "";
  }

  let pdName = "";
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
      pdName += " ";
    }

    pdName += device.family;
  }

  if (!typeIsFalsy) {
    if (!familyIsFalsy) {
      pdName += " ";
    }

    pdName += device.type;
  }

  if (!protectionIsFalsy) {
    if (!typeIsFalsy) {
      pdName += " ";
    }

    pdName += device.protection;
  }

  if (!protectionIsFalsy) {
    pdName += " ";
  }

  if (!namesAreFalsy && !ratingIsFalsy) {
    pdName += device.isAutoRating
      ? translocoService.translate("common.device.auto")
      : (device.rating + " A");
  }

  return pdName;
}