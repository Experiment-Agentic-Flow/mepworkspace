import { LaborUnits } from "@hcworkspace/shared/estimating/estimates/model";
import { LaborCustomDataField } from "./labor-custom-data-field";
import { LaborValues } from '@hcworkspace/shared/content/provider/model';

export class LaborHelper {
  static getLaborUnit(laborUnits: LaborUnits): string {
    switch (laborUnits) {
      case LaborUnits.Labor3:
        return LaborCustomDataField.Labor3Hours;
      case LaborUnits.Labor2:
        return LaborCustomDataField.Labor2Hours;
      case LaborUnits.TrimbleLabor:
        return LaborCustomDataField.LaborHours;
      default:
        return undefined;
    }
  }

  static getCustomItemLaborValue(
    defaultLaborHours: number,
    laborValues: LaborValues,
    laborUnits: LaborUnits
  ) {
    let laborHours = defaultLaborHours;

    if (laborUnits && laborValues && Object.values(laborValues).length) {
      return laborValues[LaborHelper.getLaborUnit(laborUnits)] ?? 0;
    }
    return laborHours;
  }
}