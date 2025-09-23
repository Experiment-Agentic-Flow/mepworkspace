import { StylesOverviewGridColumnDefinition } from './styles-overview-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root',
})
export class StylesOverviewGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: StylesOverviewGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
    this.options.stateStoring.enabled = false;
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name, industries, pointStyle, pointSize, strokeWidth, lineStyle, highlighterColor, highlighterWidth } =
      this.columnDefinitions;
    return [name, industries, pointStyle, pointSize, strokeWidth, lineStyle, highlighterColor, highlighterWidth];
  }
}
