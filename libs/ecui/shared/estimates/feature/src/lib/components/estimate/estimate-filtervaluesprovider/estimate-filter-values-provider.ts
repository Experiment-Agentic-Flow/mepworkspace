import { FieldPath, ValuesProvider } from '@hcworkspace/ecui/utils-common';
import { CostItem } from '../../../data/cost-item';
import { Estimate } from '../../../data/estimate';
import { EstimateItem } from '../../../data/estimate-item';
import { WbsItem } from '../../../data/WbsItem';
import { WbsType } from '../../../data/WbsType';
import { FilterByValueValue } from './filter-by-value-value';

export class EstimateFilterValuesProvider implements ValuesProvider {
  constructor(
    public estimate: Estimate,
    public units: { code: string }[]
  ) {}

  // recipient of a EstimateFilterValuesProvider can assign a value here to get updates
  dataSetHasChanged: (rowsAdded: boolean, rowsDeleted: boolean, fieldChanged: boolean, fieldName: string) => void;

  // TODO: Does it need to format values especially for money?
  getValues(fieldName: string): FilterByValueValue[] {
    const values: FilterByValueValue[] = [];
    let isUnit = false;
    let wbsType: WbsType;

    if (fieldName === FieldPath.nameof<EstimateItem>('takeoffUnit')) {
      isUnit = true;
    } else {
      let parts = EstimateItem.getAndSplitCostItemFieldName(fieldName);
      if (parts && parts[2] === FieldPath.nameof<CostItem>('unit')) {
        isUnit = true;
      } else {
        parts = EstimateItem.getAndSplitWbsItemFieldName(fieldName);
        if (parts) {
          wbsType = this.estimate.wbsTypes.find((wt) => wt.code === parts[1]);
          fieldName = parts[2];
        }
      }
    }

    if (isUnit) {
      this.units.forEach((unit) => {
        values.push(new FilterByValueValue(unit.code, unit.code));
      });
    } else if (wbsType) {
      wbsType.wbsItems.forEach((wi) => {
        const fieldValue = wi instanceof WbsItem ? wi.getFieldValue(fieldName) : wi[fieldName];
        const key = fieldValue.toString();
        if (key) {
          values.push(new FilterByValueValue(key, fieldValue));
        }
      });
    } else {
      this.estimate.estimateItems.forEach((ei) => {
        const fieldValue = ei.getFieldValue(fieldName);
        if (fieldValue) {
          const key = fieldValue.toString();
          if (key) {
            values.push(new FilterByValueValue(key, fieldValue));
          }
        }
      });
    }

    return values;
  }
}
