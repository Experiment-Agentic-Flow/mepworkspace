import { Observable } from "rxjs";

export abstract class StateService {    
    abstract accountId$: Observable<string>;
    abstract estimatesStatus$: Observable<any>
    abstract deleteAllEstimatesForProject(projectId: string);
}