import { ProgressStatusEnum } from "../enum/progress-status-enum";
import { Status } from "./status.model";

export class ErpSync {
  status: Status<ProgressStatusEnum>
  vendorCode: string;
  glCode: string;
  erpJobCode: string;
  syncDateTime: string;
}
