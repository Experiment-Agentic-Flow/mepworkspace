import { Observable } from 'rxjs';

export abstract class StateService {
  abstract enableTrimbleConnectProjects$: Observable<boolean>;

  /** @example "/attachments" */
  abstract documentManagerRouteLink: string;

  abstract updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number);
}
