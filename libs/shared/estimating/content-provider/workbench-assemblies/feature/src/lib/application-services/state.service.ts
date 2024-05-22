import { Observable } from "rxjs";

export abstract class StateService {
  abstract featureFlag_CT_TrimbleCreatorReplacement$: Observable<boolean>;
}