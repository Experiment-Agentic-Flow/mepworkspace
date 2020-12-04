import { ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';

/**
 * Base component to handle common actions across all grid view types
 **/
export abstract class SummaryGridBaseComponent {

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent
  
  constructor(protected gridOptions: MEPGridOptions) { }
}
