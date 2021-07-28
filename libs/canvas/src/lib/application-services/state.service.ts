import { Observable } from 'rxjs';

export abstract class StateService {  
  abstract lcFeatures$: Observable<boolean>;
  abstract lcCopyPasteAnnotations$: Observable<boolean>;
  
}
