import { UnlinkTakeoffId } from '@hcworkspace/shared/estimating/annotations/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract userSettings$: Observable<any>;

  abstract saveUserSettings(any);
  abstract clearSelectedAnnotationGroup();
  abstract linkAnnotationGroup(groupId: string, takeoffId: string);
  abstract unlinkTakeoffs(unlinkTakeoffIds: UnlinkTakeoffId[]);

  abstract getDrawingAreaUnit(): string;
  abstract getDrawingLengthUnit(): string;
  abstract getDrawingCountUnit(): string;
}
