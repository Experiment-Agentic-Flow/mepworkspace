import { SystemViewModel } from "./system-view.model";
import { PickList } from "./picklist.model";

export interface SeedSystemPayload {
  systems: SystemViewModel[];
  picklists: PickList[];
}
