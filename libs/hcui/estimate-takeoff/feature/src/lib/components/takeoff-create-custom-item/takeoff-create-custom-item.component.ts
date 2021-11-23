import { Component, EventEmitter, Input, OnInit, Output, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import {
  Catalog,
  DiscriminatorIndustry,
  EstimateLineItem,
  Origin,
  WbsNode,
  WbsNodeExtended,
} from '@hcworkspace/data-models/estimate-models';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { ItemQuantityComponent, PriceLaborQuantity, sizeValidator } from '@hcworkspace/hcui/shared/ui';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { Guid } from 'guid-typescript';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';

@Component({
  selector: 'mep-takeoff-create-custom-item',
  templateUrl: './takeoff-create-custom-item.component.html',
  styleUrls: ['./takeoff-create-custom-item.component.scss'],
})
export class TakeoffCreateCustomItemComponent implements OnInit {
  @ViewChild('itemDetails') itemDetails;
  itemQuantity: ItemQuantityComponent;
  @ViewChildren(ItemQuantityComponent) itemQuantityComponents: QueryList<ItemQuantityComponent>;

  @Output() componentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() quantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() descriptionChanged = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() takeoffCommitSuccess = new EventEmitter();
  @Output() takeoffCancelled = new EventEmitter();

  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() annotationGroupId: string;
  @Input() isOpen: boolean;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;

  public get quantityControl() {
    return this.itemQuantity?.quantityForm?.get('quantity') || undefined;
  }

  public get isSubmitDisabled() {
    return (
      !this.quantityControl ||
      (!this.quantityControl.value && this.quantityControl.value !== 0) ||
      this.quantityControl.invalid ||
      this.quantityControl.errors
    );
  }

  activeDrawing: Drawing = null;
  currencySymbol$: Observable<string>;
  estimateIndustry$: Observable<DiscriminatorIndustry>;
  isEUContent$: Observable<boolean>;
  isSwissRegion$: Observable<boolean>;
  forceQuantityReadonly = false;
  selectedEstimateId: string;
  itemForm: FormGroup;
  priceLaborQuantity: PriceLaborQuantity;
  isManageWbsVisible = false;
  selectedWbsNode$: Observable<any>;
  wbsNodes$: Observable<WbsNode[]>;
  isFeatureServerSideCalculations$: Observable<boolean>;
  isSubmitted = false;
  isLineItemDescriptionUniqueError$: Observable<any>;
  isFeatureProWbsEnabled$: Observable<boolean>;
  isFeatureProWbsEnabled: boolean;

  //For graphical takeoff need to create id for annotation mapping
  private estimateLineItemId = Guid.create().toString();
  private unsubscribe = new Subject();

  constructor(
    private formBuilder: FormBuilder,
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade
  ) {}

  ngOnInit() {
    this.initPriceLaborQuantity();
    this.itemForm = this.createFormGroup();

    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.estimateIndustry$ = this.stateService.estimateIndustry$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.isFeatureProWbsEnabled$ = this.stateService.isFeatureProWbsEnabled$;
    this.isFeatureServerSideCalculations$ = this.stateService.featureServerSideCalculations$;
    this.isLineItemDescriptionUniqueError$ = this.estimateTakeoffFacade.isLineItemDescriptionUniqueError$;
    this.isSwissRegion$ = this.stateService.isSwissRegion$;

    // Remove below wbs specific state as part of https://jira.trimble.tools/browse/HON-10808
    this.stateService.isManageWbsSliderOpened$.pipe(takeUntil(this.unsubscribe)).subscribe((isManageWbsSliderOpen) => {
      this.isManageWbsVisible = isManageWbsSliderOpen;
      this.wbsNodes$ = this.stateService.customerWbsNodes$;
      this.selectedWbsNode$ = this.stateService.lastUsedNode$;
    });

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.selectedDrawing$])
      .pipe(take(1))
      .subscribe(([estimateId, selectedDrawing]) => {
        this.activeDrawing = selectedDrawing;
        this.selectedEstimateId = estimateId;
      });

    this.stateService.isFeatureProWbsEnabled$.pipe(takeUntil(this.unsubscribe)).subscribe((isFeatureProWbsEnabled) => {
      this.isFeatureProWbsEnabled = isFeatureProWbsEnabled;
      if (isFeatureProWbsEnabled) {
        this.itemForm.addControl('workBreakdowns', new FormGroup({}));
      } else {
        this.itemForm.addControl('workBreakdown', new FormControl(null));
      }
    });

    this.componentReady.emit({
      estimateLineItem: <EstimateLineItem>{ id: this.estimateLineItemId, measureType: 'count' },
      api: {
        commit: this.onSubmit.bind(this),
        cancel: this.cancelTakeoff.bind(this),
        clearItemQuantity: this.clearItemQuantity.bind(this),
        setQuantity: this.setQuantity.bind(this),
      },
    });
  }

  ngAfterViewInit() {
    this.itemQuantity = this.itemQuantityComponents.first;
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  onDescriptionChanged($event) {
    this.descriptionChanged.emit($event);
  }

  onMeasureTypeChanged(measureType) {
    this.itemForm.get('measureType').setValue(measureType);
    this.measureTypeChanged.emit({ estimateLineItem: <EstimateLineItem>{ id: this.estimateLineItemId }, measureType });
  }

  onCancelButtonClicked() {
    this.cancelTakeoff();
  }

  private setQuantity(quantity: number) {
    this.priceLaborQuantity = { ...this.priceLaborQuantity, quantity };
  }

  onQuantityEdited(quantity: number) {
    this.setQuantity(quantity);
  }

  onQuantityCleared() {
    this.quantityCleared.emit({
      estimateLineItem: <EstimateLineItem>{ id: this.estimateLineItemId, measureType: this.itemForm.value.measureType },
    });
  }

  onSliderCloseButtonClicked() {
    this.cancelTakeoff();
  }

  onManageWbsClicked() {
    // Remove wbs specific state change as part of https://jira.trimble.tools/browse/HON-10808
    this.stateService.toggleManageWbsSlider(true);
  }

  onSubmit() {
    this.isSubmitted = true;

    if (this.isSubmitDisabled || this.itemForm.invalid) return;

    this.showBusy = true;

    const customLineItem = this.generateLineItem();

    if (this.isFeatureProWbsEnabled) {
      let wbsNodes: WbsNodeExtended[] = [];
      if (this.itemForm.value.workBreakdowns != null) {
        wbsNodes = Object.values(this.itemForm.value.workBreakdowns);
      }

      this.estimateTakeoffFacade.buildLineItem(customLineItem, wbsNodes);
    } else {
      const selectedNode = this.itemForm.value?.workBreakdown ?? {
        id: null,
        treeId: null,
        nodeName: null,
        forestId: null,
      };
      this.estimateTakeoffFacade.saveLineItem(customLineItem, selectedNode);
    }

    this.startTakeoffCommitSuccessStream();
    this.startTakeoffCommitFailureStream();
  }

  private cancelTakeoff() {
    this.takeoffCancelled.emit();
    this.resetPanel();
    this.closePanel();
  }

  private clearItemQuantity() {
    this.itemQuantity?.resetForm();
  }

  private closePanel() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
  }

  private createFormGroup(): FormGroup {
    return this.formBuilder.group(
      {
        description: ['', [Validators.required, Validators.maxLength(100)]],
        catalogNumber: '',
        sizeOne: '',
        sizeTwo: { value: '', disabled: true },
        sizeThree: { value: '', disabled: true },
        itemType: '',
        manufacturer: '',
        material: '',
        measureType: 'count',
      },
      { validators: sizeValidator }
    );
  }

  private formatSizes(sizeOne, sizeTwo, sizeThree) {
    let sizesFormat = null;
    if (sizeOne) {
      sizesFormat = sizeOne;
    }
    if (sizeTwo) {
      sizesFormat = sizesFormat + 'x' + sizeTwo;
    }
    if (sizeThree) {
      sizesFormat = sizesFormat + 'x' + sizeThree;
    }
    return sizesFormat;
  }

  private initPriceLaborQuantity() {
    this.priceLaborQuantity = {
      price: {
        price: 0,
      },
      labor: {
        labor: 0,
      },
      quantity: undefined,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
  }

  private generateLineItem(): EstimateLineItem {
    const {
      sizeOne,
      sizeTwo,
      sizeThree,
      catalogNumber,
      description,
      itemType,
      manufacturer,
      material,
      measureType,
    } = this.itemForm.value;

    const sizesDisplayValue = this.formatSizes(sizeOne, sizeTwo, sizeThree);

    const {
      labor: { labor, totalLabor: laborTotal },
      price: { price, totalPrice: priceTotal },
      priceLaborUnit,
      quantity,
      priceLaborUnitDisplayValue,
    } = this.priceLaborQuantity;

    const discountMultiplier = 1.0;

    return {
      annotationGroupId: this.annotationGroupId,
      catalog: Catalog.Custom,
      catalogNumber,
      itemDescription: description,
      discountMultiplier: discountMultiplier,
      drawingId: this.activeDrawing?.id ?? this.selectedEstimateId,
      drawingName: this.activeDrawing?.name,
      estimateId: this.selectedEstimateId,
      id: this.estimateLineItemId,
      itemId: null,
      itemType,
      labor,
      laborTotal,
      manufacturer,
      material,
      measureType,
      netPrice: price * discountMultiplier,
      origin: Origin.Manual,
      priceLaborUnit: priceLaborUnit,
      priceLaborUnitDisplayValue: priceLaborUnitDisplayValue,
      priceTotal,
      sizeString: sizesDisplayValue,
      sizes: [sizeOne, sizeTwo, sizeThree],
      unitPrice: price,
      quantity: quantity,
      wbsMetadata: {},
      isAssembly: false,
    };
  }

  private resetPanel() {
    this.isSubmitted = false;
    this.showBusy = false;
    this.itemForm.reset();
    this.clearItemQuantity();
  }

  private startTakeoffCommitSuccessStream() {
    this.estimateTakeoffFacade.isLineItemCreated$
      .pipe(
        filter((success) => success),
        take(1),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.takeoffCommitSuccess.emit();
        this.resetPanel();
        this.closePanel();
      });
  }

  private startTakeoffCommitFailureStream() {
    this.estimateTakeoffFacade.isLineItemError$
      .pipe(
        filter((failed) => failed),
        take(1),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.showBusy = false;
        this.isSubmitted = false;
      });
  }
}
