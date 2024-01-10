import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { Injectable } from '@angular/core';
import { PriceFileProcessingDateCellTemplateComponent } from '../templates/price-file-processing-date-cell-template.component';
import { PriceFileProcessingHeaderCustomCellTemplateComponent } from '../templates/price-file-processing-header-custom-cell-template';
import { PriceFileProcessingCustomCellTemplateComponent } from '../templates/price-file-processing-custom-cell-template.component';
import { ProcessedItemsTemplateComponent } from '../templates/processed-items-cell-template.component';
import { PriceFileProcessingActionsCellTemplateComponent } from '../templates/price-file-processing-actions-cell-template.component';
import { PriceFileProcessingStatusCellTemplateComponent } from '../templates/price-file-processing-status-cell-template.component';

@Injectable()
export class PriceFileProcessingListGridColumnDefinition {
  private readonly translationBaseSelector = 'priceFileProcessing.priceFileProcessingListGrid';

  constructor(private translocoService: TranslocoService) {}

  get dateProcessed() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.processedOn`),
      dataField: 'dateProcessed',
      dataType: 'date',
      name: 'processedOn',
      minWidth: 190,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'dateTemplate',
        component: PriceFileProcessingDateCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: PriceFileProcessingHeaderCustomCellTemplateComponent,
      },
    });
  }

  get distributorBranch() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.distributorBranch`),
      dataField: 'distributorBranch',
      filterType: 'exclude',
      name: 'distributorBranch',
      minWidth: 190,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: PriceFileProcessingCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: PriceFileProcessingHeaderCustomCellTemplateComponent,
      },
    });
  }

  get fileName() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.fileName`),
      dataField: 'fileName',
      name: 'fileName',
      filterType: 'exclude',
      minWidth: 150,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: PriceFileProcessingCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: PriceFileProcessingHeaderCustomCellTemplateComponent,
      },
    });
  }

  get source() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.source`),
      dataField: 'source',
      name: 'source',
      allowFiltering: true,
      filterType: 'exclude',
      minWidth: 150,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: PriceFileProcessingCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: PriceFileProcessingHeaderCustomCellTemplateComponent,
      },
    });
  }

  get totalItems() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.totalItems`),
      dataField: 'totalItems',
      name: 'totalItems',
      filterType: 'exclude',
      minWidth: 150,
      alignment: 'left',
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'customCellTemplate',
        component: PriceFileProcessingCustomCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: PriceFileProcessingHeaderCustomCellTemplateComponent,
      },
    });
  }

  get processedItems() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.processedItems`),
      dataField: 'processedItems',
      name: 'processedItems',
      filterType: 'exclude',
      minWidth: 120,
      alignment: 'left',
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'ProcessedItemsTemplate',
        component: ProcessedItemsTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: PriceFileProcessingHeaderCustomCellTemplateComponent,
      },
    });
  }

  get status() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.status`),
      dataField: 'status',
      name: 'status',
      filterType: 'exclude',
      minWidth: 150,
      allowHeaderFiltering: true,
      customCellTemplate: {
        templateName: 'statusCellTemplate',
        component: PriceFileProcessingStatusCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: PriceFileProcessingHeaderCustomCellTemplateComponent,
      },
    });
  }

  get hasPriceAlerts() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.action`),
      dataField: 'hasPriceAlerts',
      name: 'action',
      filterType: 'exclude',
      minWidth: 100,
      allowHeaderFiltering: false,
      customCellTemplate: {
        templateName: 'actionsTemplate',
        component: PriceFileProcessingActionsCellTemplateComponent,
      },
      customHeaderCellTemplate: {
        templateName: 'headerCustomCellTemplate',
        component: PriceFileProcessingHeaderCustomCellTemplateComponent,
      },
    });
  }
}
