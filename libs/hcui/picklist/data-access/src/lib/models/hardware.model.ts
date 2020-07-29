import { FittingDetail } from "./fitting-detail.model";
import { Fitting } from "./fitting.model";

export interface Hardware {
  id: string;
  fittingDetail: FittingDetail;
  fittingMetaData: Fitting;
  createdDate: Date | string | null;
}
