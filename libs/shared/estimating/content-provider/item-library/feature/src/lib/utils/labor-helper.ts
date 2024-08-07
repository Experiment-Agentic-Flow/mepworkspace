import { LaborUnits } from "@hcworkspace/shared/estimating/estimates/model";
import { LaborCustomDataField } from "./labor-custom-data-field";
import { LaborValues } from '@hcworkspace/shared/content/provider/model';
import { LaborItemProps } from "./labor-item-props";

export class LaborHelper {
  static getLaborDataField(laborUnits: LaborUnits): string {
    switch (laborUnits) {
      case LaborUnits.Labor3:
        return LaborCustomDataField.Labor3Hours;
      case LaborUnits.Labor2:
        return LaborCustomDataField.Labor2Hours;
      case LaborUnits.TrimbleLabor:
        return LaborCustomDataField.LaborHours;
      case LaborUnits.NECANormal:
        return LaborCustomDataField.NECANormal;
      case LaborUnits.NECADifficult:
        return LaborCustomDataField.NECADifficult;
      case LaborUnits.NECAVeryDifficult:
        return LaborCustomDataField.NECAVeryDifficult;
      default:
        return undefined;
    }
  }

  static getCustomItemLaborValueFromLaborValues(
    defaultLaborHours: number,
    laborValues: LaborValues,
    laborUnits: LaborUnits
  ) {
    if (laborUnits && laborValues && Object.values(laborValues).length) {
      return laborValues[LaborHelper.getLaborDataField(laborUnits)] ?? 0;
    }
    return defaultLaborHours;
  }

  static getCustomItemLaborValueFromItemProps(
    itemProps: Partial<LaborItemProps>,
    laborUnits: LaborUnits,
    defaultTrimbleLabor: boolean
  ) {
    if (defaultTrimbleLabor) {
      return itemProps[LaborCustomDataField.LaborHours] ?? 0;
    }
    return itemProps[LaborHelper.getLaborDataField(laborUnits)] ?? 0;
  }
}