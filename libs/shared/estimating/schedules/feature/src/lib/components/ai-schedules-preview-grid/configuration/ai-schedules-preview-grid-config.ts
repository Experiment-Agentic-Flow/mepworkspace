import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AiSchedulesPreviewGridColumnDefinition } from './ai-schedules-preview-grid-column-definition';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({ providedIn: 'root' })
export class AiSchedulesPreviewGridConfig {
  constructor(private columnDefinitions: AiSchedulesPreviewGridColumnDefinition) {}

  getGridOptions = (): MEPGridOptions =>
    createGridOptions({
      columns: [
        this.columnDefinitions.designationKey,
        this.columnDefinitions.designationDescription
      ],
    });
}
