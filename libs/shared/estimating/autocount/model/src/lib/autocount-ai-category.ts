/** This enum should be a match with the DetectionCategory enum from server side:
 *  https://bitbucket.trimble.tools/projects/LIV/repos/trimble.pattern.console/browse/src/Trimble.Pattern.Inference.Client/Models/DetectionCategory.cs
 *  plus the OldAutomatedSearch category which is used for the old automated search (without auto detect category)
 */
export enum AutocountAICategory {
  // Existing / Legacy
  Undefined = 'Undefined',
  OldAutomatedSearch = 'OldAutomatedSearch',

  // Electrical / ICT Categories
  OutletsAndReceptacles = 'ReceptacleRecognition', // for backward compatibility we keep the value 'ReceptacleRecognition' but display 'Outlets and Receptacles' in the UI
  SwitchesAndSensors = 'SwitchRecognition', // for backward compatibility we keep the value 'SwitchRecognition' but display 'Switches and Sensors' in the UI
  LightingFixtures = 'LightingFixtures',
  FireAlarm = 'FireAlarm',
  Communications = 'Communications',
  MotorsAndControls = 'MotorsAndControls',
  MotorizedAndHVACEquipment = 'MotorizedAndHVACEquipment',
  PowerDistributionEquipment = 'PowerDistributionEquipment',
  Security = 'Security',
  ConduitsAndRaceways = 'ConduitsAndRaceways',

  // Mechanical / Sheet Metal Categories
  Pipes = 'Pipes',
  PipeFittings = 'PipeFittings',
  Ducts = 'Ducts',
  DuctFittings = 'DuctFittings',
  Valves = 'Valves',
  Dampers = 'Dampers',
  TrapsAndDrains = 'TrapsAndDrains',
  ControlsAndSensors = 'ControlsAndSensors',
  PlumbingFixtures = 'PlumbingFixtures',
  TerminalUnits = 'TerminalUnits',
  FireProtectionSystems = 'FireProtectionSystems',
  MechanicalEquipment = 'MechanicalEquipment',
  TanksAndStorage = 'TanksAndStorage',
  Insulation = 'Insulation',

  // Shared Categories
  Uncategorized = 'Uncategorized',
}

/**
 * Logical order used for displaying the categories in the UI.
 */
export const orderedElectricalAutocountAiCategories: AutocountAICategory[] = [
  AutocountAICategory.ConduitsAndRaceways,
  AutocountAICategory.LightingFixtures,
  AutocountAICategory.OutletsAndReceptacles,
  AutocountAICategory.SwitchesAndSensors,
  AutocountAICategory.MotorsAndControls,
  AutocountAICategory.MotorizedAndHVACEquipment,
  AutocountAICategory.Security,
  AutocountAICategory.FireAlarm,
  AutocountAICategory.PowerDistributionEquipment,
  AutocountAICategory.Communications,
  AutocountAICategory.Uncategorized,
];

export const orderedMechanicalSheetMetalAutocountAiCategories: AutocountAICategory[] = [
  AutocountAICategory.Pipes,
  AutocountAICategory.PipeFittings,
  AutocountAICategory.Ducts,
  AutocountAICategory.DuctFittings,
  AutocountAICategory.Valves,
  AutocountAICategory.Dampers,
  AutocountAICategory.TrapsAndDrains,
  AutocountAICategory.ControlsAndSensors,
  AutocountAICategory.PlumbingFixtures,
  AutocountAICategory.TerminalUnits,
  AutocountAICategory.FireProtectionSystems,
  AutocountAICategory.MechanicalEquipment,
  AutocountAICategory.TanksAndStorage,
  AutocountAICategory.Insulation,
  AutocountAICategory.Uncategorized,
];
