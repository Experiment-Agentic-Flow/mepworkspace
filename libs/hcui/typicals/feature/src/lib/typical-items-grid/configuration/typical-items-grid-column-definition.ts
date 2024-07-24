import { Injectable, OnDestroy } from '@angular/core';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { filter, Subject, takeUntil, takeWhile } from 'rxjs';
import { CountLengthCellTemplateComponent } from '../templates/count-length-cell-template/count-length-cell-template.component';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Origin } from '@hcworkspace/takeoff/estimate/model';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { WbsAuditTrailExtendedCellTemplateComponent } from '@hcworkspace/hcui/wbs/feature';
import { SourceCellTemplateComponent } from '@hcworkspace/takeoff/estimate/feature';
import { DiscountMultiplierCellTemplateComponent } from '@hcworkspace/takeoff/estimate/ui';

@Injectable()
export class TypicalItemsGridColumnDefinition implements OnDestroy {
  isAlive = true;
  workBreakdownExtendedColumns: MEPColumnOptions[] = [];

  drawings: Drawing[];
  selectedEstimatePhysicalDrawings: PhysicalDrawing[];
  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private translocoService: TranslocoService,
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private drawingsApi: DrawingsApi
  ) {
    this.hcuiEstimatesApi.estimateWbsTreeList$
      .pipe(
        filter((wbsTrees) => wbsTrees && wbsTrees.length > 0),
        takeWhile(() => this.isAlive)
      )
      .subscribe((wbsTrees) => {
        this.workBreakdownExtendedColumns = wbsTrees.map((tree) => {
          return createColumnOptions({
            dataField: this.formatWbsField(tree.name),
            caption: this.translocoService.translate('workBreakdownStructure.treeNames.' + tree.name),
            customCellTemplate: {
              templateName: 'wbsAuditTrailExtendedCellTemplate',
              component: WbsAuditTrailExtendedCellTemplateComponent,
            },
            allowEditing: false,
            minWidth: 100,
          });
        });
      });

    this.drawingsApi.allActiveDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((allActiveDrawings: Drawing[]) => (this.drawings = allActiveDrawings));

    this.hcuiEstimatesApi.selectedEstimatePhysicalDrawings$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(
        (selectedEstimatePhysicalDrawings) => (this.selectedEstimatePhysicalDrawings = selectedEstimatePhysicalDrawings)
      );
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

  length = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('typicals.typicalItems.grid.length'),
    dataField: 'length',
    name: 'length',
    width: 95,
    customCellTemplate: {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    allowEditing: false,
    allowSorting: false,
    showInColumnChooser: false,
  });

  count = createColumnOptions({
    alignment: 'right',
    caption: this.translocoService.translate('typicals.typicalItems.grid.count'),
    dataField: 'count',
    name: 'count',
    width: 95,
    customCellTemplate: {
      templateName: 'countLengthTemplate',
      component: CountLengthCellTemplateComponent,
    },
    allowEditing: false,
    allowSorting: false,
    showInColumnChooser: false,
  });

  quantityCountLength = createColumnOptions({
    alignment: 'center',
    dataField: undefined,
    name: 'countlength',
    isBand: true,
    caption: this.translocoService.translate('typicals.typicalItems.grid.quantity'),
    columns: [this.length, this.count],
    allowEditing: true,
    allowSorting: false,
  });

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
  });

  //returns the WorkBreakdown field with first letter lowercase: workBreakdownx
  formatWbsField(defaultTreeName: string) {
    return defaultTreeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }

  drawingCalculateDisplayValue(lineItem) {
    const drawing: Drawing = this.drawings.find((drawing) => drawing.id === lineItem.drawingId);
    return lineItem.origin === Origin.Model3D
      ? this.selectedEstimatePhysicalDrawings.find((physicalDrawing) => physicalDrawing.id === lineItem.drawingId)?.name
      : drawing == null
        ? this.translocoService.translate('typicals.typicalItems.grid.noDrawing')
        : drawing.name;
  }

  ngOnDestroy(): void {
    this.isAlive = false;
    this.unsubscribe$.next();
  }
}
