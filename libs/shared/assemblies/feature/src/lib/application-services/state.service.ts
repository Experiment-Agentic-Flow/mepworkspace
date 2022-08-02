import { ContentProvider } from "@hcworkspace/data-models/estimate-models";
import { Observable } from "rxjs";

export abstract class StateService {
  abstract contentProviders$: Observable<ContentProvider[]>;
  abstract selectedCustomerId$: Observable<string>;
}
