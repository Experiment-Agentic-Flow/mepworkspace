import { getCategoriesForIndustry } from './schedule-industry-category.utils';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

describe('getCategoriesForIndustry', () => {
  const electricalCategories = [
    ScheduleCategory.communications,
    ScheduleCategory.conduitsAndRaceways,
    ScheduleCategory.fireAlarm,
    ScheduleCategory.lightingFixtures,
    ScheduleCategory.motorsAndControls,
    ScheduleCategory.motorizedAndHVACEquipment,
    ScheduleCategory.outletsAndReceptacles,
    ScheduleCategory.powerDistributionEquipment,
    ScheduleCategory.security,
    ScheduleCategory.switchesAndSensors,
  ];

  const mechanicalCategories = [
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
  ];

  it('returns electrical categories for Industry.Electrical', () => {
    const result = getCategoriesForIndustry(Industry.Electrical);
    expect(result).toEqual(expect.arrayContaining(electricalCategories));
    expect(result).toHaveLength(electricalCategories.length);
  });

  it('returns electrical categories for Industry.ICT', () => {
    const result = getCategoriesForIndustry(Industry.ICT);
    expect(result).toEqual(expect.arrayContaining(electricalCategories));
    expect(result).toHaveLength(electricalCategories.length);
  });

  it('returns mechanical categories for Industry.Mechanical', () => {
    const result = getCategoriesForIndustry(Industry.Mechanical);
    expect(result).toEqual(expect.arrayContaining(mechanicalCategories));
    expect(result).toHaveLength(mechanicalCategories.length);
  });

  it('returns mechanical categories for Industry.SheetMetal', () => {
    const result = getCategoriesForIndustry(Industry.SheetMetal);
    expect(result).toEqual(expect.arrayContaining(mechanicalCategories));
    expect(result).toHaveLength(mechanicalCategories.length);
  });

  it('returns all categories for unknown industry', () => {
    const result = getCategoriesForIndustry('Unknown' as Industry);
    const allCategories = Object.values(ScheduleCategory);
    expect(result).toEqual(expect.arrayContaining(allCategories));
    expect(result).toHaveLength(allCategories.length);
  });
});
