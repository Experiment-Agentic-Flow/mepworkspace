import { getCategoriesForIndustry } from './schedule-industry-category.utils';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

describe('getCategoriesForIndustry', () => {
  const electricalCategories = [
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
  ];

  const mechanicalCategories = [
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
