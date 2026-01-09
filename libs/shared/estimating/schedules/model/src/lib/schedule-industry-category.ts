import { ScheduleCategory } from './schedule-category';

export const ELECTRICAL_CATEGORIES = new Set<ScheduleCategory>([
  ScheduleCategory.Communications,
  ScheduleCategory.ConduitsAndRaceways,
  ScheduleCategory.FireAlarm,
  ScheduleCategory.ScheduleLightingFixtures,
  ScheduleCategory.MotorsAndControls,
  ScheduleCategory.MotorizedAndHVACEquipment,
  ScheduleCategory.OutletsAndReceptacles,
  ScheduleCategory.PowerDistributionEquipment,
  ScheduleCategory.Security,
  ScheduleCategory.SwitchesAndSensors,
]);

export const MECHANICAL_CATEGORIES = new Set<ScheduleCategory>([
  ScheduleCategory.ControlsAndSensors,
  ScheduleCategory.Dampers,
  ScheduleCategory.Ductwork,
  ScheduleCategory.ExpansionTanks,
  ScheduleCategory.FansAndBlowers,
  ScheduleCategory.Filters,
  ScheduleCategory.FireProtectionSystems,
  ScheduleCategory.Fittings,
  ScheduleCategory.GrillesAndDiffusers,
  ScheduleCategory.HeatExchangers,
  ScheduleCategory.HvacSystems,
  ScheduleCategory.Insulation,
  ScheduleCategory.MechanicalEquipment,
  ScheduleCategory.Meters,
  ScheduleCategory.PipingSystems,
  ScheduleCategory.PlumbingFixtures,
  ScheduleCategory.Pumps,
  ScheduleCategory.TanksAndStorage,
  ScheduleCategory.TerminalUnits,
  ScheduleCategory.TrapsAndDrains,
  ScheduleCategory.Valves,
  ScheduleCategory.VentsAndLouvers,
]);
