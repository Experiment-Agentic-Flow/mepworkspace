/** This enum should be a match with the DetectionCategory enum from server side:
 *  https://bitbucket.trimble.tools/projects/LIV/repos/trimble.pattern.console/browse/src/Trimble.Pattern.Inference.Client/Models/DetectionCategory.cs
 *  plus the OldAutomatedSearch category which is used for the old automated search (without auto detect category)
 */
export enum AutocountAICategory {
  Undefined = 'Undefined',
  OutletsAndReceptacles = 'ReceptacleRecognition', // for backward compatibility we keep the value 'ReceptacleRecognition' but display 'Outlets and Receptacles' in the UI
  SwitchesAndSensors = 'SwitchRecognition', // for backward compatibility we keep the value 'SwitchRecognition' but display 'Switches and Sensors' in the UI
  Communications = 'Communications',
  FireAlarm = 'FireAlarm',
  LightingFixtures = 'LightingFixtures',
  MotorizedAndHVACEquipment = 'MotorizedAndHVACEquipment',
  MotorsAndControls = 'MotorsAndControls',
  PowerDistributionEquipment = 'PowerDistributionEquipment',
  OldAutomatedSearch = 'OldAutomatedSearch',
  UnsupportedClasses = 'UnsupportedClasses',
}
