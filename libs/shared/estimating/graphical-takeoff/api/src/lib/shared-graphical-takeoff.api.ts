import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Observable } from 'rxjs';

export abstract class SharedGraphicalTakeoffApi {
  abstract readonly nextTakeoff$: Observable<NextTakeoff>;
  abstract get nextTakeoff(): NextTakeoff;
  abstract setNextTakeoff(nextTakeoff: NextTakeoff): void;
  abstract clearNextTakeoff(): void;
}

export interface NextTakeoff {
  takeoffId: string;
  command: CanvasCommand;
  isLinkToEstimatingStep: boolean;
  canDraw: boolean;
}
