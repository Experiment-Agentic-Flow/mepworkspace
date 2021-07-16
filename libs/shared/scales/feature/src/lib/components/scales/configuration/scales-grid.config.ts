import { ScalesGridColumnDefinition } from './scales-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root'
})
export class ScalesGridConfig {
  options: MEPGridOptions;
  
  constructor(private columnDefinitions: ScalesGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions()
    });
  }

  public getGridOptions() {
    return this.options;
    }

  private getGridColumns() {
    const {name, screenLength, drawingLength } = this.columnDefinitions;
    return [name, screenLength, drawingLength ];
    
  }
}
