import { Observable } from 'rxjs';

export abstract class StateService {  
  abstract newCanvasFramework$: Observable<boolean>;
}
