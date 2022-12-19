import { Component, Input, Output, EventEmitter, OnDestroy, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyCalculationService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { BehaviorSubject, combineLatest, merge, of, Subject, Observable } from 'rxjs';
import { filter, map, switchMap, take, takeUntil } from 'rxjs/operators';
import { FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { LengthCountAssemblyComponent, PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import {
  TakeoffAddItemComponentReadyEventArgs,
  TakeoffAddItemMeasureTypeEventArgs,
  TakeoffAddItemQuantityClearedEventArgs,
  TakeoffCommittedEventArgs,
} from '../takeoff-add-item/takeoff-add-item-event-args.model';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import cloneDeep from 'lodash/cloneDeep';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-takeoff-add-assembly',
  templateUrl: './takeoff-add-assembly.component.html',
  styleUrls: ['./takeoff-add-assembly.component.scss'],
})
export class TakeoffAddAssemblyComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(LengthCountAssemblyComponent) lengthCountComponent: LengthCountAssemblyComponent;

  @Input() annotationGroupId: string;
  @Input() isOpen: boolean;
  @Input() alwaysShowClearButton = false;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = true;
  @Input() isQuantityReadOnly: boolean;
  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() measureTypeChanged = new EventEmitter<TakeoffAddItemMeasureTypeEventArgs>();
  @Output() takeoffCancelled = new EventEmitter();
  @Output() takeoffCommitted = new EventEmitter<TakeoffCommittedEventArgs>();
  @Output() componentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  @Output() takeoffQuantitiesCleared = new EventEmitter<TakeoffAddItemQuantityClearedEventArgs>();

  addAssemblyForm: FormGroup;
  countQuantity = 0;
  currencySymbol: string;
  estimateLineItem: EstimateLineItem;
  isAssemblyItemSearchVisible = false;
  isFormInvalid$: Observable<boolean>;
  isFormSubmitted = false;
  isImperialMeasurement: boolean;
  isDrawingItems: boolean;
  isSplitPriceAndLaborUnitEnabled$: Observable<boolean>;
  isServerSideCalculationsEnabled: boolean;
  lengthQuantity = 0;
  newAssemblyItem: EstimateLineItem;
  priceLaborQuantity: PriceLaborQuantity;
  userId: string = undefined;
  isLineItemDescriptionUniqueError$: Observable<any>;
  private unsubscribe = new Subject();
  private formReady$ = new BehaviorSubject(false);
  assemblyTypeChanges = new BehaviorSubject<AssemblyType>(AssemblyType.Count);
  assemblyType$ = this.assemblyTypeChanges.asObservable();
  isDevAddTakeoffSagaEnabled: boolean;
  currentAnnotation: AnnotationGroup;
  userName: string;
  shouldSaveAnnotation: boolean = false;
  isPriceLaborSplitEnabled: boolean;

  get assemblyDescriptionControl() {
    return this.addAssemblyForm?.get('assemblyDescriptionFormControl');
  }

  get countControl() {
    return this.lengthCountComponent?.lengthCountForm?.get('count');
  }

  get lengthControl() {
    return this.lengthCountComponent?.lengthCountForm?.get('length');
  }

  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private takeoffWbsService: TakeoffWbsBuilderService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private formBuilder: FormBuilder,
    private stateService: StateService,
    private assemblyCalculationService: AssemblyCalculationService
  ) {}

  ngOnInit() {
    this.estimateTakeoffFacade.setIsLineItemDescriptionUniqueError(false);
    this.initalizeLaborAndPriceModel();
    this.addAssemblyForm = this.formBuilder.group({});
    this.addAssemblyForm.addControl(
      'assemblyDescriptionFormControl',
      new FormControl({ value: undefined, disabled: true }, [Validators.required, Validators.maxLength(100)])
    );
    this.addAssemblyForm.addControl('workBreakdowns', new FormGroup({}));

    combineLatest([
      this.stateService.featureServerSideCalculations$,
      this.stateService.currencySymbol$,
      this.stateService.userId$,
    ])
      .pipe(take(1))
      .subscribe(([serverCalcsEnabled, currencySymbol, userId]) => {
        this.isServerSideCalculationsEnabled = serverCalcsEnabled;
        this.currencySymbol = currencySymbol;
        this.userId = userId;
      });

    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((selectedItem) => this.isOpen && this.estimateLineItem && selectedItem == null),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.togglePanel(false);
      });

    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((item) => item != null),
        takeUntil(this.unsubscribe)
      )
      .subscribe((lineItem) => {
        this.showBusy = false;
        this.estimateLineItem = cloneDeep(lineItem);

        this.assemblyDescriptionControl.enable();
        this.assemblyDescriptionControl.setValue(lineItem.itemDescription);
        this.updateLaborAndPriceModel();
      });

    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((item) => !!item),
        take(1)
      )
      .subscribe((lineItem) => {
        this.componentReady.emit({
          estimateLineItem: lineItem,
          api: {
            commit: this.onCommitButtonClicked.bind(this),
            cancel: this.clearAssemblyQuantities.bind(this),
            clearItemQuantity: this.clearAssemblyQuantities.bind(this),
            closeTakeoffPanel: this.onCancelButtonClicked.bind(this),
          },
        });
      });

    this.stateService.selectedEstimateMeasurementSystem$.pipe(take(1)).subscribe((measurementSystem) => {
      this.isImperialMeasurement = measurementSystem === MeasurementSystem.UsScale ? true : false;
    });

    this.isFormInvalid$ = this.formReady$.asObservable().pipe(
      switchMap(() => {
        const countStatusChanges$ = this.countControl?.statusChanges ?? of(undefined);
        const lengthStatusChanges$ = this.lengthControl?.statusChanges ?? of(undefined);
        return merge(this.addAssemblyForm.statusChanges, countStatusChanges$, lengthStatusChanges$).pipe(
          map(() => {
            return this.addAssemblyForm.invalid || this.isCountControlInvalid() || this.isLengthControlInvalid();
          })
        );
      })
    );

    //set the assembly type initially when the slider is opened
    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((item) => item != null),
        take(1)
      )
      .subscribe((item) => {
        this.assemblyTypeChanges.next(item.assemblyType);
      });

    this.isSplitPriceAndLaborUnitEnabled$ = this.stateService.splitPriceAndLaborUnitEnabled$;
    this.isLineItemDescriptionUniqueError$ = this.estimateTakeoffFacade.isLineItemDescriptionUniqueError$;
    this.stateService.isDevAddTakeoffSagaEnabled$.pipe(take(1)).subscribe((isDevAddTakeoffSaga) => {
      this.isDevAddTakeoffSagaEnabled = isDevAddTakeoffSaga;
    });
    this.stateService.currentAnnotation$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((currentAnnotation) => (this.currentAnnotation = cloneDeep(currentAnnotation)));

    this.stateService.userName$.pipe(take(1)).subscribe((result) => (this.userName = result));
    this.stateService.splitPriceAndLaborUnitEnabled$
      .pipe(take(1))
      .subscribe((result) => (this.isPriceLaborSplitEnabled = result));
  }

  ngAfterViewInit() {
    this.formReady$.next(true);
  }

  ngOnDestroy() {
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.unsubscribe.next();
  }

  onAssemblyDescriptionEndEdit() {
    const trimmedDescription = this.assemblyDescriptionControl.value.trim();
    this.assemblyDescriptionControl.setValue(trimmedDescription);
    this.estimateTakeoffFacade.updateSelectedLineItemDescription(trimmedDescription);
  }

  onAssemblyItemAdded(assemblyItem: EstimateLineItem) {
    //set input property for assembly-length-count-details component, so assembly details datagrid is updated
    this.newAssemblyItem = cloneDeep(assemblyItem);

    //update assemblyType
    let assemblyType: AssemblyType;
    //when child measureType (newAssemblyItem) is different from the parent measureType (estimateLineItem), the assemblyType have to be handled
    if (this.newAssemblyItem.measureType !== this.estimateLineItem.measureType) {
      //when measureType is different and parent assemblyType is not LengthAndCount, set assemblyType to LengthAndCount and do the required changes after assemblyType changes
      if (this.estimateLineItem.assemblyType !== AssemblyType.LengthAndCount) {
        assemblyType = AssemblyType.LengthAndCount;
        this.handleAssemblyTypeChanges(assemblyType);
      }
    }
    this.estimateTakeoffFacade.addAssemblyComponentItem({
      assemblyItem: this.newAssemblyItem,
      assemblyType: assemblyType,
    });
  }

  onAssemblyItemChanged(event: { assemblyItem: EstimateLineItem; assemblyType: AssemblyType }) {
    this.estimateTakeoffFacade.updateAssemblyComponentItem(event);
    if (event.assemblyType) {
      this.handleAssemblyTypeChanges(event.assemblyType);
    }
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  onCancelButtonClicked() {
    this.togglePanel();
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.takeoffCancelled.emit();
  }

  onCommitButtonClicked() {
    try {
      this.isFormSubmitted = true;

      if (this.addAssemblyForm.invalid || this.isCountControlInvalid() || this.isLengthControlInvalid()) {
        return;
      }

      this.showBusy = true;
      this.estimateLineItem.origin = Origin.Manual;
      this.estimateLineItem.annotationGroupId = this.annotationGroupId;

      let wbsNodes: WbsNodeExtended[] = [];
      if (this.addAssemblyForm.value.workBreakdowns != null) {
        wbsNodes = Object.values(this.addAssemblyForm.value.workBreakdowns);
      }
      this.takeoffWbsService.setWbsPropertiesForLineItem(this.estimateLineItem, wbsNodes);

      const assemblyLength = this.estimateLineItem.assemblyLength;
      const assemblyCount = this.estimateLineItem.assemblyCount;
      this.estimateLineItem.children = <any>this.estimateLineItem.children.map(
        (child) =>
          <any>{
            ...child,
            quantity: this.assemblyCalculationService.calculateTotal(child, assemblyLength, assemblyCount),
            priceLaborUnit: this.isPriceLaborSplitEnabled ? 0 : child.priceLaborUnit,
          }
      );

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

        this.stateService.saveTakeoff([this.estimateLineItem], this.currentAnnotation);
      } else {
        this.shouldSaveAnnotation = true;
        this.estimateTakeoffFacade.createAssembly(this.estimateLineItem);
      }

      this.takeoffCommitted.emit({ shouldSaveAnnotation: this.shouldSaveAnnotation });
      this.startAssemblyCommitSuccessStream();
      this.startAssemblyCommitFailureStream();
    } catch (error) {
      this.showBusy = false;
      this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
    }
  }

  onCountEdited(count: number) {
    this.countQuantity = count;
    this.estimateTakeoffFacade.updateSelectedAssemblyQuantities(
      this.estimateLineItem.assemblyLength,
      this.countQuantity
    );
  }

  onDeleteAssemblyItemClicked(event: { assemblyItem: EstimateLineItem; assemblyType: AssemblyType }) {
    this.estimateTakeoffFacade.deleteAssemblyComponentItem(event);
    if (event.assemblyType) {
      this.handleAssemblyTypeChanges(event.assemblyType);
    }
  }

  onLengthEdited(length: number) {
    this.lengthQuantity = length;
    this.estimateTakeoffFacade.updateSelectedAssemblyQuantities(
      this.lengthQuantity,
      this.estimateLineItem.assemblyCount
    );
  }

  onQuantitiesCleared() {
    this.takeoffQuantitiesCleared.emit({ estimateLineItem: this.estimateLineItem });
  }

  onPanelClosed() {
    this.togglePanel();
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.takeoffCancelled.emit();
  }

  togglePanel(isVisible: boolean = false) {
    this.isOpen = isVisible;
    this.isOpenChange.emit(isVisible);
  }

  private resetPanel() {
    this.isFormSubmitted = false;
    this.showBusy = false;
    this.addAssemblyForm.reset();
    this.clearAssemblyQuantities();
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
      priceLaborUnit: 1,
      priceUnit: 1,
      laborUnit: 1,
      priceLaborUnitDisplayValue: '1',
    };
  }

  private clearAssemblyQuantities() {
    this.lengthCountComponent?.resetForm();
  }

  private isCountControlInvalid() {
    return (
      !this.countControl ||
      this.countControl.invalid ||
      (this.countControl.value == null && !this.countControl.disabled)
    );
  }

  private isLengthControlInvalid() {
    return (
      !this.lengthControl ||
      this.lengthControl.invalid ||
      (this.lengthControl.value == null && !this.lengthControl.disabled)
    );
  }

  private startAssemblyCommitSuccessStream() {
    this.estimateTakeoffFacade.isLineItemCreated$
      .pipe(
        filter((success) => success),
        take(1)
      )
      .subscribe(() => {
        this.resetPanel();
        this.togglePanel();
      });
  }

  private startAssemblyCommitFailureStream() {
    this.estimateTakeoffFacade.isLineItemError$
      .pipe(
        filter((isError) => isError),
        take(1)
      )
      .subscribe(() => {
        this.showBusy = false;
        this.isFormSubmitted = false;
      });
  }

  private handleAssemblyTypeChanges(assemblyType: AssemblyType) {
    //set new assemblyType on assemblyTypeChanges in order to enable/disable Length and Count fields on slider
    this.assemblyTypeChanges.next(assemblyType);

    //set and emit measureType when assemblyType changes, so the right type of annotation is drawn
    //when assemblyType is Count, measureType is Count and a dot annotation is drawn
    //when assemblyType is Length or LengthAndCount, measureType is Length and a line annotation is drawn
    const measureType = assemblyType === AssemblyType.Count ? ItemMeasureType.Count : ItemMeasureType.Length;
    this.measureTypeChanged.emit({ estimateLineItem: this.estimateLineItem, measureType: measureType });
  }
}
