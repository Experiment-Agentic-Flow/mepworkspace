import { Component, Input, Output, EventEmitter, OnInit, ViewChild, OnDestroy } from '@angular/core';
import {
  Catalog,
  EstimateLineItem,
  ItemMeasureType,
  Origin,
  WbsNode,
  WbsNodeExtended,
} from '@hcworkspace/data-models/estimate-models';
import { AbstractControl, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { BehaviorSubject, combineLatest, merge, Observable, of, Subject } from 'rxjs';
import { ContentViewType, ItemQuantityComponent, PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { StateService } from '../../application-services/state.service';
import { catchError, filter, map, switchMap, take, takeUntil } from 'rxjs/operators';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
} from './takeoff-add-item-event-args.model';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';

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
  @Output() takeoffCommitted = new EventEmitter();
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
  isAssemblyItemSearchVisible = false;
  isFormInvalid$;
  private unsubscribe = new Subject();
  private formReady$ = new BehaviorSubject(false);
  isAutomaticFittingsEnabled$: Observable<boolean>;
  isAutoFittingsToggled$: Observable<boolean>;
  isAutoFittingsToggleVisible$: Observable<boolean>;
  isLengthMeasureType$: Observable<boolean>;
  isSplitPriceAndLaborUnitEnabled: boolean;
  generateAutomaticFittings = false;

  get assemblyDescriptionControl() {
    return this.addTakeoffForm?.get('assemblyDescriptionFormControl');
  }

  get quantityControl() {
    return this.itemQuantity?.quantityForm?.get('quantity');
  }

  get sizeString(): string {
    if (
      this.viewType === ContentViewType.Swiss ||
      this.estimateLineItem?.isAssembly ||
      !this.estimateLineItem?.sizeString?.trim() ||
      this.estimateLineItem.sizeString.trim().toLocaleLowerCase() === 'no size'
    ) {
      return '--';
    }

    return this.estimateLineItem.sizeString;
  }

  get catalogNumber(): string {
    if (this.estimateLineItem?.isAssembly || !this.estimateLineItem?.catalogNumber?.trim()) {
      return '--';
    }

    return this.estimateLineItem.catalogNumber;
  }

  constructor(
    private formBuilder: FormBuilder,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private stateService: StateService,
    private estimateLineItemService: EstimateLineItemService,
    private takeoffWbsService: TakeoffWbsBuilderService
  ) {}

  ngOnInit() {
    this.initalizeLaborAndPriceModel();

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

    this.addTakeoffForm.addControl(
      'assemblyDescriptionFormControl',
      new FormControl(
        { value: undefined, disabled: true },
        [Validators.required, Validators.maxLength(100)],
        this.uniqueAssemblyDescriptionValidatorFn.bind(this)
      )
    );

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
        this.showBusy = false;
        this.estimateLineItem = lineItem;
        if (lineItem.isAssembly) {
          this.assemblyDescriptionControl.enable();
          this.assemblyDescriptionControl.setValue(lineItem.itemDescription);
          this.showAutomaticFittings = false;
        }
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
            commit: this.onCommitButtonClicked.bind(this),
            cancel: this.onCancelButtonClicked.bind(this),
            clearItemQuantity: this.clearItemQuantity.bind(this),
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
    )

    this.isAutoFittingsToggleVisible$ = combineLatest([
      this.stateService.isAutomaticFittingsEnabled$,
      this.isLengthMeasureType$,
      isNoDrawingSelected$
    ]).pipe(
      map(
        ([isAutomaticFittingsEnabled, isLengthMeasureType, isNoDrawingSelected]) =>
          this.showAutomaticFittings === true && isAutomaticFittingsEnabled === true && isLengthMeasureType === true && isNoDrawingSelected === false
      )
    );

    combineLatest([this.isAutoFittingsToggleVisible$, this.estimateTakeoffFacade.isAutoFittingsToggled$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([isAutoFittingsToggleVisible, isAutoFittingsToggled]) => {
        this.generateAutomaticFittings = isAutoFittingsToggleVisible === true && isAutoFittingsToggled === true;
      });

      this.stateService.splitPriceAndLaborUnitEnabled$.pipe(
        takeUntil(this.unsubscribe)
      ).subscribe(isSplitPriceAndLaborUnitEnabled => { this.isSplitPriceAndLaborUnitEnabled = isSplitPriceAndLaborUnitEnabled });
  }

  uniqueAssemblyDescriptionValidatorFn(control: AbstractControl) {
    if (
      !control.value ||
      !this.estimateLineItem.estimateId ||
      !(this.estimateLineItem.isAssembly && this.estimateLineItem.catalog === Catalog.Custom)
    ) {
      return of(null);
    }

    return this.estimateLineItemService.assemblyItemExists(this.estimateLineItem.estimateId, control.value).pipe(
      map((doesExist: boolean) => {
        return doesExist ? { duplicatedDescription: true } : null;
      }),
      catchError(() => of(null))
    );
  }

  ngAfterViewInit() {
    this.formReady$.next(true);
    this.itemQuantity.setFocus();
  }

  ngOnDestroy() {
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.unsubscribe.next();
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyDescriptionEndEdit() {
    const trimmedDescription = this.assemblyDescriptionControl.value.trim();
    this.assemblyDescriptionControl.setValue(trimmedDescription);
    this.estimateTakeoffFacade.updateSelectedLineItemDescription(trimmedDescription);
  }

  onAssemblyItemChanged(assemblyItem: EstimateLineItem) {
    this.estimateTakeoffFacade.updateAssemblyItem(assemblyItem);
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  onCommitButtonClicked() {
    this.isFormSubmitted = true;

    if (this.addTakeoffForm?.invalid || !this.itemQuantity.quantityForm.valid) {
      return;
    }

    this.showBusy = true;
    this.estimateLineItem.annotationGroupId = this.annotationGroupId;
    this.estimateLineItem.origin = Origin.Manual;

    let wbsNodes: WbsNodeExtended[] = [];
    if (this.addTakeoffForm.value.workBreakdowns != null) {
      wbsNodes = Object.values(this.addTakeoffForm.value.workBreakdowns);
    }

    //set any wbs tags on estimate line item
    this.takeoffWbsService.setWbsPropertiesForLineItem(this.estimateLineItem, wbsNodes);

    if (this.generateAutomaticFittings) {
      this.estimateTakeoffFacade.generateAutoFittingsWithLineItems(this.estimateLineItem);
    } else {
      this.estimateTakeoffFacade.createLineItem(this.estimateLineItem);
    }

    this.takeoffCommitted.emit();
    this.isFormSubmitted = false;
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

  onDeleteAssemblyItemClicked(assemblyItem: EstimateLineItem) {
    this.estimateTakeoffFacade.deleteAssemblyItem(assemblyItem);
  }

  cancelForm() {
    this.resetForm();
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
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
  private initalizeLaborAndPriceModel() {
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
