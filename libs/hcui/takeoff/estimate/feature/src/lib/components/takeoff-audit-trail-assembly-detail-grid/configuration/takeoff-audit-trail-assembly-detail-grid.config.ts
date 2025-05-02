import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAuditTrailAssemblyDetailGridColumnDefinition } from './takeoff-audit-trail-assembly-detail-grid-column-definition';

@Injectable()
export class TakeoffAuditTrailAssemblyDetailGridConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: TakeoffAuditTrailAssemblyDetailGridColumnDefinition,
  ) {    
      this.options = createGridOptions({
        columns: this.getGridColumns(),
    });
  }

  private getGridColumns() {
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

    return columns;
  }
  
}
