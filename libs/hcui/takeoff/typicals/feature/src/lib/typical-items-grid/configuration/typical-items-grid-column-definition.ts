import { inject, Injectable, OnDestroy } from '@angular/core';
import { AssemblyCategory, Catalog } from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { Subject, takeUntil } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { SourceCellTemplateComponent } from '@hcworkspace/hcui/takeoff/shared/ui';
import { WbsColumnFactory } from '@hcworkspace/hcui/wbs/feature';
import { getSourceKey, QuantityColumnFactory } from '@hcworkspace/hcui/takeoff/shared/util';
import {
  CountLengthCellTemplateComponent,
  DiscountMultiplierCellTemplateComponent,
} from '@hcworkspace/hcui/takeoff/shared/ui';

@Injectable()
export class TypicalItemsGridColumnDefinition implements OnDestroy {
  wbsColumnFactory = inject(WbsColumnFactory);
  isAlive = true;
  wbsColumns: MEPColumnOptions[] = [];

  drawings: Drawing[];
  physicalDrawings: PhysicalDrawing[];
  private readonly unsubscribe$ = new Subject<void>();
  private readonly quantityColumnFactory = inject(QuantityColumnFactory);
  private readonly featureFlagsApi = inject(FeatureFlagsApi);

  constructor(
    private translocoService: TranslocoService,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private drawingsApi: DrawingsApi
  ) {
    this.wbsColumns = this.wbsColumnFactory.createColumns({ allowEditing: false, allowFiltering: false });

    this.drawingsApi.allActiveDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((allActiveDrawings: Drawing[]) => (this.drawings = allActiveDrawings));

    this.hcuiEstimatesApi.selectedEstimatePhysicalDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((physicalDrawings) => (this.physicalDrawings = physicalDrawings));
  }

  catalogNumber = createColumnOptions({
    dataField: 'catalogNumber',
    caption: this.translocoService.translate('typicals.typicalItems.grid.catalogueNumber'),
    allowSorting: false,
  });

  itemDescription = createColumnOptions({
    dataField: 'itemDescription',
    caption: this.translocoService.translate('typicals.typicalItems.grid.itemDescription'),
    width: 300,
    allowSorting: false,
  });

  size = createColumnOptions({
    dataField: 'sizeString',
    caption: this.translocoService.translate('typicals.typicalItems.grid.size'),
    allowSorting: false,
  });

  installationType = createColumnOptions({
    dataField: 'componentProperties.installationType',
    caption: this.translocoService.translate('typicals.typicalItems.grid.installationType'),
    allowSorting: false,
  });

  manufacturer = createColumnOptions({
    dataField: 'manufacturer',
    caption: this.translocoService.translate('typicals.typicalItems.grid.manufacturer'),
    allowSorting: false,
  });

  material = createColumnOptions({
    dataField: 'componentProperties.material',
    caption: this.translocoService.translate('typicals.typicalItems.grid.material'),
    allowSorting: false,
  });

  color = createColumnOptions({
    dataField: 'componentProperties.color',
    caption: this.translocoService.translate('typicals.typicalItems.grid.color'),
    allowSorting: false,
  });

  finish = createColumnOptions({
    dataField: 'componentProperties.finish',
    caption: this.translocoService.translate('typicals.typicalItems.grid.finish'),
    allowSorting: false,
  });

  length = this.quantityColumnFactory.createQuantityColumn(
    'length',
    {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    undefined,
    false
  );

  count = this.quantityColumnFactory.createQuantityColumn(
    'count',
    {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    undefined,
    false
  );

  quantityCountLength = this.quantityColumnFactory.createQuantityColumnGroup(this.length, this.count);

  price = createColumnOptions({
    alignment: 'right',
    dataField: 'unitPrice',
    caption: this.translocoService.translate('typicals.typicalItems.grid.price'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
  });

  discountMultiplier = createColumnOptions({
    alignment: 'right',
    dataField: 'discountMultiplier',
    caption: this.translocoService.translate('typicals.typicalItems.grid.discountMultiplier'),
    customCellTemplate: {
      templateName: 'discountMultiplierTemplate',
      component: DiscountMultiplierCellTemplateComponent,
    },
    allowSorting: false,
  });

  netPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'netPrice',
    caption: this.translocoService.translate('typicals.typicalItems.grid.netPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
  });

  labor = createColumnOptions({
    alignment: 'right',
    dataField: 'labor',
    caption: `${this.translocoService.translate('typicals.typicalItems.grid.labor')} (${this.translocoService.translate(
      'typicals.typicalItems.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowSorting: false,
  });

  priceUnit = createColumnOptions({
    dataField: 'priceQuantity',
    alignment: 'right',
    allowEditing: false,
    caption: this.translocoService.translate('typicals.typicalItems.grid.priceQuantity'),
  });

  laborUnit = createColumnOptions({
    dataField: 'laborQuantity',
    alignment: 'right',
    allowEditing: false,
    caption: this.translocoService.translate('typicals.typicalItems.grid.laborQuantity'),
  });

  totalPrice = createColumnOptions({
    alignment: 'right',
    dataField: 'priceTotal',
    caption: this.translocoService.translate('typicals.typicalItems.grid.totalPrice'),
    headerCellTemplate: 'currencyHeaderCell',
    cellTemplate: 'precisionTwoCell',
    allowSorting: false,
  });

  totalLabor = createColumnOptions({
    alignment: 'right',
    dataField: 'laborTotal',
    caption: `${this.translocoService.translate('typicals.typicalItems.grid.totalLabor')} (${this.translocoService.translate(
      'typicals.typicalItems.grid.hrs'
    )})`,
    cellTemplate: 'precisionThreeCell',
    allowSorting: false,
  });

  drawing = createColumnOptions({
    dataField: 'drawingId',
    calculateDisplayValue: this.drawingCalculateDisplayValue.bind(this),
    caption: this.translocoService.translate('typicals.typicalItems.grid.drawing'),
    allowSorting: true,
  });

  origin = createColumnOptions({
    dataField: 'origin',
    caption: this.translocoService.translate('typicals.typicalItems.grid.origin'),
    allowSorting: true,
  });

  source = createColumnOptions({
    dataField: 'catalog',
    caption: this.translocoService.translate('typicals.typicalItems.grid.source'),
    customCellTemplate: {
      templateName: 'sourceTemplate',
      component: SourceCellTemplateComponent,
    },
    allowSorting: false,
    calculateCellValue: (lineItem: EstimateLineItem) => getSourceKey(lineItem, this.featureFlagsApi.isUkLicense()),
  });

  drawingCalculateDisplayValue(lineItem) {
    const drawing: Drawing = this.drawings.find((drawing) => drawing.id === lineItem.drawingId);
    return lineItem.origin === Origin.Model3D
      ? this.physicalDrawings.find((physicalDrawing) => physicalDrawing.id === lineItem.drawingId)?.name
      : drawing == null
        ? this.translocoService.translate('typicals.typicalItems.grid.noDrawing')
        : drawing.name;
  }

  ngOnDestroy(): void {
    this.isAlive = false;
    this.unsubscribe$.next();
  }
}
