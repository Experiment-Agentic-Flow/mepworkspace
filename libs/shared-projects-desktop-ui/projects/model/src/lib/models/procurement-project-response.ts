import { ProjectResponse } from "@hcworkspace/shared/projects/model";
import { Procurement } from "./procurement";

export interface ProcurementProjectResponse extends ProjectResponse {
  procurement: Procurement
}
