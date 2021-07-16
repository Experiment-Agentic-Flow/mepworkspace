import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

/**
 * Wrapper class to inject the underlying grid view configuration
 **/
@Injectable({
  providedIn: 'root'
})
export class FavouritesGridConfig {
  options: MEPGridOptions;

  constructor(private columnDefinitions: FavouritesGridColumnDefinition) {
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions()
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    const { name, industry, sortOrder } = this.columnDefinitions;
    return [name, industry, sortOrder];
    
  }
}
