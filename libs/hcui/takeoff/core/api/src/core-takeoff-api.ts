import { Signal } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffContext } from '@hcworkspace/hcui/takeoff/core/model';
import { Observable } from 'rxjs';

/**
 * Public API contract for core takeoff feature state.
 * @remarks Implemented by CoreTakeoffApiService in the core data-access library.
 * Use this token in feature libraries outside of the core takeoff library.
 */
export abstract class CoreTakeoffApi {
  // State //
  abstract activeTakeoff$: Observable<ActiveTakeoff>;
  abstract activeTakeoff: Signal<ActiveTakeoff>;
  abstract isMeasureLinked$: Observable<boolean>;
  abstract takeoffContext$: Observable<TakeoffContext>;
  abstract contentLoadFailed$: Observable<boolean>;

  /**
   * Emits when the takeoff requests a commit of the actively linked measure.
   * Note: Only emits for linked measures, when not linked no external commit is necessary.
   */
  abstract linkedMeasureCommitRequested$: Observable<void>;

  // Events //
  /** Emits when the measure type is changed */
  abstract measureTypeChanged$: Observable<{ measureType: ItemMeasureType }>;

  /** Emits when the quantity (count or length) is cleared */
  abstract takeoffQuantityCleared$: Observable<void>;

  /** Emits when a takeoff has been started (creating or editing) */
  abstract takeoffStarted$: Observable<ActiveTakeoff>;

  /**
   * Emits when a takeoff has finished (created, edited or cancelled).
   * Does not emit on error.
   */
  abstract takeoffFinished$: Observable<void>;

  /** Emits when a takeoff is successfully created */
  abstract takeoffCreated$: Observable<void>;

  /** Emits when there is an error during takeoff creation or edits */
  abstract takeoffError$: Observable<void>;

  /** Emits when a takeoff is successfully created or edited */
  abstract takeoffSaved$: Observable<void>;

  abstract cancelTakeoff(): void;
  abstract commitTakeoff(): void;
  abstract updateTakeoffCount(quantity: number): void;
  abstract updateTakeoffLength(quantity: number): void;
  abstract descriptionUpdated(description: string): void;
  abstract catalogNumberUpdated(catalogNumber: string): void;
  abstract itemTypeUpdated(itemType: string): void;
  abstract manufacturerUpdated(manufacturer: string): void;
  abstract measureTypeChanged(measureType: ItemMeasureType, isLengthAndCount?: boolean): void;
  abstract generateNewItemId(): void;
}
