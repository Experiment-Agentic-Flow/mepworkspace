import { computed, inject, Injectable } from '@angular/core';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WbsColumnFactory } from '@hcworkspace/hcui/wbs/feature';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import {
  createColumnOptions,
  createCustomRule,
  createRangeRule,
  MEPColumnOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { DiscountMultiplierCellTemplateComponent, NetPriceCellTemplateComponent } from '@hcworkspace/takeoff/shared/ui';
import { TranslocoService } from '@jsverse/transloco';
import { QuantityColumnFactory } from '@hcworkspace/hcui/takeoff/shared/util';
import { SourceCellTemplateComponent } from '@hcworkspace/hcui/takeoff/shared/ui';
import {
  CountLengthCellTemplateComponent,
  CountLengthEditCellTemplateComponent,
} from '@hcworkspace/hcui/takeoff/shared/ui';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import {
  LaborHoursCellTemplateComponent,
  TotalLaborHoursCellTemplateComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { ValidationCallbackData } from 'devextreme-angular/common';

@Injectable()
export class TakeoffAuditTrailGridColumnDefinition {
  workBreakdownColumns: MEPColumnOptions[] = [];
  drawing: MEPColumnOptions;

  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly drawingsApi = inject(DrawingsApi);
  private readonly quantityColumnFactory = inject(QuantityColumnFactory);
  private readonly wbsColumnFactory = inject(WbsColumnFactory);
  constructor(
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService
  ) {
    this.workBreakdownColumns = this.wbsColumnFactory.createColumns({ allowFiltering: true, allowEditing: true });

    this.drawing = computed(() => {
      return createColumnOptions({
        dataField: 'drawingId',
        calculateDisplayValue: this.drawingCalculateDisplayValue.bind(this),
        caption: this.translocoService.translate('estimateTakeoffFeature.grid.drawing'),
        width: 75,
        allowSorting: false,
        allowFiltering: true,
        lookup: {
          dataSource: this.drawingsApi.allActiveDrawings(),
          valueExpr: 'id',
          displayExpr: function (item) {
            return item.numberText ? `${item.numberText} - ${item.name}` : item.name;
          },
        },
      });
    })();
  }

  source = createColumnOptions({
    dataField: 'catalog',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.source'),
    customCellTemplate: {
      templateName: 'sourceTemplate',
      component: SourceCellTemplateComponent,
    },
    width: 100,
    allowSorting: false,
    allowFiltering: true,
    calculateFilterExpression: this.catalogFilterExpression,
  });

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.catalogueNumber'),
    width: 100,
    allowSorting: false,
    allowFiltering: true,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.itemDescription'),
    width: 300,
    allowSorting: false,
    allowFiltering: true,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.size'),
    width: 50,
    allowSorting: false,
    allowFiltering: true,
  });

  installationType = createColumnOptions({
    dataField: 'componentProperties.installationType',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.installationType'),
    width: 100,
    allowSorting: false,
    allowFiltering: true,
  });

  material = createColumnOptions({
    dataField: 'componentProperties.material',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.material'),
    width: 75,
    allowSorting: false,
    allowFiltering: true,
  });

  color = createColumnOptions({
    dataField: 'componentProperties.color',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.color'),
    width: 75,
    allowSorting: false,
    allowFiltering: true,
  });

  finish = createColumnOptions({
    dataField: 'componentProperties.finish',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.finish'),
    width: 75,
    allowSorting: false,
    allowFiltering: true,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.manufacturer'),
    width: 100,
    allowSorting: false,
    allowFiltering: true,
  });

  length = this.quantityColumnFactory.createQuantityColumn(
    'length',
    {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    {
      templateName: 'countLengthEditCellTemplate',
      component: CountLengthEditCellTemplateComponent,
    }
  );
  count = this.quantityColumnFactory.createQuantityColumn(
    'count',
    {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    {
      templateName: 'countLengthEditCellTemplate',
      component: CountLengthEditCellTemplateComponent,
    }
  );

  quantityCountLength = this.quantityColumnFactory.createQuantityColumnGroup(this.length, this.count);

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    allowFiltering: true,
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    width: 50,
    allowSorting: false,
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.discountMultiplier'),
    customCellTemplate: {
      templateName: 'discountMultiplierTemplate',
      component: DiscountMultiplierCellTemplateComponent,
    },
    allowEditing: true,
    editorOptions: { format: '#0.000', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.0,
        max: 10.0,
        message: this.translocoService.translate('estimateTakeoffFeature.discountMultiplierGreater'),
      }),
    ],
    width: 75,
    allowFiltering: true,
    allowSorting: false,
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    customizeText: (cellInfo: { value: number }) => this.localizeNumber(cellInfo.value, 2, 2),
    customCellTemplate: {
      templateName: 'netPriceCellTemplate',
      component: NetPriceCellTemplateComponent,
    },
    allowEditing: true,
    editorOptions: { format: '#0.00', step: 0 },
    validationRules: [
      createRangeRule({
        min: 0.0,
        message: this.translocoService.translate('estimateTakeoffFeature.netPrice'),
      }),
      createCustomRule({
        message: this.translocoService.translate('estimateTakeoffFeature.netPriceDiscountMultiplierRange'),
        reevaluate: true,
        validationCallback: this.validateNetPriceWithinDiscountMultiplierRange.bind(this),
      }),
    ],
    setCellValue: (newData, value, currentRowData) => {
      newData.netPrice = value;
      newData.discountMultiplier = this.getDiscountMultiplierFromNetPrice(value, currentRowData?.unitPrice);
    },
    width: 50,
    allowSorting: false,
    allowFiltering: true,
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('estimateTakeoffFeature.grid.labor')} (${this.translocoService.translate(
      'estimateTakeoffFeature.grid.hrs'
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
        message: this.translocoService.translate('estimateTakeoffFeature.laborGreater'),
      }),
    ],
    width: 50,
    allowSorting: false,
    allowFiltering: true,
  });

  priceUnit = createColumnOptions({
    dataField: 'priceQuantity',
    alignment: 'right',
    allowEditing: false,
    width: 50,
    allowSorting: false,
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.priceQuantity'),
  });

  laborUnit = createColumnOptions({
    dataField: 'laborQuantity',
    alignment: 'right',
    allowEditing: false,
    width: 50,
    allowSorting: false,
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.laborQuantity'),
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    width: 50,
    allowSorting: false,
    allowFiltering: true,
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('estimateTakeoffFeature.grid.totalLabor')} (${this.translocoService.translate(
      'estimateTakeoffFeature.grid.hrs'
    )})`,
    customCellTemplate: {
      templateName: 'mepTotalLaborHoursCell',
      component: TotalLaborHoursCellTemplateComponent,
    },
    width: 50,
    allowSorting: false,
    allowFiltering: true,
  });

  createdDate = createColumnOptions({
    caption: 'Created Date',
    dataField: 'metadata.createdDate',
    width: 50,
    allowSorting: true,
    visible: false,
    sortOrder: 'desc',
    sortIndex: 0,
  });

  origin = createColumnOptions({
    dataField: 'origin',
    caption: this.translocoService.translate('estimateTakeoffFeature.grid.origin'),
    width: 75,
    allowSorting: false,
    allowFiltering: true,
    calculateFilterExpression: this.originFilterExpression,
  });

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
    if (event.value == null) {
      return true;
    }

    const maxNetPrice = this.getMaxNetPrice(event.data?.unitPrice);
    event.rule.message = this.translocoService.translate('estimateTakeoffFeature.netPriceDiscountMultiplierRange', {
      maxNetPrice: this.localizeNumber(maxNetPrice, 2, 2),
    });

    return event.value <= maxNetPrice;
  }

  validateAssemblyQuantity(eventArg) {
    if (eventArg.data.isAssembly && eventArg.value === 0 && !eventArg.data.assemblyType) {
      return false;
    }
    return true;
  }

  catalogFilterExpression(value) {
    if (value === Catalog.CustomAssembly || value === Catalog.Custom) {
      return [['Catalog', '=', Catalog.Custom], 'and', ['IsAssembly', '=', value === Catalog.CustomAssembly]];
    } else if (value === Catalog.AssemblyLibrary || value === AssemblyCategory.Designation) {
      return [
        ['Catalog', '=', Catalog.AssemblyLibrary],
        'and',
        ['AssemblyCategory', value === AssemblyCategory.Designation ? '=' : '<>', AssemblyCategory.Designation],
      ];
    } else if (value === Catalog.Luckins) {
      return [['Catalog', '=', Catalog.Luckins], 'or', ['Catalog', '=', Catalog.TopazComponent]];
    } else if (value === Catalog.TopazNaElectrical) {
      return [['Catalog', '=', Catalog.TopazNaElectrical], 'or', ['Catalog', '=', Catalog.TopazComponent]];
    } else {
      return ['Catalog', '=', value];
    }
  }

  originFilterExpression(value) {
    return value === Origin.Manual
      ? [['Origin', '=', Origin.Manual], 'or', ['Origin', '=', null]]
      : ['Origin', '=', value];
  }

  drawingCalculateDisplayValue(lineItem) {
    const drawing: Drawing = this.drawingsApi.allActiveDrawings().find((drawing) => drawing.id === lineItem.drawingId);
    return lineItem.origin === Origin.Model3D
      ? this.hcuiEstimatesApi
          .selectedEstimatePhysicalDrawings()
          .find((physicalDrawing) => physicalDrawing.id === lineItem.drawingId)?.name
      : drawing == null
        ? this.translocoService.translate('estimateTakeoffFeature.grid.noDrawing')
        : drawing.numberText
          ? `${drawing.numberText} - ${drawing.name}`
          : drawing.name;
  }
}
