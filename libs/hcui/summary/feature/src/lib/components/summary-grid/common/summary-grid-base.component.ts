import { ViewChild } from '@angular/core';
import { MEPGridConfig } from '@hcworkspace/hcui/shared/ui';
import { MEPGridComponent } from 'libs/hcui/shared/ui/src/lib/components/mep-grid/mep-grid.component';

/**
 * Base component to handle common actions across all grid view types
 **/
export abstract class SummaryGridBaseComponent {

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent
  
  constructor(protected gridConfig: MEPGridConfig) { }
}
