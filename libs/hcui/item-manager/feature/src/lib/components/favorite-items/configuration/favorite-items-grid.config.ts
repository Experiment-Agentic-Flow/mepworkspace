import { FavoriteItemsGridColumnDefinition } from './favorite-items-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { createToolbarOptions } from '@hcworkspace/hcui/shared/ui';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root'
})
export class FavoriteItemsGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: FavoriteItemsGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions()
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { catalogNumber,itemDescription, size, itemType,manufacturer ,itemSource,sortOrder } = this.columnDefinitions;
    
    return [catalogNumber,itemDescription, size, itemType,manufacturer ,itemSource,sortOrder];
  }
}
