import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { UrlCellTemplateComponent } from '../templates/url-cell-template.component';
import { DateTimeCellTemplateComponent } from '../templates/date-time-cell-template.component';
import { BadgeCellTemplateComponent } from '../templates/badge-cell-template.component';

@Injectable()
export class IntegratedDistributorsGridColumnDefinition {
  private readonly translationBaseSelector = 'integratedDistributors.grid';

  constructor(private translocoService: TranslocoService) {}

  get companyName() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.companyName`),
      dataField: 'companyName',
      name: 'companyName',
      minWidth: 300,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get parentCompanyName() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.parentCompanyName`),
      dataField: 'parentCompanyName',
      name: 'parentCompanyName',
      minWidth: 300,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get companyId() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.companyId`),
      dataField: 'companyId',
      name: 'companyId',
      minWidth: 120,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get parentCompanyId() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.parentCompanyId`),
      dataField: 'parentCompanyId',
      name: 'parentCompanyId',
      minWidth: 120,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get isIntegratedForPricing() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.isIntegratedForPricing`),
      dataField: 'isIntegratedForPricing',
      name: 'isIntegratedForPricing',
      minWidth: 170,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'badgeCellTemplate',
        component: BadgeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get isIntegratedForProcurement() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.isIntegratedForProcurement`),
      dataField: 'isIntegratedForProcurement',
      name: 'isIntegratedForProcurement',
      minWidth: 170,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'badgeCellTemplate',
        component: BadgeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get itemConfigurationLastProcessedDateTimeUtc() {
    return createColumnOptions({
      caption: this.translocoService.translate(
        `${this.translationBaseSelector}.itemConfigurationLastProcessedDateTimeUtc`
      ),
      dataField: 'itemConfigurationLastProcessedDateTimeUtc',
      name: 'itemConfigurationLastProcessedDateTimeUtc',
      minWidth: 150,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'dateTimeCellTemplate',
        component: DateTimeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get directConnectUrl() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.directConnectUrl`),
      dataField: 'directConnectUrl',
      name: 'directConnectUrl',
      minWidth: 200,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'urlCellTemplate',
        component: UrlCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get directConnectCheckDistributorItems() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.directConnectCheckDistributorItems`),
      dataField: 'directConnectCheckDistributorItems',
      name: 'directConnectCheckDistributorItems',
      minWidth: 180,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'badgeCellTemplate',
        component: BadgeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get directConnectEnabled() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.directConnectEnabled`),
      dataField: 'directConnectEnabled',
      name: 'directConnectEnabled',
      minWidth: 180,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'badgeCellTemplate',
        component: BadgeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get directConnectUseBoomi() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.directConnectUseBoomi`),
      dataField: 'directConnectUseBoomi',
      name: 'directConnectUseBoomi',
      minWidth: 180,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'badgeCellTemplate',
        component: BadgeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get directConnectMethod() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.directConnectMethod`),
      dataField: 'directConnectMethod',
      name: 'directConnectMethod',
      minWidth: 180,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get directConnectUseParentProfile() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.directConnectUseParentProfile`),
      dataField: 'directConnectUseParentProfile',
      name: 'directConnectUseParentProfile',
      minWidth: 180,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'badgeCellTemplate',
        component: BadgeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get directConnectRelationshipsCount() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.directConnectRelationshipsCount`),
      dataField: 'directConnectRelationshipsCount',
      name: 'directConnectRelationshipsCount',
      minWidth: 180,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get priceFileRelationshipsCount() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.priceFileRelationshipsCount`),
      dataField: 'priceFileRelationshipsCount',
      name: 'priceFileRelationshipsCount',
      minWidth: 180,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      trueText: '1',
    });
  }

  get checkParentDuringSXItemMatch() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.checkParentDuringSXItemMatch`),
      dataField: 'checkParentDuringSXItemMatch',
      name: 'checkParentDuringSXItemMatch',
      minWidth: 150,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'badgeCellTemplate',
        component: BadgeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get sxProEnabled() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.sxProEnabled`),
      dataField: 'sxProEnabled',
      name: 'sxProEnabled',
      minWidth: 150,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'badgeCellTemplate',
        component: BadgeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  get transactionalBillingEnabled() {
    return createColumnOptions({
      caption: this.translocoService.translate(`${this.translationBaseSelector}.transactionalBillingEnabled`),
      dataField: 'transactionalBillingEnabled',
      name: 'transactionalBillingEnabled',
      minWidth: 150,
      visible: true,
      allowSorting: true,
      allowResizing: true,
      allowFiltering: false,
      allowReordering: true,
      allowEditing: false,
      allowGrouping: false,
      showInColumnChooser: true,
      allowHiding: true,
      customCellTemplate: {
        templateName: 'badgeCellTemplate',
        component: BadgeCellTemplateComponent,
      },
      trueText: '1',
    });
  }

  getGridColumns() {
    return [
      this.companyName,
      this.parentCompanyName,
      this.companyId,
      this.parentCompanyId,
      this.isIntegratedForPricing,
      this.isIntegratedForProcurement,
      this.itemConfigurationLastProcessedDateTimeUtc,
      this.directConnectUrl,
      this.directConnectCheckDistributorItems,
      this.directConnectEnabled,
      this.directConnectUseBoomi,
      this.directConnectMethod,
      this.directConnectUseParentProfile,
      this.directConnectRelationshipsCount,
      this.priceFileRelationshipsCount,
      this.checkParentDuringSXItemMatch,
      this.sxProEnabled,
      this.transactionalBillingEnabled,
    ];
  }
}
