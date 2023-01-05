import { Injectable } from "@angular/core";
import { ContractorsListGridColumnDefinition } from './contractors-list-grid-column-definition';
import { MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from "@ngneat/transloco";

@Injectable()
export class ContractorsListGridConfig {
  constructor(
    public translocoService: TranslocoService,
    public columnDefinitions: ContractorsListGridColumnDefinition
    ) { }

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: this.getGridColumns()
    });

  private getGridColumns() {
    return [
      this.columnDefinitions.supplier,
      this.columnDefinitions.contractor,
      this.columnDefinitions.relationship,
      this.columnDefinitions.actionHeader
    ];
  }
}
