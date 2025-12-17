import { ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { ELECTRICAL_CATEGORIES, MECHANICAL_CATEGORIES } from '@hcworkspace/shared/estimating/schedules/model';

export function getCategoriesForIndustry(industry: Industry): ScheduleCategory[] {
  switch (industry) {
    case Industry.Electrical:
    case Industry.ICT:
      return [...ELECTRICAL_CATEGORIES];
    case Industry.Mechanical:
    case Industry.SheetMetal:
      return [...MECHANICAL_CATEGORIES];
    default:
      return Object.values(ScheduleCategory);
  }
}
