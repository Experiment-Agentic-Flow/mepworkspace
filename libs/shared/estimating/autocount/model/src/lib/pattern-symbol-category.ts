import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

export enum PatternSymbolCategory {
  ConduitsAndRaceways = 'CONDUITS_AND_RACEWAYS',
  LightingFixtures = 'LIGHTING_FIXTURES',
  OutletsAndReceptacles = 'OUTLETS_AND_RECEPTACLES',
  SwitchesAndSensors = 'SWITCHES_AND_SENSORS',
  MotorsAndControls = 'MOTORS_AND_CONTROLS',
  MotorizedAndHvacEquipment = 'MOTORIZED_AND_HVAC_EQUIPMENT',
  Security = 'SECURITY',
  FireAlarm = 'FIRE_ALARM',
  PowerDistributionEquipment = 'POWER_DISTRIBUTION_EQUIPMENT',
  Communications = 'COMMUNICATIONS',

  Pipes = 'PIPES',
  PipeFittings = 'PIPE_FITTINGS',
  Ducts = 'DUCTS',
  DuctFittings = 'DUCT_FITTINGS',
  Valves = 'VALVES',
  Dampers = 'DAMPERS',
  TrapsAndDrains = 'TRAPS_AND_DRAINS',
  ControlsAndSensors = 'CONTROLS_AND_SENSORS',
  PlumbingFixtures = 'PLUMBING_FIXTURES',
  TerminalUnits = 'TERMINAL_UNITS',
  FireProtectionSystems = 'FIRE_PROTECTION_SYSTEMS',
  MechanicalEquipment = 'MECHANICAL_EQUIPMENT',
  TanksAndStorage = 'TANKS_AND_STORAGE',
  Insulation = 'INSULATION',
}

export const getAutoCountCategoriesByIndustry = (industry: Industry): readonly PatternSymbolCategory[] => {
  switch (industry) {
    case Industry.Electrical:
    case Industry.ICT: {
      return orderedElectricalAutocountCategories;
    }
    case Industry.Mechanical:
    case Industry.SheetMetal: {
      return orderedMechanicalSheetMetalAutocountCategories;
    }
    default: {
      return allAutocountCategories;
    }
  }
};

/**
 * Logical order used for displaying the categories in the UI.
 */
const orderedElectricalAutocountCategories = Object.freeze([
  PatternSymbolCategory.ConduitsAndRaceways,
  PatternSymbolCategory.LightingFixtures,
  PatternSymbolCategory.OutletsAndReceptacles,
  PatternSymbolCategory.SwitchesAndSensors,
  PatternSymbolCategory.MotorsAndControls,
  PatternSymbolCategory.MotorizedAndHvacEquipment,
  PatternSymbolCategory.Security,
  PatternSymbolCategory.FireAlarm,
  PatternSymbolCategory.PowerDistributionEquipment,
  PatternSymbolCategory.Communications,
]);

/**
 * Logical order used for displaying the categories in the UI.
 */
const orderedMechanicalSheetMetalAutocountCategories = Object.freeze([
  PatternSymbolCategory.Pipes,
  PatternSymbolCategory.PipeFittings,
  PatternSymbolCategory.Ducts,
  PatternSymbolCategory.DuctFittings,
  PatternSymbolCategory.Valves,
  PatternSymbolCategory.Dampers,
  PatternSymbolCategory.TrapsAndDrains,
  PatternSymbolCategory.ControlsAndSensors,
  PatternSymbolCategory.PlumbingFixtures,
  PatternSymbolCategory.TerminalUnits,
  PatternSymbolCategory.FireProtectionSystems,
  PatternSymbolCategory.MechanicalEquipment,
  PatternSymbolCategory.TanksAndStorage,
  PatternSymbolCategory.Insulation,
]);

export const allAutocountCategories = Object.freeze([
  ...orderedElectricalAutocountCategories,
  ...orderedMechanicalSheetMetalAutocountCategories,
]);

export function getPatternSymbolCategory_fromScheduleCategory(
  scheduleCategory: ScheduleCategory
): PatternSymbolCategory {
  if (!scheduleCategory) {
    return null;
  }

  switch (scheduleCategory) {
    case ScheduleCategory.Communications:
      return PatternSymbolCategory.Communications;
    case ScheduleCategory.ConduitsAndRaceways:
      return PatternSymbolCategory.ConduitsAndRaceways;
    case ScheduleCategory.ControlsAndSensors:
      return PatternSymbolCategory.ControlsAndSensors;
    case ScheduleCategory.Dampers:
      return PatternSymbolCategory.Dampers;
    case ScheduleCategory.DuctFittings:
      return PatternSymbolCategory.DuctFittings;
    case ScheduleCategory.Ducts:
      return PatternSymbolCategory.Ducts;
    case ScheduleCategory.FireAlarm:
      return PatternSymbolCategory.FireAlarm;
    case ScheduleCategory.FireProtectionSystems:
      return PatternSymbolCategory.FireProtectionSystems;
    case ScheduleCategory.Insulation:
      return PatternSymbolCategory.Insulation;
    case ScheduleCategory.ScheduleLightingFixtures:
      return PatternSymbolCategory.LightingFixtures;
    case ScheduleCategory.MechanicalEquipment:
      return PatternSymbolCategory.MechanicalEquipment;
    case ScheduleCategory.MotorizedAndHVACEquipment:
      return PatternSymbolCategory.MotorizedAndHvacEquipment;
    case ScheduleCategory.MotorsAndControls:
      return PatternSymbolCategory.MotorsAndControls;
    case ScheduleCategory.OutletsAndReceptacles:
      return PatternSymbolCategory.OutletsAndReceptacles;
    case ScheduleCategory.PipeFittings:
      return PatternSymbolCategory.PipeFittings;
    case ScheduleCategory.Pipes:
      return PatternSymbolCategory.Pipes;
    case ScheduleCategory.PlumbingFixtures:
      return PatternSymbolCategory.PlumbingFixtures;
    case ScheduleCategory.PowerDistributionEquipment:
      return PatternSymbolCategory.PowerDistributionEquipment;
    case ScheduleCategory.Security:
      return PatternSymbolCategory.Security;
    case ScheduleCategory.SwitchesAndSensors:
      return PatternSymbolCategory.SwitchesAndSensors;
    case ScheduleCategory.TanksAndStorage:
      return PatternSymbolCategory.TanksAndStorage;
    case ScheduleCategory.TerminalUnits:
      return PatternSymbolCategory.TerminalUnits;
    case ScheduleCategory.TrapsAndDrains:
      return PatternSymbolCategory.TrapsAndDrains;
    case ScheduleCategory.Valves:
      return PatternSymbolCategory.Valves;
    case ScheduleCategory.Uncategorized:
      return null;
    default:
      throw new Error(`No matching PatternSymbolCategory for ScheduleCategory: ${scheduleCategory}`);
  }
}
