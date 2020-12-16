import { Input, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';

/**
 * Base component to handle common actions across all grid view types
 **/
export abstract class TakeoffGridBaseComponent {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  @Input() currencySymbol: string;
  constructor() {}
}
