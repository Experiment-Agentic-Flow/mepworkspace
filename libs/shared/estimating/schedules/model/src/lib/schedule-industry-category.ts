import { ScheduleCategory } from './schedule-category';

export const ELECTRICAL_CATEGORIES = new Set<ScheduleCategory>([
  ScheduleCategory.outletsAndReceptacles,
  ScheduleCategory.switchesAndSensors,
  ScheduleCategory.lightingFixtures,
  ScheduleCategory.fireAlarm,
  ScheduleCategory.security,
  ScheduleCategory.communications,
  ScheduleCategory.motorsAndControls,
  ScheduleCategory.motorizedAndHVACEquipment,
  ScheduleCategory.powerDistributionEquipment,
  ScheduleCategory.conduitsAndRaceways,
]);

export const MECHANICAL_CATEGORIES = new Set<ScheduleCategory>([
  ScheduleCategory.hvacSystems,
  ScheduleCategory.ductwork,
  ScheduleCategory.pipingSystems,
  ScheduleCategory.valves,
  ScheduleCategory.fittings,
  ScheduleCategory.pumps,
  ScheduleCategory.fansAndBlowers,
  ScheduleCategory.heatExchangers,
  ScheduleCategory.terminalUnits,
  ScheduleCategory.controlsAndSensors,
  ScheduleCategory.meters,
  ScheduleCategory.insulation,
  ScheduleCategory.fireProtectionSystems,
  ScheduleCategory.plumbingFixtures,
  ScheduleCategory.mechanicalEquipment,
  ScheduleCategory.ventsAndLouvers,
  ScheduleCategory.grillesAndDiffusers,
  ScheduleCategory.expansionTanks,
  ScheduleCategory.filters,
  ScheduleCategory.dampers,
  ScheduleCategory.trapsAndDrains,
  ScheduleCategory.tanksAndStorage,
]);
