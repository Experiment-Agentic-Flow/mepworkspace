import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { LayerTemplatesGridColumnDefinition } from './layer-templates.column.definition';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class LayerTemplatesGridConfig {
  options: MEPGridOptions;
  constructor(private columnDefinitions: LayerTemplatesGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
    });
    this.options.selection.mode = 'single';
    this.options.scrolling.showScrollbar = 'onHover';
    this.options.editing.mode = 'cell';
    this.options.keyExpr = 'id';
    this.options.sorting.mode = 'multiple';
    this.options.toolbarOptions.visible = true;
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name, industries, description } = this.columnDefinitions;
    return [name, industries, description];
  }
}
