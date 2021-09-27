import { ProjectStatus } from "@hcworkspace/hcui/projects/model";
import { Observable } from "rxjs";

export abstract class StateService {    
  abstract accountId$: Observable<string>;
  abstract isTrialUser$: Observable<boolean>;
  abstract estimatesForProjectStatus$: Observable<ProjectStatus>;
  abstract hasEstimatesWithoutAProject$: Observable<boolean>;
  abstract userId$: Observable<string>;
  abstract deleteAllEstimatesForProject(projectId: string);
  abstract clearSelectedEstimate();
}
