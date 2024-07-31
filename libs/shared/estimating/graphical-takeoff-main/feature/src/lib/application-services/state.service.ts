import {
  CanvasSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';

export abstract class StateService {
  //Unable to remove as differrent implementations in the different applications
  abstract canvasSettings$: Observable<CanvasSettings>;
  abstract enableAddersElevation$: Observable<boolean>;
  

  abstract canDeleteLinkedAnnotations();
}