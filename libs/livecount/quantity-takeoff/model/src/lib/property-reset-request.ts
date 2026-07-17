import { ConnectFileItem } from '@hcworkspace/livecount/quantity-takeoff/data-access';
export interface PropertyResetRequest {
  fieldName: string;
  takeoffData: ConnectFileItem;
}
