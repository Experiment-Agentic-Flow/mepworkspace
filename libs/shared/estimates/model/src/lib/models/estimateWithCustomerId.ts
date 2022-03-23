import { Estimate } from './estimate';

export interface EstimateWithCustomerId extends Estimate {
  customerId: string;
}
