import { ScheduleCategory } from './schedule-category';

export const ELECTRICAL_CATEGORIES = new Set<ScheduleCategory>([
  ScheduleCategory.OutletsAndReceptacles,
  ScheduleCategory.SwitchesAndSensors,
  ScheduleCategory.ScheduleLightingFixtures,
  ScheduleCategory.FireAlarm,
  ScheduleCategory.Security,
  ScheduleCategory.Communications,
  ScheduleCategory.MotorsAndControls,
  ScheduleCategory.MotorizedAndHVACEquipment,
  ScheduleCategory.PowerDistributionEquipment,
  ScheduleCategory.ConduitsAndRaceways,
]);

export const MECHANICAL_CATEGORIES = new Set<ScheduleCategory>([
  ScheduleCategory.Pipes,
  ScheduleCategory.PipeFittings,
  ScheduleCategory.Ducts,
  ScheduleCategory.DuctFittings,
  ScheduleCategory.Valves,
  ScheduleCategory.Dampers,
  ScheduleCategory.TrapsAndDrains,
  ScheduleCategory.ControlsAndSensors,
  ScheduleCategory.PlumbingFixtures,
  ScheduleCategory.TerminalUnits,
  ScheduleCategory.FireProtectionSystems,
  ScheduleCategory.MechanicalEquipment,
  ScheduleCategory.TanksAndStorage,
  ScheduleCategory.Insulation,
]);
