import { Observable } from 'rxjs';

export abstract class StateService {  
  abstract newCanvasFramework$: Observable<boolean>;
  abstract lcFeatures$: Observable<boolean>;
  abstract lcCopyPasteAnnotations$: Observable<boolean>;
  
}
