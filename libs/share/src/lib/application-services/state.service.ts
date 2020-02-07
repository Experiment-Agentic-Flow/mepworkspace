import { Observable } from "rxjs";
import { TakeoffSummary } from '../models/takeoff-summary.model'

export abstract class StateService {
    summary$: Observable<TakeoffSummary>;  
}