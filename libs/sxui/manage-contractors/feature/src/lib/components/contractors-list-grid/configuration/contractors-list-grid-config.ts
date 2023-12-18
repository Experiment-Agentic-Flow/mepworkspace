import { Injectable } from '@angular/core';
import { ContractorsListGridColumnDefinition } from './contractors-list-grid-column-definition';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';


@Injectable()
export class ContractorsListGridConfig {
  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: ContractorsListGridColumnDefinition
  ) {}


  private allowedPageSizes: number[] = [25, 50, 100];


  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns(),
      paging: this.getPagingConfig(),
      pager: this.getPagerConfig(),
    });


  private getGridColumns() {
    return [this.columnDefinitions.supplier, this.columnDefinitions.contractor, this.columnDefinitions.relationship];
  }


  private getPagingConfig() {
    return {
      enabled: true,
      pageIndex: 0,
      pageSize: this.allowedPageSizes[0],
    };
  }


  private getPagerConfig() {
    return {
      allowedPageSizes: this.allowedPageSizes,
      showPageSizeSelector: true,
      visible: true,
    };
  }
}