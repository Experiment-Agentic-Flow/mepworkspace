import { inject, Injectable, Signal } from '@angular/core';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffContext } from '@hcworkspace/hcui/takeoff/core/model';
import { Observable } from 'rxjs';
import { CoreTakeoffFacade } from '../+state/core-takeoff.facade';

/**
 * `CoreTakeoffApiService`
 * Implements the CoreTakeoffApi abstract class that provides access to core takeoff state and operations.
 * @remarks Delegates to CoreTakeoffFacade internally. Provided as CoreTakeoffApi in HcuiTakeoffCoreDataAccessModule.
 */
@Injectable({
  providedIn: 'root',
})
export class CoreTakeoffApiService implements CoreTakeoffApi {
  private readonly facade = inject(CoreTakeoffFacade);

  activeTakeoff$: Observable<ActiveTakeoff> = this.facade.activeTakeoff$;
  activeTakeoff: Signal<ActiveTakeoff> = this.facade.activeTakeoff;
  isMeasureLinked$: Observable<boolean> = this.facade.isMeasureLinked$;
  takeoffContext$: Observable<TakeoffContext> = this.facade.takeoffContext$;
  contentLoadFailed$: Observable<boolean> = this.facade.contentLoadFailed$;
  linkedMeasureCommitRequested$: Observable<void> = this.facade.linkedMeasureCommitRequested$;
  measureTypeChanged$: Observable<{ measureType: ItemMeasureType }> = this.facade.measureTypeChanged$;
  takeoffQuantityCleared$: Observable<void> = this.facade.takeoffQuantityCleared$;
  takeoffStarted$: Observable<ActiveTakeoff> = this.facade.takeoffStarted$;
  takeoffFinished$: Observable<void> = this.facade.takeoffFinished$;
  takeoffCreated$: Observable<void> = this.facade.takeoffCreated$;
  takeoffError$: Observable<void> = this.facade.takeoffError$;
  takeoffSaved$: Observable<void> = this.facade.takeoffSaved$;

  cancelTakeoff(): void {
    this.facade.cancelTakeoff();
  }

  commitTakeoff(): void {
    this.facade.commitTakeoff();
  }

  updateTakeoffCount(quantity: number): void {
    this.facade.updateTakeoffCount(quantity);
  }

  updateTakeoffLength(quantity: number): void {
    this.facade.updateTakeoffLength(quantity);
  }

  descriptionUpdated(description: string): void {
    this.facade.descriptionUpdated(description);
  }

  catalogNumberUpdated(catalogNumber: string): void {
    this.facade.catalogNumberUpdated(catalogNumber);
  }

  itemTypeUpdated(itemType: string): void {
    this.facade.itemTypeUpdated(itemType);
  }

  manufacturerUpdated(manufacturer: string): void {
    this.facade.manufacturerUpdated(manufacturer);
  }

  measureTypeChanged(measureType: ItemMeasureType, isLengthAndCount: boolean = false): void {
    this.facade.measureTypeChanged(measureType, isLengthAndCount);
  }

  generateNewItemId(): void {
    this.facade.generateNewItemId();
  }
}
