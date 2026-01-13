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
  ScheduleCategory.HvacSystems,
  ScheduleCategory.Ductwork,
  ScheduleCategory.PipingSystems,
  ScheduleCategory.Valves,
  ScheduleCategory.Fittings,
  ScheduleCategory.Pumps,
  ScheduleCategory.FansAndBlowers,
  ScheduleCategory.HeatExchangers,
  ScheduleCategory.TerminalUnits,
  ScheduleCategory.ControlsAndSensors,
  ScheduleCategory.Meters,
  ScheduleCategory.Insulation,
  ScheduleCategory.FireProtectionSystems,
  ScheduleCategory.PlumbingFixtures,
  ScheduleCategory.MechanicalEquipment,
  ScheduleCategory.VentsAndLouvers,
  ScheduleCategory.GrillesAndDiffusers,
  ScheduleCategory.ExpansionTanks,
  ScheduleCategory.Filters,
  ScheduleCategory.Dampers,
  ScheduleCategory.TrapsAndDrains,
  ScheduleCategory.TanksAndStorage,
]);
