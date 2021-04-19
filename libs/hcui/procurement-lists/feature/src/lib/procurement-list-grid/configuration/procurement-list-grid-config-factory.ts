import { Injectable } from '@angular/core';
import { ContentViewType, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { ProcurementListGridUniversalConfig } from './procurement-list-grid-universal.config';
@Injectable({ providedIn: 'root' })
export class ProcurementListGridConfigFactory {
  constructor(private procurementListGridUniversalConfig: ProcurementListGridUniversalConfig) {}

  getGridOptions = (viewType: ContentViewType): MEPGridOptions => {
    switch (viewType) {
      default:
        return this.procurementListGridUniversalConfig.options;
    }
  };
}
