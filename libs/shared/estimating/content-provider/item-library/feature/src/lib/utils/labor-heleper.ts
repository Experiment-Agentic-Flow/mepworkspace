import { LaborUnits } from "@hcworkspace/shared/estimating/estimates/model";
import { LaborCustomDataField } from "./labor-custom-data-field";

export class LaborHelper {
  static getLaborUnit(laborUnits: LaborUnits): string {
    switch (laborUnits) {
      case LaborUnits.Labor3:
        return LaborCustomDataField.labor3Hours;
      case LaborUnits.Labor2:
        return LaborCustomDataField.labor2Hours;
      case LaborUnits.TrimbleLabor:
        return LaborCustomDataField.laborHours;
      default:
        return undefined;
    }
  }
}