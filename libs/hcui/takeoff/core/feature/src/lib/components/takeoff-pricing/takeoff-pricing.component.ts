import { getCurrencySymbol } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, NG_VALIDATORS, ValidationErrors, Validator, ValidatorFn } from '@angular/forms';
import { TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MEPGridComponent, MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { createEditingOptions } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/options/editing-options';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffPricingGridColumnDefinition } from './configuration/takeoff-pricing-grid-column-definition';

@Component({
  selector: 'mep-takeoff-pricing',
  templateUrl: './takeoff-pricing.component.html',
  styleUrls: ['./takeoff-pricing.component.scss'],
  providers: [
    TakeoffPricingFacade,
    TakeoffPricingGridColumnDefinition,
    {
      provide: NG_VALIDATORS,
      useExisting: TakeoffPricingComponent,
      multi: true,
    },
  ],
})
export class TakeoffPricingComponent implements OnInit, OnDestroy, Validator {
  gridOptions: MEPGridOptions;
  @Input() isEditable = false;
  @Input() takeoffForm: FormGroup;
  @Input() currency: string;
  @Input() priceColumnCaption: string = null;
  @Input() showPriceQuantity = true;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  unsubscribe$ = new Subject<void>();

  private priceArrayStore: ArrayStore;
  private cellEditDataField = '';
  private readonly formControlName = 'takeoffPricing';
  private isPricingInvalid = false;

  constructor(
    private takeoffPricingFacade: TakeoffPricingFacade,
    private columnDefinitions: TakeoffPricingGridColumnDefinition,
    private translocoService: TranslocoService,
    private formBuilder: FormBuilder
  ) {
    this.validate = this.validate.bind(this);
  }

  validate(): ValidationErrors {
    return this.isPricingInvalid ? { invalid: true } : null;
  }

  ngOnInit(): void {
    this.columnDefinitions.price.caption = `${
      this.priceColumnCaption ?? this.translocoService.translate('coreTakeoffFeature.takeoffPricing.price')
    }  (${getCurrencySymbol(this.currency, 'narrow')})`;
    this.columnDefinitions.priceQuantity.caption = this.translocoService.translate(
      'coreTakeoffFeature.takeoffPricing.priceUnit'
    );
    this.columnDefinitions.priceTotal.caption = `${this.translocoService.translate(
      'coreTakeoffFeature.takeoffPricing.totalPrice'
    )}  (${getCurrencySymbol(this.currency, 'narrow')})`;
    this.columnDefinitions.price.allowEditing = this.isEditable;
    this.columnDefinitions.priceQuantity.allowEditing = this.isEditable;

    if (this.isEditable) {
      const pricingForm = this.formBuilder.group({});
      this.takeoffForm.addControl(this.formControlName, pricingForm);
      const validator: ValidatorFn = this.validate;
      this.takeoffForm.controls.takeoffPricing.addValidators(validator);
    }

    const columnsList = this.showPriceQuantity
      ? [this.columnDefinitions.price, this.columnDefinitions.priceQuantity, this.columnDefinitions.priceTotal]
      : [this.columnDefinitions.price, this.columnDefinitions.priceTotal];

    if (!this.showPriceQuantity) {
      this.columnDefinitions.price.width = '50%';
      this.columnDefinitions.priceTotal.width = '50%';
    }

    this.gridOptions = createGridOptions({
      columns: columnsList,
      dataSource: new DataSource({
        store: this.priceArrayStore,
      }),
      allowColumnResizing: true,
      allowColumnReordering: false,
      editing: createEditingOptions({
        mode: 'cell',
      }),
      onRowUpdating: this.onRowUpdating.bind(this),
      onEditingStart: this.onEditingStart.bind(this),
      onRowValidating: this.onRowValidating.bind(this),
      onKeyDown: this.onKeyDown.bind(this),
    });

    this.gridOptions.selection.mode = 'none';
    if (this.gridOptions.editing?.mode === 'cell') {
      this.gridOptions.onEditorPreparing = this.onEditorPreparing.bind(this);
    }

    this.takeoffPricingFacade.takeoffPricing$.pipe(takeUntil(this.unsubscribe$)).subscribe((pricing) => {
      this.gridOptions.dataSource = [
        {
          ...pricing,
        },
      ];
      this.mepGrid?.dxGrid?.instance.refresh();
    });
  }

  onEditingStart = (e) => {
    this.cellEditDataField = e.column.dataField;
  };

  onEditorPreparing = (evt) => {
    if (evt.parentType === 'dataRow') {
      evt.editorOptions.onFocusOut = function (e: any) {
        if (evt.component.hasEditData()) {
          evt.component.saveEditData();
        }
      };
    }
  };

  onRowUpdating(e: any): void {
    const newData = e.newData;
    switch (this.cellEditDataField) {
      case this.columnDefinitions.price.dataField:
        if (newData.price === null) {
          this.takeoffPricingFacade.priceCleared();
        } else {
          this.takeoffPricingFacade.priceUpdated(newData.price);
        }
        break;
      case this.columnDefinitions.priceQuantity.dataField:
        if (newData.priceQuantity === null) {
          this.takeoffPricingFacade.priceQuantityCleared();
        } else {
          this.takeoffPricingFacade.priceQuantityUpdated(newData.priceQuantity);
        }
        break;
    }
  }

  onRowValidating(e) {
    this.isPricingInvalid = !e.isValid;
    this.takeoffForm.controls.takeoffPricing.updateValueAndValidity();
  }

  onKeyDown = (e) => {
    if (e.event.key === 'Escape') {
      this.isPricingInvalid = false;
      this.takeoffForm.controls.takeoffPricing.updateValueAndValidity();
    }
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
