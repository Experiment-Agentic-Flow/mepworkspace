import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './takeoff-audit-trail-typical-detail-grid-column-definition';

@Injectable()
export class TakeoffAuditTrailTypicalDetailGridConfig {
  options: MEPGridOptions;

  constructor(
    private columnDefinitions: TakeoffAuditTrailTypicalDetailGridColumnDefinition,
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
      ...this.columnDefinitions.wbsColumns,
      this.columnDefinitions.drawing,
      this.columnDefinitions.length,
      this.columnDefinitions.count,
    ];

    return columns;
  }
  
}
