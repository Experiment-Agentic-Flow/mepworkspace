import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract cancelCurrentTakeoff();
}
