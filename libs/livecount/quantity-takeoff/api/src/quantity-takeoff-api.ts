import { Objects3DIdentifier } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { Observable } from 'rxjs';

export abstract class QuantityTakeoffApi {
  objects3DIdentifiers$: Observable<Array<Objects3DIdentifier>>;

  // SignalR notification handlers — called by the centralized SignalR effects
  abstract handleDeleteTakeoffEntriesSignalRSuccess(transactionId: string): void;
  abstract handleDeleteTakeoffEntriesSignalRFailure(error: string): void;
  abstract handleSaveTakeoffWithAnnotationsSignalRSuccess(takeoffEntryIds: string[]): void;
  abstract handleSaveTakeoffWithAnnotationsSignalRFailure(error: string): void;
}
