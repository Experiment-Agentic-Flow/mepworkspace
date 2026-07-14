import { Injectable } from '@angular/core';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import { QuantityTakeoffManagerFacade } from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.facade';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffApiService implements QuantityTakeoffApi {
  objects3DIdentifiers$ = this.quantityTakeoffManagerFacade.objects3DIdentifiers$;

  constructor(private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade) {}

  handleDeleteTakeoffEntriesSignalRSuccess(transactionId: string): void {
    this.quantityTakeoffManagerFacade.handleDeleteTakeoffEntriesSignalRSuccess(transactionId);
  }

  handleDeleteTakeoffEntriesSignalRFailure(error: string): void {
    this.quantityTakeoffManagerFacade.handleDeleteTakeoffEntriesSignalRFailure(error);
  }

  handleSaveTakeoffWithAnnotationsSignalRSuccess(takeoffEntryIds: string[]): void {
    this.quantityTakeoffManagerFacade.handleSaveTakeoffWithAnnotationsSignalRSuccess(takeoffEntryIds);
  }

  handleSaveTakeoffWithAnnotationsSignalRFailure(error: string): void {
    this.quantityTakeoffManagerFacade.handleSaveTakeoffWithAnnotationsSignalRFailure(error);
  }
}
