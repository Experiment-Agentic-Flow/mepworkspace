import { getCategoriesForIndustry } from './schedule-industry-category.utils';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';

describe('getCategoriesForIndustry', () => {
  it('returns electrical categories for Industry.Electrical', () => {
    const result = getCategoriesForIndustry(Industry.Electrical);
    expect(result).toContain(ScheduleCategory.lightingFixtures);
    expect(result).not.toContain(ScheduleCategory.ductwork);
  });

  it('returns electrical categories for Industry.ICT', () => {
    const result = getCategoriesForIndustry(Industry.ICT);
    expect(result).toContain(ScheduleCategory.security);
    expect(result).not.toContain(ScheduleCategory.ductwork);
  });

  it('returns mechanical categories for Industry.Mechanical', () => {
    const result = getCategoriesForIndustry(Industry.Mechanical);
    expect(result).toContain(ScheduleCategory.ductwork);
    expect(result).not.toContain(ScheduleCategory.lightingFixtures);
  });

  it('returns mechanical categories for Industry.SheetMetal', () => {
    const result = getCategoriesForIndustry(Industry.SheetMetal);
    expect(result).toContain(ScheduleCategory.ductwork);
    expect(result).not.toContain(ScheduleCategory.lightingFixtures);
  });

  it('returns all categories for unknown industry', () => {
    const result = getCategoriesForIndustry('Unknown' as Industry);
    expect(result.length).toBeGreaterThan(10);
    expect(result).toContain(ScheduleCategory.lightingFixtures);
    expect(result).toContain(ScheduleCategory.ductwork);
  });
});
