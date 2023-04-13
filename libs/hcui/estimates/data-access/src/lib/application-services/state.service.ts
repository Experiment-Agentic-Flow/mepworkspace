import { Observable } from 'rxjs';


export abstract class StateService {
    abstract isShowV1Estimates$: Observable<boolean>;
}