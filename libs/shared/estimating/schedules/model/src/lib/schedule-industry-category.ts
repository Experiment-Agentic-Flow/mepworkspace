import { ScheduleCategory } from './schedule-category';

export const ELECTRICAL_CATEGORIES = new Set<ScheduleCategory>([
  ScheduleCategory.communications,
  ScheduleCategory.conduitsAndRaceways,
  ScheduleCategory.fireAlarm,
  ScheduleCategory.scheduleLightingFixtures,
  ScheduleCategory.motorsAndControls,
  ScheduleCategory.motorizedAndHVACEquipment,
  ScheduleCategory.outletsAndReceptacles,
  ScheduleCategory.powerDistributionEquipment,
  ScheduleCategory.security,
  ScheduleCategory.switchesAndSensors,
]);

export const MECHANICAL_CATEGORIES = new Set<ScheduleCategory>([
  ScheduleCategory.controlsAndSensors,
  ScheduleCategory.dampers,
  ScheduleCategory.ductwork,
  ScheduleCategory.expansionTanks,
  ScheduleCategory.fansAndBlowers,
  ScheduleCategory.filters,
  ScheduleCategory.fireProtectionSystems,
  ScheduleCategory.fittings,
  ScheduleCategory.grillesAndDiffusers,
  ScheduleCategory.heatExchangers,
  ScheduleCategory.hvacSystems,
  ScheduleCategory.insulation,
  ScheduleCategory.mechanicalEquipment,
  ScheduleCategory.meters,
  ScheduleCategory.pipingSystems,
  ScheduleCategory.plumbingFixtures,
  ScheduleCategory.pumps,
  ScheduleCategory.tanksAndStorage,
  ScheduleCategory.terminalUnits,
  ScheduleCategory.trapsAndDrains,
  ScheduleCategory.valves,
  ScheduleCategory.ventsAndLouvers,
]);
