import { getCurrencySymbol } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { createEditingOptions } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/options/editing-options';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffPricingGridColumnDefinition } from './configuration/takeoff-pricing-grid-column-definition';
import ArrayStore from 'devextreme/data/array_store';
import { AbstractControl, FormGroup, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

@Component({
  selector: 'mep-takeoff-pricing',
  templateUrl: './takeoff-pricing.component.html',
  styleUrls: ['./takeoff-pricing.component.scss'],
  providers: [TakeoffPricingGridColumnDefinition,
    {
      provide: NG_VALIDATORS,
      useExisting: TakeoffPricingComponent,
      multi: true,
    },],
})
export class TakeoffPricingComponent implements OnInit, OnDestroy, Validator {
  gridOptions: MEPGridOptions;
  @Input() isEditable = false;
  @Input() takeoffForm: FormGroup;
  @Input() currency: string;
  @Input() priceColumnCaption: string = null;
  @Input() showPriceQuantity: boolean = true;
  @Output() priceChange = new EventEmitter<number>();
  @Output() priceQuantityChange = new EventEmitter<number>();
  unsubscribe$ = new Subject();

  private priceArrayStore: ArrayStore;
  private cellEditDataField = '';

  constructor(
    private takeoffPricingFacade: TakeoffPricingFacade,
    private columnDefinitions: TakeoffPricingGridColumnDefinition,
    private translocoService: TranslocoService
  ) { }
  
  validate(control: AbstractControl<any, any>): ValidationErrors {
    return null;
  }

  ngOnInit(): void {
    this.columnDefinitions.price.caption = `${
      this.priceColumnCaption ?? this.translocoService.translate('sharedTakeoffFeature.takeoffPricing.price')
    }  (${getCurrencySymbol(this.currency, 'narrow')})`;
    this.columnDefinitions.priceQuantity.caption = this.translocoService.translate(
      'sharedTakeoffFeature.takeoffPricing.priceUnit'
    );
    this.columnDefinitions.priceTotal.caption = `${this.translocoService.translate(
      'sharedTakeoffFeature.takeoffPricing.totalPrice'
    )}  (${getCurrencySymbol(this.currency, 'narrow')})`;
    this.columnDefinitions.price.allowEditing = this.isEditable;
    this.columnDefinitions.priceQuantity.allowEditing = this.isEditable;
    this.columnDefinitions.price.editorOptions = { valueChangeEvent: 'keyup' };
    this.columnDefinitions.priceQuantity.editorOptions = { valueChangeEvent: 'keyup' };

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
      allowColumnReordering: false,
      allowColumnResizing: false,
      editing: createEditingOptions({
        mode: 'cell',
      }),
      onRowUpdating: this.onRowUpdating.bind(this),
      onEditingStart: this.onEditingStart.bind(this),
    });

    this.takeoffPricingFacade.takeoffPricing$.pipe(takeUntil(this.unsubscribe$)).subscribe((pricing) => {
      this.gridOptions.dataSource = [
        {
          ...pricing,
        },
      ];
    });
  }

  onEditingStart = (e) => {
    this.cellEditDataField = e.column.dataField;
  };

  onRowUpdating(e: any) : void {
    const newData = e.newData;
    switch (this.cellEditDataField) {
      case this.columnDefinitions.price.dataField:
        if (newData.price === null) {
          this.takeoffPricingFacade.clearPrice();
        } else {
          this.takeoffPricingFacade.updatePrice(newData.price);
        }
        break;
      case this.columnDefinitions.priceQuantity.dataField:
        if (newData.priceQuantity === null) {
          this.takeoffPricingFacade.clearPriceQuantity();
        } else {
          this.takeoffPricingFacade.updatePriceQuantity(newData.priceQuantity);
        }
        break;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
