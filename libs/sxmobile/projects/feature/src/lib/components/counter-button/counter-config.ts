import { QuantityUom } from "@hcworkspace/sxmobile/projects/model";

export interface CounterConfig {
  counter: number;
  uom: QuantityUom;
  step: number;
}
