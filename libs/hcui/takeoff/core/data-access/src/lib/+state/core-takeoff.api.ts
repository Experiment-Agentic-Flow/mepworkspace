import { Injectable, Signal, inject } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffContext } from '@hcworkspace/hcui/takeoff/core/model';
import { Observable } from 'rxjs';
import { CoreTakeoffFacade } from './core-takeoff.facade';

/**
 * Public API for the core takeoff feature state.
 * @remarks Exposes the externally-consumable subset of CoreTakeoffFacade for use by feature libraries outside the core takeoff library.
 */
@Injectable({ providedIn: 'root' })
export class CoreTakeoffApi {
  private readonly facade = inject(CoreTakeoffFacade);

  // State //
  readonly activeTakeoff$: Observable<ActiveTakeoff> = this.facade.activeTakeoff$;
  readonly activeTakeoff: Signal<ActiveTakeoff> = this.facade.activeTakeoff;
  readonly isMeasureLinked$: Observable<boolean> = this.facade.isMeasureLinked$;
  readonly takeoffContext$: Observable<TakeoffContext> = this.facade.takeoffContext$;
  readonly contentLoadFailed$: Observable<boolean> = this.facade.contentLoadFailed$;

  /**
   * Emits when the takeoff requests a commit of the actively linked measure.
   * Note: Only emits for linked measures, when not linked no external commit is necessary.
   */
  readonly linkedMeasureCommitRequested$: Observable<void> = this.facade.linkedMeasureCommitRequested$;

  // Events //
  /**
   * Emits when the measure type is changed
   */
  readonly measureTypeChanged$: Observable<{ measureType: ItemMeasureType }> = this.facade.measureTypeChanged$;

  /**
   * Emits when the quantity (count or length) is cleared
   */
  readonly takeoffQuantityCleared$: Observable<void> = this.facade.takeoffQuantityCleared$;

  /**
   * Emits when a takeoff has been started (creating or editing)
   */
  readonly takeoffStarted$: Observable<ActiveTakeoff> = this.facade.takeoffStarted$;

  /**
   * Emits when a takeoff has finished (created, edited or cancelled).
   * Does not emit on error.
   */
  readonly takeoffFinished$: Observable<void> = this.facade.takeoffFinished$;

  /**
   * Emits when a takeoff is successfully created
   */
  readonly takeoffCreated$: Observable<void> = this.facade.takeoffCreated$;

  /**
   * Emits when there is an error during takeoff creation or edits
   */
  readonly takeoffError$: Observable<void> = this.facade.takeoffError$;

  /**
   * Emits when a takeoff is successfully created or edited
   */
  readonly takeoffSaved$: Observable<void> = this.facade.takeoffSaved$;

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
