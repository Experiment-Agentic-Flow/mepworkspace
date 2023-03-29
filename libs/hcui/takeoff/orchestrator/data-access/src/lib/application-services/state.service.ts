import { Observable } from 'rxjs';

export abstract class TakeoffOrchestratorDataAccessStateServiceInterface {
  abstract featureDevRefactorTakeoff$: Observable<boolean>;
}
