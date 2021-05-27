import { FavouriteItemsGridColumnDefinition } from './favourite-items-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { createToolbarOptions } from '@hcworkspace/hcui/shared/ui';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root'
})
export class FavouriteItemsGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: FavouriteItemsGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions()
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name, manufacturer, catalogNumber,size,itemType } = this.columnDefinitions;
    
    return [name, manufacturer, catalogNumber,size,itemType];
  }
}
