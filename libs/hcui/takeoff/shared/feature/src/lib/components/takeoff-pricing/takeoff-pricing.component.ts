import { getCurrencySymbol } from '@angular/common';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { TakeoffPricingFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { createGridOptions, MEPColumnOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { createEditingOptions } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/options/editing-options';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffPricingGridColumnDefinition } from './configuration/takeoff-pricing-grid-column-definition';
import { TakeoffPricing } from '@hcworkspace/hcui/takeoff/shared/model';
import ArrayStore from 'devextreme/data/array_store';
import CustomStore from 'devextreme/data/custom_store';

@Component({
  selector: 'mep-takeoff-pricing',
  templateUrl: './takeoff-pricing.component.html',
  styleUrls: ['./takeoff-pricing.component.scss'],
  providers: [TakeoffPricingGridColumnDefinition],
})
export class TakeoffPricingComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  @Input() isEditable: boolean = false;
  @Input() currency: string;
  @Input() priceColumnCaption: string = null;
  @Input() showPriceQuantity: boolean = true;
  @Output() priceChange = new EventEmitter<number>();
  @Output() priceQuantityChange = new EventEmitter<number>();
  unsubscribe$ = new Subject();
  priceStore: CustomStore;

  constructor(
    private takeoffPricingFacade: TakeoffPricingFacade,
    private columnDefinitions: TakeoffPricingGridColumnDefinition,
    private translocoService: TranslocoService
  ) {}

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
        store: this.priceStore,
      }),
      allowColumnReordering: false,
      allowColumnResizing: false,
      editing: createEditingOptions({
        mode: 'cell',
      }),
      onSaving: this.onSaving.bind(this)
    });

    this.takeoffPricingFacade.takeoffPricing$.pipe(takeUntil(this.unsubscribe$)).subscribe((pricing) => {
      this.gridOptions.dataSource = [
        {
          ...pricing,
        },
      ];
    });
  }

  onSaving(e: { changes: any[] }) : void {
    const changes = e.changes[0];
    if (changes) {
      const shouldUpdatePrice = changes.data.price !== undefined;
      const shouldUpdatePriceQuantity = changes.data.priceQuantity !== undefined;
      if (shouldUpdatePrice) {
        this.takeoffPricingFacade.updatePrice(changes.data.price);
        this.priceChange.next(changes.data.price);
      } else if (shouldUpdatePriceQuantity) {
        this.takeoffPricingFacade.updatePriceQuantity(changes.data.priceQuantity);
        this.priceQuantityChange.next(changes.data.priceQuantity);
      }
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
