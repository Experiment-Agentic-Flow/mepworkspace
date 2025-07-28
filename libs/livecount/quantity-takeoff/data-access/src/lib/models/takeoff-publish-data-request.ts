import { ConnectFileItem } from "./connect-file-data.interface";

export interface TakeoffDataPublishRequest {
  estimateId: string;
  activeColumns: (keyof ConnectFileItem)[];
}