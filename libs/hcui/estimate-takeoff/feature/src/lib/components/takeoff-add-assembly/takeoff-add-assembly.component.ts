import { Observable } from 'rxjs/Observable';
import { Count } from './../../../../../../../shared/autocount/model/src/lib/count.model';
import { Component, Input,  Output, EventEmitter, OnDestroy, OnInit } from '@angular/core';
import { AssemblyType, EstimateLineItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { combineLatest, of, Subject } from 'rxjs';
import { catchError, filter, map, take, takeUntil } from 'rxjs/operators';
import * as _ from 'lodash';
import { AbstractControl, FormGroup, FormControl, Validators, FormBuilder } from '@angular/forms';
import { StateService } from '../../application-services/state.service';
import { PriceLaborQuantity } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAddItemComponentReadyEventArgs } from '../takeoff-add-item/takeoff-add-item-event-args.model';
import { MeasurementSystem } from '@hcworkspace/shared/estimates/model';

@Component({
  selector: 'mep-takeoff-add-assembly',
  templateUrl: './takeoff-add-assembly.component.html',
  styleUrls: ['./takeoff-add-assembly.component.scss'],
})
export class TakeoffAddAssemblyComponent implements OnInit, OnDestroy {
  @Input() isOpen: boolean;
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showBusy = true;

  addAssemblyForm: FormGroup;
  currencySymbol: string;
  estimateLineItem: EstimateLineItem;
  isImperialMeasurement: boolean;
  isManageWbsVisible = false;
  isServerSideCalculationsEnabled: boolean;
  priceLaborQuantity: PriceLaborQuantity;
  userId: string = undefined;
  isAssemblyItemSearchVisible = false;
  assemblyType: AssemblyType;

  @Output() isOpenChange = new EventEmitter<boolean>();
  @Output() takeoffCancelled = new EventEmitter();
  @Output() componentReady = new EventEmitter<TakeoffAddItemComponentReadyEventArgs>();
  private unsubscribe = new Subject();
  assemblyType$: Observable<AssemblyType>;

  get assemblyDescriptionControl() {
    return this.addAssemblyForm?.get('assemblyDescriptionFormControl');
  }

  constructor(
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private estimateLineItemService: EstimateLineItemService,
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

    this.stateService.isManageWbsSliderOpened$.pipe(takeUntil(this.unsubscribe)).subscribe((isManageWbsSliderOpen) => {
      this.isManageWbsVisible = isManageWbsSliderOpen;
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
        });
      });

    this.stateService.selectedEstimateMeasurementSystem$.pipe(take(1)).subscribe((measurementSystem) => {
      this.isImperialMeasurement = measurementSystem === MeasurementSystem.UsScale ? true : false;
    });

    this.assemblyType$ = this.estimateTakeoffFacade.selectedLineItem$.pipe(
      filter((item) => item != null),
      map((item) => item.assemblyType)
    );
  }

  onAssemblyDescriptionEndEdit() {
    const trimmedDescription = this.assemblyDescriptionControl.value.trim();
    this.assemblyDescriptionControl.setValue(trimmedDescription);
    this.estimateTakeoffFacade.updateSelectedLineItemDescription(trimmedDescription);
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

  onManageWbsClicked() {
    // Remove wbs specific state change as part of https://jira.trimble.tools/browse/HON-10808
    this.stateService.toggleManageWbsSlider(true);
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
      priceLaborUnitDisplayValue: '1',
    };
  }
}
