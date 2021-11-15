import { Injectable, OnDestroy } from '@angular/core';
import { SummaryDiscountMultiplierCellTemplateComponent } from '../templates/summary-discount-multiplier-cell-template.component';
import { SummaryPricePerUnitCellTemplateComponent } from '../templates/summary-price-per-unit-cell-template.component';
import { createColumnOptions, createRangeRule, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { SummaryNotficationCellTemplateComponent } from '../templates/summary-notification-cell-template.component';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { StateService } from '../../../application-services/state.service';
import { filter, take, takeWhile } from 'rxjs/operators';
import { SummaryDrawingGroupingTemplateComponent } from '../templates/summary-drawing-grouping-template.component';
import { combineLatest } from 'rxjs';

@Injectable()
export class SummaryGridColumnDefinition implements OnDestroy {
  private currencySymbol: string;
  isAlive = true;
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];
  isFeatureProWbsEnabled: boolean;

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private stateService: StateService
  ) {
    this.stateService.currencySymbol$.pipe(take(1)).subscribe((currencySymbol) => {
      this.currencySymbol = currencySymbol;
    });

    combineLatest([this.stateService.isFeatureProWbsEnabled$, this.stateService.estimateWbsTrees$])
      .pipe(
        filter(([isFeatureProWbsEnabled, wbsTrees]) => isFeatureProWbsEnabled && wbsTrees && wbsTrees.length > 0),
        takeWhile(() => this.isAlive)
      )
      .subscribe(([_, wbsTrees]) => {
        this.workBreakdownExtendedColumns = wbsTrees.map((tree) => {
          return createColumnOptions({
            dataField: this.formatWbsField(tree.name),
            caption: this.translocoService.translate('workBreakdownStructure.treeNames.' + tree.name),
            allowGrouping: true,
            visible: false,
            sortOrder: 'asc',
          });
        });
      });

    this.stateService.isFeatureProWbsEnabled$
      .pipe(take(1))
      .subscribe((isFeatureProWbsEnabled) => (this.isFeatureProWbsEnabled = isFeatureProWbsEnabled));
  }

  get itemId(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemId',
      sortIndex: 99, // make the itemId column the last to be sorted by to maintain row position in grid.
      sortOrder: 'asc',
      visible: false,
      allowSorting: true,
    });
  }

  get itemType(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemType',
      caption: this.translocoService.translate('summary.grid.itemType'),
      sortIndex: 0,
      sortOrder: 'asc',
      allowGrouping: true,
      allowFiltering: true,
    });
  }

  get catalogNumber(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'catalogNumber',
      caption: this.translocoService.translate('summary.grid.catalogueNumber'),
      allowFiltering: true,
    });
  }

  get drawing(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'drawingId',
      caption: this.translocoService.translate('summary.grouping.drawing'),
      visible: false,
      allowFiltering: true,
      allowGrouping: true,
      customGroupCellTemplate: {
        templateName: 'customGroupCellTemplate',
        component: SummaryDrawingGroupingTemplateComponent,
      },
    });
  }

  get itemDescription(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemDescription',
      caption: this.translocoService.translate('summary.grid.itemDescription'),
      width: 300,
      sortIndex: 1,
      sortOrder: 'asc',
      allowFiltering: true,
    });
  }

  get sizeString(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'sizeString',
      caption: this.translocoService.translate('summary.grid.size'),
      allowFiltering: true,
    });
  }

  get manufacturer(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'manufacturer',
      caption: this.translocoService.translate('summary.grid.manufacturer'),
      allowGrouping: true,
      allowFiltering: true,
    });
  }

  get supplier(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'supplier',
      caption: this.translocoService.translate('summary.grid.supplier'),
      allowEditing: true,
      allowGrouping: true,
      allowFiltering: true,
    });
  }

  get quotes(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quotes',
      caption: this.translocoService.translate('summary.grid.quoteRequest'),
      width: 200,
      allowFiltering: true,
    });
  }

  get quantity(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'quantity',
      caption: this.translocoService.translate('summary.grid.quantity'),
      cellTemplate: 'precisionTwoCell',
      allowFiltering: true,
    });
  }

  get unitPrice(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'unitPrice',
      customCellTemplate: {
        templateName: 'summaryNotificationTemplate',
        component: SummaryNotficationCellTemplateComponent,
      },
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
      caption: `${this.translocoService.translate('summary.grid.price')} (${this.currencySymbol})`,
      allowFiltering: true,
      minWidth: 80,
    });
  }

  get discountMultiplier(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'discountMultiplier',
      caption: this.translocoService.translate('summary.grid.discountMultiplier'),
      customCellTemplate: {
        templateName: 'summaryDiscountMultiplierTemplate',
        component: SummaryDiscountMultiplierCellTemplateComponent,
      },
      allowEditing: true,
      editorOptions: { format: '#0.000', step: 0, showClearButton: true },
      validationRules: [
        createRangeRule({
          min: 0.0,
          message: this.translocoService.translate('summary.discountMultiplierGreater'),
        }),
      ],
      allowFiltering: true,
    });
  }

  get netPrice(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'netPrice',
      customCellTemplate: {
        templateName: 'summaryNotificationTemplate',
        component: SummaryNotficationCellTemplateComponent,
      },
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
      caption: `${this.translocoService.translate('summary.grid.netPrice')} (${this.currencySymbol})`,
      allowEditing: true,
      editorOptions: { format: '#0.00', step: 0, showClearButton: true },
      validationRules: [
        createRangeRule({
          max: 99999.0,
          min: 0.0,
          message: this.translocoService.translate('summary.netPrice'),
        }),
      ],
      allowFiltering: true,
      minWidth: 80,
    });
  }

  get labor(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'labor',
      caption: `${this.translocoService.translate('summary.grid.labor')} (${this.translocoService.translate(
        'summary.grid.hrs'
      )})`,
      customCellTemplate: {
        templateName: 'summaryNotificationTemplate',
        component: SummaryNotficationCellTemplateComponent,
      },
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 3, 3),
      allowEditing: true,
      editorOptions: { format: '#0.000', step: 0, showClearButton: true },
      validationRules: [
        createRangeRule({
          min: 0.0,
          message: this.translocoService.translate('summary.laborGreater'),
        }),
      ],
      allowFiltering: true,
      minWidth: 80,
    });
  }

  get priceLaborUnit(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'priceLaborUnitDisplayValue',
      caption: this.translocoService.translate('summary.grid.pricePer'),
      customCellTemplate: {
        templateName: 'summaryPricePerUnitTemplate',
        component: SummaryPricePerUnitCellTemplateComponent,
      },
      allowFiltering: true,
    });
  }

  get priceTotal(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'priceTotal',
      caption: `${this.translocoService.translate('summary.grid.totalPrice')} (${this.currencySymbol})`,
      cellTemplate: 'precisionTwoCell',
      allowFiltering: true,
    });
  }

  get laborTotal(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'laborTotal',
      caption: `${this.translocoService.translate('summary.grid.totalLabor')} (${this.translocoService.translate(
        'summary.grid.hrs'
      )})`,
      cellTemplate: 'precisionThreeCell',
      allowFiltering: true,
    });
  }

  //use a different dataField name to avoid duplicate error. The same dataField is already added as part of the work to add WBS columns dynamically
  //will be removed after WBS Pro release using HON-11021
  get workBreakdown(): MEPColumnOptions {
    return createColumnOptions({
      dataField: this.isFeatureProWbsEnabled ? 'wbsProNotUsedColumn' : 'workBreakdown1',
      caption: this.translocoService.translate('summary.grouping.workBreakdown'),
      visible: false,
      allowFiltering: true,
      allowGrouping: !this.isFeatureProWbsEnabled,
    });
  }

  localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });

  formatWbsField(defaultTreeName: string) {
    return defaultTreeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
