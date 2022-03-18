import { Component, Input,  Output, EventEmitter, OnDestroy, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { AssemblyType, EstimateLineItem, Origin, WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { BehaviorSubject, combineLatest, merge, of, Subject, Observable } from 'rxjs';
import { catchError, filter, map, switchMap, take, takeUntil } from 'rxjs/operators';
import * as _ from 'lodash';
import { AbstractControl, FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { LengthCountAssemblyComponent, PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAddItemComponentReadyEventArgs } from '../takeoff-add-item/takeoff-add-item-event-args.model';
import { MeasurementSystem } from '@hcworkspace/shared/estimates/model';
import { TakeoffWbsBuilderService } from '../../services/takeoff-wbs-builder.service';

@Component({
  selector: 'mep-takeoff-add-assembly',
  templateUrl: './takeoff-add-assembly.component.html',
  styleUrls: ['./takeoff-add-assembly.component.scss'],
})
export class TakeoffAddAssemblyComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(LengthCountAssemblyComponent) lengthCountAssembly: LengthCountAssemblyComponent;

  @Input() isOpen: boolean;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = true;

  addAssemblyForm: FormGroup;
  currencySymbol: string;
  estimateLineItem: EstimateLineItem; //rename to assemblyItem?
  isImperialMeasurement: boolean;
  isServerSideCalculationsEnabled: boolean;
  priceLaborQuantity: PriceLaborQuantity;
  userId: string = undefined;
  isAssemblyItemSearchVisible = false;
  isSplitPriceAndLaborUnitEnabled$: Observable<boolean>;
  isFormInvalid$: Observable<boolean>;
  assemblyType: AssemblyType;

  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() takeoffCancelled = new EventEmitter();
  @Output() componentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  private unsubscribe = new Subject();
  private formReady$ = new BehaviorSubject(false);
  assemblyType$: Observable<AssemblyType>;
  countQuantity = 0;
  lengthQuantity = 0;

  get assemblyDescriptionControl() {
    return this.addAssemblyForm?.get('assemblyDescriptionFormControl');
  }

  get countControl() {
    return this.lengthCountAssembly?.lengthCountForm?.get('count');
  }

  get lengthControl() {
    return this.lengthCountAssembly?.lengthCountForm?.get('length');
  }

  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private estimateLineItemService: EstimateLineItemService,
    private takeoffWbsService: TakeoffWbsBuilderService,
    private formBuilder: FormBuilder,
    private stateService: StateService
  ) {}

  ngOnInit() {
    this.initalizeLaborAndPriceModel();
    this.addAssemblyForm = this.formBuilder.group({});
    this.addAssemblyForm.addControl(
      'assemblyDescriptionFormControl',
      new FormControl(
        { value: undefined, disabled: true },
        [Validators.required, Validators.maxLength(100)],
        this.uniqueAssemblyDescriptionValidatorFn.bind(this)
      )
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
        this.isOpen = false;
        this.isOpenChange.emit(this.isOpen);
      });

    this.estimateTakeoffFacade.selectedLineItem$
      .pipe(
        filter((item) => item != null),
        takeUntil(this.unsubscribe)
      )
      .subscribe((lineItem) => {
        this.showBusy = false;
        this.estimateLineItem = lineItem;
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
            commit: this.onCommitButtonClicked.bind(this), //check this
            cancel: this.clearAssemblyQuantities.bind(this),
            clearItemQuantity: this.clearAssemblyQuantities.bind(this),
          }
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

    this.assemblyType$ = this.estimateTakeoffFacade.selectedLineItem$.pipe(
      filter((item) => item != null),
      map((item) => item.assemblyType)
    );

    this.isSplitPriceAndLaborUnitEnabled$ = this.stateService.splitPriceAndLaborUnitEnabled$;
  }

  ngAfterViewInit() {
    this.formReady$.next(true);
  }

  onAssemblyDescriptionEndEdit() {
    const trimmedDescription = this.assemblyDescriptionControl.value.trim();
    this.assemblyDescriptionControl.setValue(trimmedDescription);
    this.estimateTakeoffFacade.updateSelectedLineItemDescription(trimmedDescription);
  }

  onCommitButtonClicked(){
    debugger
    if(this.addAssemblyForm.invalid || this.isCountControlInvalid() || this.isLengthControlInvalid()){
      return; //todo?
    }

    this.showBusy = true;
    this.estimateLineItem.origin = Origin.Manual;
   
    let wbsNodes: WbsNodeExtended[] = [];
    if (this.addAssemblyForm.value.workBreakdowns != null) {
      wbsNodes = Object.values(this.addAssemblyForm.value.workBreakdowns);
    }
    this.takeoffWbsService.setWbsPropertiesForLineItem(this.estimateLineItem, wbsNodes);

    this.estimateTakeoffFacade.createAssembly(this.estimateLineItem);
    //this.takeoffCommitted.emit();
    //this.isFormSubmitted = false;
  }

  uniqueAssemblyDescriptionValidatorFn(control: AbstractControl) {
    if (!control.value || !this.estimateLineItem.estimateId) {
      return of(null);
    }

    return this.estimateLineItemService.assemblyItemExists(this.estimateLineItem.estimateId, control.value).pipe(
      map((doesExist: boolean) => {
        return doesExist ? { duplicatedDescription: true } : null;
      }),
      catchError(() => of(null))
    );
  }

  ngOnDestroy() {
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.unsubscribe.next();
  }

  onPanelClosed() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.takeoffCancelled.emit();
  }

  onDeleteAssemblyItemClicked(assemblyItem: EstimateLineItem) {
    this.estimateTakeoffFacade.deleteAssemblyItem(assemblyItem);
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  onCancelButtonClicked() {
    this.isOpen = false;
    this.isOpenChange.emit(this.isOpen);
    this.estimateTakeoffFacade.clearSelectedLineItem();
    this.takeoffCancelled.emit();
  }

  onCountEdited(count: number) {
    this.countQuantity = count;
    this.countControl.setValue(count);
  }

  onLengthEdited(length: number) {
    this.lengthQuantity = length;
    this.lengthControl.setValue(length);
  }

  onAssemblyItemChanged(assemblyItem: EstimateLineItem) {
    this.estimateTakeoffFacade.updateAssemblyItem(assemblyItem);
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
    this.lengthCountAssembly?.resetForm();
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
}
