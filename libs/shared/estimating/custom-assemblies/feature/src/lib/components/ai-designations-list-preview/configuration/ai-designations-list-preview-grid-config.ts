import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AiDesignationsListPreviewGridColumnDefinition } from './ai-designations-list-preview-grid-column-definition';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({ providedIn: 'root' })
export class AiDesignationsListPreviewGridConfig {
  constructor(private columnDefinitions: AiDesignationsListPreviewGridColumnDefinition) {}

  getGridOptions = (): MEPGridOptions => createGridOptions({
    columns: [
      this.columnDefinitions.designationDescription,
    ]
  });
}
