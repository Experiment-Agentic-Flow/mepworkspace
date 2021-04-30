import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';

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
      columns: this.getGridColumns()
    });
  }

  public getGridOptions() {
    return this.options;
  }

  private getGridColumns() {
    return [
      this.columnDefinitions.name,
      this.columnDefinitions.industry,
      this.columnDefinitions.sortOrder     
    ];
  }
}
