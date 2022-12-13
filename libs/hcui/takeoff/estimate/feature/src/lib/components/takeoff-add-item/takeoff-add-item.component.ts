import { Component, Input, Output, EventEmitter, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { AbstractControl, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { BehaviorSubject, combineLatest, merge, Observable, of, Subject } from 'rxjs';
import { ContentViewType, ItemQuantityComponent, PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { StateService } from '../../application-services/state.service';
import { filter, map, switchMap, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
} from './takeoff-add-item-event-args.model';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import cloneDeep from 'lodash/cloneDeep';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-item',
  templateUrl: './takeoff-add-item.component.html',
  styleUrls: ['./takeoff-add-item.component.scss'],
})
export class TakeoffAddItemComponent implements OnInit, OnDestroy {
  @ViewChild(ItemQuantityComponent) itemQuantity: ItemQuantityComponent;

  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() annotationGroupId: string;
  @Input() isQuantityReadOnly: boolean;
  @Input() isOpen: boolean;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = true;
  @Input() showAutomaticFittings = false;

  @Output() componentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() measureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() quantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() takeoffCommitted = new EventEmitter<TakeoffCommittedEventArgs>();
  @Output() takeoffCancelled = new EventEmitter();

  estimateLineItem: EstimateLineItem;
  viewType: ContentViewType;
  currencySymbol: string;
  userId: string = undefined;
  isServerSideCalculationsEnabled: boolean;
  sizes: string[] = [];
  isFormSubmitted = false;
  priceLaborQuantity: PriceLaborQuantity;
  addTakeoffForm: FormGroup;
  isFormInvalid$;
  private unsubscribe = new Subject();
  private formReady$ = new BehaviorSubject(false);
  isAutomaticFittingsEnabled$: Observable<boolean>;
  isAutoFittingsToggled$: Observable<boolean>;
  isAutoFittingsToggleVisible$: Observable<boolean>;
  isLengthMeasureType$: Observable<boolean>;
  isSplitPriceAndLaborUnitEnabled$: Observable<boolean>;
  generateAutomaticFittings = false;
  isDevAddTakeoffSagaEnabled: boolean;
  currentAnnotation: AnnotationGroup;
  userName: string;
  shouldSaveAnnotation: boolean = false;
  isCommitted = false;

  get quantityControl() {
    return this.itemQuantity?.quantityForm?.get('quantity');
  }

  get sizeString(): string {
    if (
      this.viewType === ContentViewType.Swiss ||
      !this.estimateLineItem?.sizeString?.trim() ||
      this.estimateLineItem.sizeString.trim().toLocaleLowerCase() === 'no size'
    ) {
      return '--';
    }

    return this.estimateLineItem.sizeString;
  }

  get catalogNumber(): string {
    if (!this.estimateLineItem?.catalogNumber?.trim()) {
      return '--';
    }

    return this.estimateLineItem.catalogNumber;
  }

  constructor(
    private formBuilder: FormBuilder,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private stateService: StateService,
    private takeoffWbsService: TakeoffWbsBuilderService
  ) {}

  ngOnInit() {
    this.initializeLaborAndPriceModel();

    this.addTakeoffForm = this.formBuilder.group({
      selectedSizeFormControl: new FormControl(null, [this.sizeRequiredValidator.bind(this)]),
    });

    combineLatest([
      this.stateService.featureServerSideCalculations$,
      this.stateService.contentViewType$,
      this.stateService.currencySymbol$,
      this.stateService.userId$,
    ])
      .pipe(take(1))
      .subscribe(([serverCalcsEnabled, viewType, currencySymbol, userId]) => {
        this.isServerSideCalculationsEnabled = serverCalcsEnabled;
        this.viewType = viewType;
        this.currencySymbol = currencySymbol;
        this.userId = userId;
      });

    this.estimateTakeoffFacade.availableLineItemSizes$.subscribe((sizes) => {
      this.sizes = sizes;
    });

    this.estimateTakeoffFacade.isLineItemError$
      .pipe(
        withLatestFrom(this.stateService.isDevAddTakeoffSagaEnabled$),
        filter(([error, isDevAddTakeoffSagaEnabled]) => isDevAddTakeoffSagaEnabled && this.isOpen && !!error),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        //retry the current takeoff in case of an error
        this.showBusy = false;
        this.isCommitted = false;
        this.estimateTakeoffFacade.retryStateForSagaTakeoff();
      });

    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((selectedItem) => this.isOpen && this.estimateLineItem && !selectedItem),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.resetForm();
        this.isOpen = false;
        this.isOpenChange.emit(this.isOpen);
      });

    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((item) => !!item),
        takeUntil(this.unsubscribe)
      )
      .subscribe((lineItem) => {
        //busy spinner should not be stopped when a commit is in progress, so it is set based on the isCommitted variable
        this.showBusy = this.isCommitted;
        this.estimateLineItem = cloneDeep(lineItem);
        this.updateLaborAndPriceModel();
      });

    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((item) => !!item?.id),
        take(1)
      )
      .subscribe((lineItem) => {
        this.componentReady.emit({
          estimateLineItem: lineItem,
          api: {
            commit: this.onCommit.bind(this),
            cancel: this.onCancelButtonClicked.bind(this),
            clearItemQuantity: this.clearItemQuantity.bind(this),
            closeTakeoffPanel: this.cancelForm.bind(this),
          },
        });
      });

    // Listening for changes across multiple forms due to current implementation of the item quantity component
    // The refactor of that component (HON-10950) will allow for this to be removed / simplified.
    this.isFormInvalid$ = this.formReady$.asObservable().pipe(
      switchMap(() => {
        const quantityStatusChanges$ = this.quantityControl?.statusChanges ?? of(undefined);
        return merge(this.addTakeoffForm.statusChanges, quantityStatusChanges$).pipe(
          map(() => {
            return (
              this.addTakeoffForm.invalid ||
              !this.quantityControl ||
              this.quantityControl.invalid ||
              this.quantityControl.value === undefined ||
              this.quantityControl.value === null
            );
          })
        );
      })
    );

    this.addTakeoffForm.addControl('workBreakdowns', new FormGroup({}));

    this.isAutoFittingsToggled$ = this.estimateTakeoffFacade.isAutoFittingsToggled$;
    this.isLengthMeasureType$ = this.estimateTakeoffFacade.selectedLineItem$.pipe(
      filter((lineItem) => lineItem != null),
      map((lineItem) => {
        if (lineItem.measureType != null && lineItem.measureType.toLowerCase() === ItemMeasureType.Length) {
          return true;
        }
        return false;
      })
    );

    const isNoDrawingSelected$ = this.estimateTakeoffFacade.selectedLineItem$.pipe(
      filter((lineItem) => lineItem != null),
      map((lineItem) => {
        return lineItem.drawingId === lineItem.estimateId;
      })
    );

    this.isAutoFittingsToggleVisible$ = combineLatest([
      this.stateService.isAutomaticFittingsEnabled$,
      this.isLengthMeasureType$,
      isNoDrawingSelected$,
    ]).pipe(
      map(
        ([isAutomaticFittingsEnabled, isLengthMeasureType, isNoDrawingSelected]) =>
          this.showAutomaticFittings === true &&
          isAutomaticFittingsEnabled === true &&
          isLengthMeasureType === true &&
          isNoDrawingSelected === false
      )
    );

    combineLatest([this.isAutoFittingsToggleVisible$, this.estimateTakeoffFacade.isAutoFittingsToggled$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([isAutoFittingsToggleVisible, isAutoFittingsToggled]) => {
        this.generateAutomaticFittings = isAutoFittingsToggleVisible === true && isAutoFittingsToggled === true;
      });

    this.isSplitPriceAndLaborUnitEnabled$ = this.stateService.splitPriceAndLaborUnitEnabled$;
    this.stateService.isDevAddTakeoffSagaEnabled$.pipe(take(1)).subscribe((isDevAddTakeoffSaga) => {
      this.isDevAddTakeoffSagaEnabled = isDevAddTakeoffSaga;
    });

    this.stateService.currentAnnotation$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((currentAnnotation) => (this.currentAnnotation = cloneDeep(currentAnnotation)));

    this.stateService.userName$.pipe(take(1)).subscribe((result) => (this.userName = result));
  }

  ngAfterViewInit() {
    this.formReady$.next(true);
    this.itemQuantity.setFocus();
  }

  ngOnDestroy() {
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.unsubscribe.next();
  }

  onCommit() {
    this.isFormSubmitted = true;

    if (this.addTakeoffForm?.invalid || !this.itemQuantity.quantityForm.valid) {
      return;
    }

    //isCommitted variable controls the busy spinner when a commit is in progress
    this.isCommitted = true;
    this.showBusy = true;
    this.estimateLineItem.annotationGroupId = this.annotationGroupId;
    this.estimateLineItem.origin = Origin.Manual;

    let wbsNodes: WbsNodeExtended[] = [];
    if (this.addTakeoffForm.value.workBreakdowns != null) {
      wbsNodes = Object.values(this.addTakeoffForm.value.workBreakdowns);
    }

    //set any wbs tags on estimate line item
    this.takeoffWbsService.setWbsPropertiesForLineItem(this.estimateLineItem, wbsNodes);

    if (this.isDevAddTakeoffSagaEnabled && this.annotationGroupId != null) {
      if (!this.currentAnnotation.user) {
        this.currentAnnotation.user = {
          id: this.userId,
          name: this.userName,
        };
      }
      //when the takeoff by SAGA is started, state properties should be re-initialized
      //the properties set by these actions are used for showing/hiding the slider and the grid during takeoff
      this.estimateTakeoffFacade.initializeStateForSagaTakeoff();
      this.stateService.initializeGraphicalTakeoffStateForSaga();

      if (this.generateAutomaticFittings) {
        this.estimateTakeoffFacade.generateAutoFittingsWithLineItems(this.estimateLineItem);
      } else {
        this.stateService.saveTakeoff([this.estimateLineItem], this.currentAnnotation);
      }
    } else {
      this.commitWithDistinctRequests();
    }

    this.takeoffCommitted.emit({ shouldSaveAnnotation: this.shouldSaveAnnotation });
    this.isFormSubmitted = false;
  }

  commitWithDistinctRequests() {
    if (this.generateAutomaticFittings && this.annotationGroupId != null) {
      this.estimateTakeoffFacade.generateAutoFittingsWithLineItems(this.estimateLineItem);
    } else {
      this.shouldSaveAnnotation = true;
      this.estimateTakeoffFacade.createLineItem(this.estimateLineItem);
    }
  }

  onCancelButtonClicked() {
    this.cancelForm();
  }

  onMeasureTypeChanged(measureType) {
    this.estimateTakeoffFacade.setSelectedLineItemMeasureType(measureType);
    this.measureTypeChanged.emit({ measureType, estimateLineItem: this.estimateLineItem });
  }

  onPanelClosed() {
    this.cancelForm();
  }

  onQuantityCleared() {
    this.quantityCleared.emit({ estimateLineItem: this.estimateLineItem });
  }

  onQuantityEdited(quantity: number) {
    this.estimateTakeoffFacade.updateSelectedLineItemQuantity(quantity);
  }

  onSizeChanged(size: string) {
    this.estimateTakeoffFacade.setSelectedLineItemSize(size);
  }

  cancelForm() {
    this.resetForm();
    this.isOpen = false;
    this.isOpenChange.emit(false);
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.takeoffCancelled.emit();
  }

  sizeRequiredValidator(control: AbstractControl) {
    if (this.sizes?.length > 1 && !control.value) {
      return { required: true };
    }
    return null;
  }

  setIsAutoFittingsToggled(event: boolean) {
    this.estimateTakeoffFacade.setIsAutoFittingsToggled(event);
  }

  private resetForm() {
    this.addTakeoffForm.reset();
    this.clearItemQuantity();
    this.isFormSubmitted = false;
  }

  private clearItemQuantity() {
    this.itemQuantity?.resetForm();
  }

  private updateLaborAndPriceModel() {
    this.priceLaborQuantity = {
      price: {
        price: this.estimateLineItem.unitPrice,
        totalPrice: this.estimateLineItem.priceTotal,
      },
      labor: {
        labor: this.estimateLineItem.labor,
        totalLabor: this.estimateLineItem.laborTotal,
      },
      quantity: this.estimateLineItem.quantity,
      priceUnit: this.estimateLineItem.priceQuantity,
      laborUnit: this.estimateLineItem.laborQuantity,
      priceLaborUnit: this.estimateLineItem.priceLaborUnit,
      priceLaborUnitDisplayValue: this.estimateLineItem.priceLaborUnitDisplayValue,
    };
  }

  // The responsibility for having a default model should reside with with priceLabor component not the consumer.
  // This should be removed once HON-10950 is completed.
  private initializeLaborAndPriceModel() {
    this.priceLaborQuantity = {
      price: { price: 0, totalPrice: 0 },
      labor: { labor: 0, totalLabor: 0 },
      quantity: undefined,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
  }
}
