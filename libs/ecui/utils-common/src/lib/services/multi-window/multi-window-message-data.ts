import { ValueAndUnit } from "@hcworkspace/ecui/utils-common-model";

export interface LinkedAnnotationQuantitiesChangedData {
  id: string;
  count: ValueAndUnit;
  length: ValueAndUnit;
  area: ValueAndUnit;
}