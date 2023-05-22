import { Phase, NumberOptions } from './common.models';

/**
 * Determines if the phase is of type three phase.
 * @param phase
 * @returns true if phase is of type three phase.
 */
export const isThreePhase = (phase: Phase): boolean => {
    // Phase correspondence: SingleA -> 1, SingleB -> 2, SingleC -> 3, Three -> 4. Thus, if phase is 4 then it is three phase.
    return Phase[phase] === "Three";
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
  if((numberOptions.decimalPlaces == undefined || numberOptions.decimalPlaces === 0) && !Number.isInteger(value)){
    return false;
  }

  return true;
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
  // (numberOptions.decimalPlaces == undefined || numberOptions.decimalPlaces === 0), checks if the number must be an integer.
  var mustBeIntegerText = (numberOptions.decimalPlaces == undefined || numberOptions.decimalPlaces === 0) ? ("an integer, which is ") : "";
  
  return propertyName + " must be " + mustBeIntegerText +
    (numberOptions.minValueInclusive ? 'greater than or equal to ' : 'greater than ') + numberOptions.minValue +
    measurementUnitText + " and " +
    (numberOptions.maxValueInclusive ? 'less than or equal to ' : 'less than ') + numberOptions.maxValue +
    measurementUnitText + ".";
  };

  /**
   * Validate number input field with options properties(min and max properties)
   * @param value User input data
   * @param numberOptions Holds the min and max properties for the input field
   * @returns True if user enter correct input else false
   */
export const isNumberInputValueValid = (value: number, numberOptions: NumberOptions): boolean =>{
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

  return true;
};

/**
 * Formating error message for number input field if user entered wrong input
 * @param elementName Input filed name
 * @param numberOptions Holds the min and max properties for the input field
 * @param unit Input field unit
 * @returns Error message 
 */
export const numberInputValidationError = (elementName: string, numberOptions: NumberOptions | undefined, unit: string): string =>{
  return elementName+" must be " +
  (numberOptions!.minValueInclusive ? 'greater than or equal to ' : 'greater than ') + numberOptions!.minValue + " " + unit + " and " +
  (numberOptions!.maxValueInclusive ? 'less than or equal to ' : 'less than ') + numberOptions!.maxValue +" " + unit + ".";
}

/**
 * Calculate the value for voltage drop setting limit percent
 * @param actual1PhaseVoltage Single phase actual voltage
 * @param inputValue User value
 * @param isMinVoltChanged Determine if user changed minimum voltage at load termimals
 * @returns Limit percent calculated value
 */
export const calcVoltageDropLimitPercent = (actual1PhaseVoltage: number, inputValue: number, isMinVoltChanged: boolean): number =>{
  var value = isMinVoltChanged? (actual1PhaseVoltage - inputValue) : inputValue;
  return (value / actual1PhaseVoltage * 100);
}

/**
 * Calculated the value for minimum voltage at load termimals
 * @param actual1PhaseVoltage Single phase actual voltage
 * @param limitPercent Limit percent value
 * @returns Calculated value
 */
export const calcVoltageDropMinVoltageLimit = (actual1PhaseVoltage: number, limitPercent: number): number =>{
  return actual1PhaseVoltage - (limitPercent * actual1PhaseVoltage) / 100;
}

/**
 * Calculated the value for voltage drop limit voltage
 * @param singlePhaseVoltage Single phase voltage
 * @param limitPercent Limit percent value
 * @returns Calculated value
 */
export const calcVoltageDropVoltageLimit = (singlePhaseVoltage: number, limitPercent: number): number =>{
  return (limitPercent * singlePhaseVoltage) / 100;
}



/**
 * Formatting number input with specified decimal places
 * @param value Input value
 * @param allowedDecimalPlaces Maximum allowed decimal places
 * @returns return formatted value e.g. value is 123.45678 and allowedDecimalPlaces is 4 then formatted value is 123.4568
 */
export const decimalPlaceFormatter = (value: number, allowedDecimalPlaces: number): number =>{
  return Number(value.toFixed(allowedDecimalPlaces));
}