import { Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class PriceRequestListGridColumnDefinition {
  private readonly translationBaseSelector = 'jobAnalysis.jobAnalysisListGrid';

  constructor(private translocoService: TranslocoService) {}

  get job() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowSorting: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.job`),
      columns: [
        this.id,
        this.branch,
        this.requestType,
        this.requested,
        this.contractor,
        this.requestedBy,
        this.priceColumn,
        this.items,
      ],
    });
  }

  get distributorPrice() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      allowSorting: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.distributorPrice`),
      columns: [this.mainItem, this.altOnly, this.noPrice, this.noMatch],
    });
  }

  get id() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.id`),
      dataField: 'id',
      name: 'id',
    });
  }

  get branch() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.branch`),
      dataField: 'branch',
      name: 'branch',
    });
  }

  get requestType() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.requestType`),
      dataField: 'requestType',
      name: 'requestType',
    });
  }

  get requested() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.requested`),
      dataField: 'requested',
      name: 'requested',
    });
  }

  get contractor() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.contractor`),
      dataField: 'contractor',
      name: 'contractor',
    });
  }

  get requestedBy() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.requestedBy`),
      dataField: 'requestedBy',
      name: 'requestedBy',
    });
  }

  get priceColumn() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.priceColumn`),
      dataField: 'priceColumn',
      name: 'priceColumn',
    });
  }

  get items() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.items`),
      dataField: 'items',
      name: 'items',
      alignment: 'right'
    });
  }

  get mainItem() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.mainItem`),
      dataField: 'mainItem',
      name: 'mainItem',
      alignment: 'right'
    });
  }

  get altOnly() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.altOnly`),
      dataField: 'altOnly',
      name: 'altOnly',
      alignment: 'right'
    });
  }

  get noPrice() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.noPrice`),
      dataField: 'noPrice',
      name: 'noPrice',
      alignment: 'right'
    });
  }

  get noMatch() {
    return createColumnOptions({
      allowResizing: true,
      allowReordering: false,
      caption: this.translocoService.translate(`${this.translationBaseSelector}.noMatch`),
      dataField: 'noMatch',
      name: 'noMatch',
      alignment: 'right'
    });
  }
}
