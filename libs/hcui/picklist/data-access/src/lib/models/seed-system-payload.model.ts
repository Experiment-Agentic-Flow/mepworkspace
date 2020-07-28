import { SystemViewModel } from "./system-view.model";
import { PickListViewModel } from "@hcworkspace/data-models/estimate-models";

export interface SeedSystemPayload {
  systems: SystemViewModel[];
  picklists: PickListViewModel[];
}
