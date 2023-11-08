import { Injectable } from '@angular/core';
import { MEPGridOptions, createGridOptions, createToolbarOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ContentListGridColumnDefinition } from './content-list-grid-column-definition';

@Injectable({
  providedIn: 'root',
})
export class ContentListGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: ContentListGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name } = this.columnDefinitions;
    return [name];
  }
}

