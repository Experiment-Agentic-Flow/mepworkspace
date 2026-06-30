import { inject, Injectable, OnDestroy, Signal } from '@angular/core';
import {
  DiscountMultiplierCellTemplateComponent,
  NetPriceCellTemplateComponent,
} from '@hcworkspace/takeoff/shared/ui';
import { SummaryPricePerUnitCellTemplateComponent } from '../templates/summary-price-per-unit-cell-template.component';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { SummaryNotficationCellTemplateComponent } from '../templates/summary-notification-cell-template.component';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { StateService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { filter, take, takeWhile } from 'rxjs/operators';
import { SummaryDrawingGroupingTemplateComponent } from '../templates/summary-drawing-grouping-template.component';
import { SummaryWbsGroupingTemplateComponent } from '../templates/summary-wbs-grouping-template/summary-wbs-grouping-template.component';
import { SummarySupplierGroupingTemplateComponent } from '../templates/summary-supplier-grouping-template.component';
import { SummaryDescriptionCellTemplateComponent } from '../templates/summary-description-template/summary-description-template.component';
import { SummaryItemTypeGroupingTemplateComponent } from '../templates/summary-item-type-grouping-template.component';
import { featureScopeName } from '../../../transloco.scope';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../../summary-flags';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import {
  LaborHoursCellTemplateComponent,
  TotalLaborHoursCellTemplateComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { ValidationCallbackData } from 'devextreme-angular/common';

@Injectable()
export class SummaryGridColumnDefinition implements OnDestroy {
  private currencySymbol: string;
  private contentViewType: string;
  isAlive = true;
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];
  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly isDesignationsEditPriceLaborEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_Designations_EditPriceLabor
  );

  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private stateService: StateService
  ) {
    this.stateService.currencySymbol$.pipe(take(1)).subscribe((currencySymbol) => {
      this.currencySymbol = currencySymbol;
    });

    this.stateService.contentViewType$.pipe(take(1)).subscribe((viewType) => {
      this.contentViewType = viewType;
    });

    this.stateService.estimateWbsTrees$
      .pipe(
        filter((wbsTrees) => wbsTrees && wbsTrees.length > 0),
        takeWhile(() => this.isAlive)
      )
      .subscribe((wbsTrees) => {
        this.workBreakdownExtendedColumns = wbsTrees.map((tree) => {
          return createColumnOptions({
            dataField: this.formatWbsField(tree.name),
            caption: this.translocoService.translate('workBreakdownStructure.treeNames.' + tree.name),
            allowGrouping: true,
            customGroupCellTemplate: {
              templateName: 'summaryWbsGroupTemplate',
              component: SummaryWbsGroupingTemplateComponent,
            },
            visible: false,
            sortOrder: 'asc',
          });
        });
      });
  }

  get itemId(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemId',
      sortIndex: 99, // make the itemId column the last to be sorted by to maintain row position in grid.
      sortOrder: 'asc',
      visible: false,
      allowSorting: false,
    });
  }

  get isDesignation(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'isDesignation',
      sortIndex: 0,
      sortOrder: 'desc',
      allowSorting: false,
      visible: false,
    });
  }

  get itemType(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'itemType',
      caption: this.translocoService.translate('summary.grid.itemType'),
      sortIndex: 1,
      sortOrder: 'asc',
      allowGrouping: true,
      allowFiltering: true,
      customGroupCellTemplate: {
        templateName: 'summaryItemTypeGroupingTemplate',
        component: SummaryItemTypeGroupingTemplateComponent,
      },
      calculateCellValue: (rowData) => {
        return rowData.itemType == AssemblyCategory.Designation
          ? this.translocoService.translate(`${featureScopeName}.grid.designation`)
          : rowData.itemType;
      },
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
      customCellTemplate: {
        templateName: 'summaryDescriptionTemplate',
        component: SummaryDescriptionCellTemplateComponent,
      },
      width: 300,
      sortIndex: 2,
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

  get installationType(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'componentProperties.installationType',
      caption: this.translocoService.translate(`${featureScopeName}.grid.installationType`),
      allowFiltering: true,
      allowGrouping: true,
    });
  }

  get manufacturer(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'manufacturer',
      caption: this.translocoService.translate('summary.grid.manufacturer'),
      allowFiltering: true,
      allowGrouping: true,
    });
  }

  get material(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'componentProperties.material',
      caption: this.translocoService.translate('summary.grid.material'),
      allowFiltering: true,
      allowGrouping: true,
    });
  }

  get color(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'componentProperties.color',
      caption: this.translocoService.translate('summary.grid.color'),
      allowFiltering: true,
      allowGrouping: true,
    });
  }

  get finish(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'componentProperties.finish',
      caption: this.translocoService.translate('summary.grid.finish'),
      allowFiltering: true,
      allowGrouping: true,
    });
  }

  get supplier(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'supplier',
      caption: this.translocoService.translate('summary.grid.supplier'),
      allowEditing: true,
      allowGrouping: true,
      allowFiltering: true,
      customGroupCellTemplate: {
        templateName: 'customSupplierGroupCellTemplate',
        component: SummarySupplierGroupingTemplateComponent,
      },
    });
  }

  get quotes(): MEPColumnOptions {
    return createColumnOptions({
      dataField: 'quotes',
      caption: this.translocoService.translate('summary.grid.quoteRequest'),
      width: 200,
      allowFiltering: true,
      filterOperations: ['=', '!=', 'contains', 'notcontains'],
      allowSorting: false,
    });
  }

  quantityCountLength = createColumnOptions({
    alignment: 'center',
    dataField: undefined,
    name: 'countlength',
    isBand: true,
    caption: this.translocoService.translate('summary.grid.quantity'),
    columns: [this.quantityCount, this.quantityLength],
  });

  get quantityCount(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'quantityCount',
      caption: this.translocoService.translate('summary.grid.quantityCount'),
      cellTemplate: 'precisionTwoCell',
      calculateCellValue(rowData) {
        return rowData.quantityCount == 0 ? null : rowData.quantityCount;
      },
      allowFiltering: true,
    });
  }

  get quantityLength(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'quantityLength',
      caption: this.translocoService.translate('summary.grid.quantityLength'),
      cellTemplate: 'precisionTwoCell',
      calculateCellValue(rowData) {
        return rowData.quantityLength == 0 ? null : rowData.quantityLength;
      },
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
      calculateCellValue: (data) => {
        return data.isDesignation ? null : data.unitPrice;
      },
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
        templateName: 'discountMultiplierTemplate',
        component: DiscountMultiplierCellTemplateComponent,
      },
      allowEditing: true,
      calculateCellValue: (data) => {
        return data.isDesignation ? 1 : data.discountMultiplier;
      },
      editorOptions: { format: '#0.000', step: 0 },
      validationRules: [
        createRangeRule({
          min: 0.0,
          max: 10.0,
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
        templateName: 'netPriceCellTemplate',
        component: NetPriceCellTemplateComponent,
      },
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
      caption: `${this.translocoService.translate('summary.grid.netPrice')} (${this.currencySymbol})`,
      allowEditing: true,
      calculateCellValue: (data) => {
        return data.isDesignation && !this.isEditableDesignation(data) ? null : data.netPrice;
      },
      editorOptions: { format: '#0.00', step: 0 },
      validationRules: [
        createRangeRule({
          min: 0.0,
          message: this.translocoService.translate('summary.netPrice'),
        }),
        createCustomRule({
          message: this.translocoService.translate('summary.netPriceDiscountMultiplierRange'),
          reevaluate: true,
          validationCallback: this.validateNetPriceWithinDiscountMultiplierRange.bind(this),
        }),
      ],
      setCellValue: (newData, value, currentRowData) => {
        newData.netPrice = value;
        newData.discountMultiplier = this.getDiscountMultiplierFromNetPrice(value, currentRowData?.unitPrice);
      },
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
        templateName: 'mepLaborHoursCell',
        component: LaborHoursCellTemplateComponent,
      },
      customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 3, 3),
      allowEditing: true,
      editorOptions: { format: '#0.000', step: 0 },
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

  get priceUnit(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'priceQuantity',
      caption: this.translocoService.translate('summary.grid.priceQuantity'),
      allowFiltering: true,
      customCellTemplate: {
        templateName: 'summaryPricePerUnitTemplate',
        component: SummaryPricePerUnitCellTemplateComponent,
      },
      calculateCellValue: (data) => {
        return data.isDesignation ? 1 : data.priceQuantity;
      },
    });
  }

  get laborUnit(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'laborQuantity',
      caption: this.translocoService.translate('summary.grid.laborQuantity'),
      allowFiltering: true,
      customCellTemplate: {
        templateName: 'summaryPricePerUnitTemplate',
        component: SummaryPricePerUnitCellTemplateComponent,
      },
      calculateCellValue: (data) => {
        return data.isDesignation ? 1 : data.laborQuantity;
      },
    });
  }

  get priceTotal(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'priceTotal',
      caption: `${this.translocoService.translate('summary.grid.totalPrice')} (${this.currencySymbol})`,
      cellTemplate: 'precisionTwoCell',
      allowFiltering: true,
      calculateCellValue: (data) => {
        return data.isDesignation && !this.isEditableDesignation(data) ? null : data.priceTotal;
      },
    });
  }

  get laborTotal(): MEPColumnOptions {
    return createColumnOptions({
      alignment: 'right',
      dataField: 'laborTotal',
      caption: `${this.translocoService.translate('summary.grid.totalLabor')} (${this.translocoService.translate(
        'summary.grid.hrs'
      )})`,
      customCellTemplate: {
        templateName: 'mepTotalLaborHoursCell',
        component: TotalLaborHoursCellTemplateComponent,
      },
      allowFiltering: true,
    });
  }

  get priceCode(): MEPColumnOptions {
    const isUkRegion = this.contentViewType === ContentViewType.UK;
    const fieldName = isUkRegion ? 'tsi' : 'upc';

    return createColumnOptions({
      dataField: `componentProperties.${fieldName}`,
      caption: this.translocoService.translate(`${featureScopeName}.grid.priceCode`),
      allowEditing: false,
      allowGrouping: false,
      allowFiltering: true,
      calculateCellValue: (rowData) => rowData.componentProperties?.[fieldName] ?? null,
    });
  }

  localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });

  private getDiscountMultiplierFromNetPrice(netPrice: number, unitPrice: number | null | undefined): number {
    if (!unitPrice || unitPrice <= 0) {
      return 1;
    }

    return Math.floor((netPrice / unitPrice) * 1000) / 1000;
  }

  private getMaxNetPrice(unitPrice: number | null | undefined): number {
    return Math.max((unitPrice ?? 0) * 10, 0);
  }

  private validateNetPriceWithinDiscountMultiplierRange(event: ValidationCallbackData): boolean {
    if (event.value == null || (event.data?.isDesignation && !this.isEditableDesignation(event.data))) {
      return true;
    }

    const maxNetPrice = this.getMaxNetPrice(event.data?.unitPrice);
    event.rule.message = this.translocoService.translate('summary.netPriceDiscountMultiplierRange', {
      maxNetPrice: this.localizeNumber(maxNetPrice, 2, 2),
    });

    return event.value <= maxNetPrice;
  }

  formatWbsField(defaultTreeName: string) {
    return defaultTreeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }

  private isEditableDesignation = (data) => {
    return this.isDesignationsEditPriceLaborEnabled() && data.assemblyType === AssemblyType.Count;
  };

  ngOnDestroy(): void {
    this.isAlive = false;
  }
}
