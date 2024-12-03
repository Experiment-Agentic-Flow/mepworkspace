import { QuantityUom } from '@hcworkspace/sxmobile/shared/model';

export interface CounterConfig {
  counter: number;
  uom: QuantityUom;
  step: number;
}
