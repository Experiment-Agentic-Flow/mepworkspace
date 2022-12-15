import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Catalog, DiscriminatorIndustry, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { ItemQuantityComponent, PriceLaborQuantity, sizeValidator } from '@hcworkspace/hcui/shared/ui';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';

@Component({
  selector: 'mep-takeoff-create-custom-item',
  templateUrl: './takeoff-create-custom-item.component.html',
  styleUrls: ['./takeoff-create-custom-item.component.scss'],
})
export class TakeoffCreateCustomItemComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('itemDetails') itemDetails;
  itemQuantity: ItemQuantityComponent;
  @ViewChildren(ItemQuantityComponent) itemQuantityComponents: QueryList<ItemQuantityComponent>;

  @Output() componentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() quantityCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();
  @Output() descriptionChanged = new EventEmitter();
  @Output() measureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() takeoffCommitSuccess = new EventEmitter<TakeoffCommittedEventArgs>();
  @Output() takeoffCancelled = new EventEmitter();

  @Input() alwaysShowClearButtonOnQuantity = false;
  @Input() annotationGroupId: string;
  @Input() isOpen: boolean;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = false;
  @Input() showAutomaticFittings = false;
  @Input() isQuantityReadOnly: boolean;

  public get quantityControl() {
    return this.itemQuantity?.quantityForm?.get('quantity') || undefined;
  }

  public get isSubmitDisabled() {
    return Boolean(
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
  isFeatureServerSideCalculations$: Observable<boolean>;
  isSubmitted = false;
  isLineItemDescriptionUniqueError$: Observable<any>;
  isAutomaticFittingsEnabled$: Observable<boolean>;
  isAutoFittingsToggled$: Observable<boolean>;
  measureType: ItemMeasureType;
  measureTypeSubject = new BehaviorSubject<ItemMeasureType>(ItemMeasureType.Count);
  measureTypeValue$ = this.measureTypeSubject.asObservable();
  isAutoFittingsToggleVisible$: Observable<boolean>;
  isSplitPriceAndLaborUnitEnabled: boolean;
  generateAutomaticFittings = false;
  isDevAddTakeoffSagaEnabled: boolean;
  currentAnnotation: AnnotationGroup;
  userId: string;
  userName: string;
  shouldSaveAnnotation: boolean = false;

  //For graphical takeoff need to create id for annotation mapping
  private estimateLineItemId = Guid.create().toString();
  private unsubscribe = new Subject();

  constructor(
    private formBuilder: FormBuilder,
    private stateService: StateService,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private takeoffWbsService: TakeoffWbsBuilderService
  ) {}

  ngOnInit() {
    this.initPriceLaborQuantity();
    this.itemForm = this.createFormGroup();

    this.currencySymbol$ = this.stateService.currencySymbol$;
    this.estimateIndustry$ = this.stateService.estimateIndustry$;
    this.isEUContent$ = this.stateService.isEUContent$;
    this.isFeatureServerSideCalculations$ = this.stateService.featureServerSideCalculations$;
    this.isLineItemDescriptionUniqueError$ = this.estimateTakeoffFacade.isLineItemDescriptionUniqueError$;
    this.isSwissRegion$ = this.stateService.isSwissRegion$;
    this.stateService.splitPriceAndLaborUnitEnabled$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isSplitPriceAndLaborUnitEnabled) => {
        this.isSplitPriceAndLaborUnitEnabled = isSplitPriceAndLaborUnitEnabled;
      });

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.selectedDrawing$])
      .pipe(take(1))
      .subscribe(([estimateId, selectedDrawing]) => {
        this.activeDrawing = selectedDrawing;
        this.selectedEstimateId = estimateId;
      });

    this.itemForm.addControl('workBreakdowns', new FormGroup({}));

    this.componentReady.emit({
      estimateLineItem: <EstimateLineItem>{ id: this.estimateLineItemId, measureType: 'count' },
      api: {
        commit: this.onSubmit.bind(this),
        cancel: this.cancelTakeoff.bind(this),
        clearItemQuantity: this.clearItemQuantity.bind(this),
        setQuantity: this.setQuantity.bind(this),
        closeTakeoffPanel: this.onCancelButtonClicked.bind(this),
      },
    });

    this.isAutoFittingsToggled$ = this.estimateTakeoffFacade.isAutoFittingsToggled$;

    this.isAutoFittingsToggleVisible$ = combineLatest([
      this.stateService.isAutomaticFittingsEnabled$,
      this.measureTypeValue$,
    ]).pipe(
      map(
        ([isAutomaticFittingsEnabled, measureTypeValue]) =>
          this.showAutomaticFittings === true &&
          isAutomaticFittingsEnabled === true &&
          measureTypeValue &&
          measureTypeValue.toLowerCase() === ItemMeasureType.Length &&
          // No drawing selected
          this.activeDrawing.estimateId !== this.activeDrawing.id
      )
    );

    combineLatest([this.isAutoFittingsToggleVisible$, this.estimateTakeoffFacade.isAutoFittingsToggled$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([isAutoFittingsToggleVisible, isAutoFittingsToggled]) => {
        this.generateAutomaticFittings = isAutoFittingsToggleVisible === true && isAutoFittingsToggled === true;
      });

    this.stateService.isDevAddTakeoffSagaEnabled$.pipe(take(1)).subscribe((isDevAddTakeoffSaga) => {
      this.isDevAddTakeoffSagaEnabled = isDevAddTakeoffSaga;
    });

    this.stateService.currentAnnotation$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((currentAnnotation) => (this.currentAnnotation = currentAnnotation));

    this.stateService.userId$.pipe(take(1)).subscribe((result) => (this.userId = result));
    this.stateService.userName$.pipe(take(1)).subscribe((result) => (this.userName = result));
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
    this.measureType = measureType;
    this.itemForm.get('measureType').setValue(this.measureType);
    this.measureTypeChanged.emit({
      estimateLineItem: <EstimateLineItem>{ id: this.estimateLineItemId },
      measureType: this.measureType,
    });
    this.measureTypeSubject.next(this.measureType);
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
    this.measureType = this.itemForm.value.measureType;
    this.quantityCleared.emit({
      estimateLineItem: <EstimateLineItem>{ id: this.estimateLineItemId, measureType: this.measureType },
    });
  }

  onSliderCloseButtonClicked() {
    this.cancelTakeoff();
  }

  onSubmit() {
    this.isSubmitted = true;

    if (this.isSubmitDisabled || this.itemForm.invalid) return;

    this.showBusy = true;

    const customLineItem = this.generateLineItem();

    let wbsNodes: WbsNodeExtended[] = [];
    if (this.itemForm.value.workBreakdowns != null) {
      wbsNodes = Object.values(this.itemForm.value.workBreakdowns);
    }

    //set any wbs tags on estimate line item
    this.takeoffWbsService.setWbsPropertiesForLineItem(customLineItem, wbsNodes);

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
        this.estimateTakeoffFacade.generateAutoFittingsWithLineItems(customLineItem);
      } else {
        this.stateService.saveTakeoff([customLineItem], this.currentAnnotation);
      }
    } else {
      this.commitWithDistinctRequests(customLineItem);
    }

    this.startTakeoffCommitSuccessStream();
    this.startTakeoffCommitFailureStream();
  }

  commitWithDistinctRequests(customLineItem: EstimateLineItem) {
    if (this.generateAutomaticFittings && this.annotationGroupId != null) {
      this.estimateTakeoffFacade.generateAutoFittingsWithLineItems(customLineItem);
    } else {
      this.shouldSaveAnnotation = true;
      this.estimateTakeoffFacade.createLineItem(customLineItem);
    }
  }

  setAutoFittingsToggleValue(event: boolean) {
    this.estimateTakeoffFacade.setIsAutoFittingsToggled(event);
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
    this.measureType = ItemMeasureType.Count;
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
        measureType: this.measureType,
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
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
  }

  private generateLineItem(): EstimateLineItem {
    const { sizeOne, sizeTwo, sizeThree, catalogNumber, description, itemType, manufacturer, material, measureType } =
      this.itemForm.value;

    const sizesDisplayValue = this.formatSizes(sizeOne, sizeTwo, sizeThree);

    const {
      labor: { labor, totalLabor: laborTotal },
      price: { price, totalPrice: priceTotal },
      priceLaborUnit,
      priceUnit,
      laborUnit,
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
      priceLaborUnit: this.isSplitPriceAndLaborUnitEnabled ? 0 : priceLaborUnit,
      priceLaborUnitDisplayValue: priceLaborUnitDisplayValue,
      priceQuantity: this.isSplitPriceAndLaborUnitEnabled ? priceUnit : 0,
      laborQuantity: this.isSplitPriceAndLaborUnitEnabled ? laborUnit : 0,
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
        this.takeoffCommitSuccess.emit({ shouldSaveAnnotation: this.shouldSaveAnnotation });
        this.resetPanel();
        this.closePanel();
      });
  }

  private startTakeoffCommitFailureStream() {
    this.estimateTakeoffFacade.isLineItemError$
      .pipe(
        withLatestFrom(this.stateService.isDevAddTakeoffSagaEnabled$),
        filter(([error, _]) => this.isOpen && !!error),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.showBusy = false;
        this.isSubmitted = false;

        if (this.isDevAddTakeoffSagaEnabled) {
          //retry the current takeoff in case of an error
          this.estimateTakeoffFacade.retryStateForSagaTakeoff();
        }
      });
  }
}
