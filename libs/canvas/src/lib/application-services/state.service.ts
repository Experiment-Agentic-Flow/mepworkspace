import { Observable } from 'rxjs';

export abstract class StateService {  
  abstract lcFeatures$: Observable<boolean>;
  abstract enableCopyPasteAnnotations$: Observable<boolean>;
  abstract enableDimensionTool$: Observable<boolean>;
  
}
