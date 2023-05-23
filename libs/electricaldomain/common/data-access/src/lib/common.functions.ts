import { Phase, NumberOptions, SystemEarthing } from './common.models';

/**
 * Determines if the phase is of type three phase.
 * @param phase
 * @returns true if phase is of type three phase.
 */
export const isThreePhase = (phase: Phase): boolean => {
    return Phase[phase] === "Three";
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
 * @param value
 * @param numberOptions
 * @returns true if the value of type number is valid based on the numberOptions.
 */
export const isNumberValid = (value: number, numberOptions: NumberOptions): boolean => {
  if(numberOptions.minValueInclusive && value < numberOptions.minValue){
    return false;
  }

  if(!numberOptions.minValueInclusive && value <= numberOptions.minValue){
    return false;
  }

  if(numberOptions.maxValueInclusive && value > numberOptions.maxValue){
    return false;
  }

  if(!numberOptions.maxValueInclusive && value >= numberOptions.maxValue){
    return false;
  }

  // Checks if the number must be an integer
  if((numberOptions.decimalPlaces === undefined || numberOptions.decimalPlaces === 0) && !Number.isInteger(value)){
    return false;
  }

  if(numberOptions.decimalPlaces !== undefined && countDecimals(value) > numberOptions.decimalPlaces){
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
  if(Math.floor(value) === value){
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
  if(numberOptions.decimalPlaces === undefined || numberOptions.decimalPlaces === 0){
    typeText = "an integer, which is "
  }
  else if (numberOptions.decimalPlaces !== undefined && numberOptions.decimalPlaces > 0){
    typeText = "a number with a maximum of " + numberOptions.decimalPlaces + " decimal places, which is "
  }
  
  return propertyName + " must be " + typeText +
  (numberOptions.minValueInclusive ? 'greater than or equal to ' : 'greater than ') + numberOptions.minValue +
  measurementUnitText + " and " +
  (numberOptions.maxValueInclusive ? 'less than or equal to ' : 'less than ') + numberOptions.maxValue +
  measurementUnitText + ".";
  };