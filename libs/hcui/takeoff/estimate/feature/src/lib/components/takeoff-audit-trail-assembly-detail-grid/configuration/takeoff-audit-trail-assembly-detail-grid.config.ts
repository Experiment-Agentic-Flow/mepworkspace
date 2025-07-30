import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './takeoff-audit-trail-assembly-detail-grid-column-definition';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

@Injectable()
export class TakeoffAuditTrailAssemblyDetailGridConfig {

  constructor(
    private columnDefinitions: TakeoffAuditTrailAssemblyDetailGridColumnDefinition,
  ) {}

  getGridOptions = (assemblyCategory: string): MEPGridOptions => {
      return createGridOptions({
        columns: this.getGridColumns(assemblyCategory),
      });
  }

  private getGridColumns(assemblyCategory: string) {
    const columns = [
      this.columnDefinitions.catalogNumber,
      this.columnDefinitions.itemDescription,
      this.columnDefinitions.size,
      this.columnDefinitions.installationType,
      this.columnDefinitions.manufacturer,
      this.columnDefinitions.material,
      this.columnDefinitions.color,
      this.columnDefinitions.finish,
      this.columnDefinitions.length,
      this.columnDefinitions.count,
      this.columnDefinitions.source
    ];

    if (assemblyCategory === AssemblyCategory.Designation) {
      return [this.columnDefinitions.quotedItem, ...columns];
    }

    return columns;
  }

}
