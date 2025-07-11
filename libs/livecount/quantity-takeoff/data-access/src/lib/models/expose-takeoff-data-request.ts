import { ConnectFileItem } from "./connect-file-data.interface";

export interface ExposeTakeoffDataRequest {
  estimateId: string;
  activeColumns: (keyof ConnectFileItem)[];
}