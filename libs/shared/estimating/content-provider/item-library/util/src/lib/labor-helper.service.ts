import { Injectable } from '@angular/core';
import { LaborUnits } from "@hcworkspace/shared/estimating/estimates/model";
import { LaborValues } from '@hcworkspace/shared/content/provider/model';
import { LaborCustomDataField, LaborItemProps } from "@hcworkspace/shared/estimating/content-provider/item-library/model";

@Injectable({
  providedIn: 'root'
})
export class LaborHelperService {

  constructor() { }
  getLaborDataField(laborUnits: LaborUnits): string {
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

  getCustomItemLaborValueFromLaborValues(
    defaultLaborHours: number,
    laborValues: LaborValues,
    laborUnits: LaborUnits
  ) {
    if (laborUnits && laborValues && Object.values(laborValues).length) {
      return laborValues[this.getLaborDataField(laborUnits)] ?? 0;
    }
    return defaultLaborHours;
  }

  getCustomItemLaborValueFromItemProps(
    itemProps: Partial<LaborItemProps>,
    laborUnits: LaborUnits,
  ) {
    return itemProps[this.getLaborDataField(laborUnits)] ?? 0;
  }
}