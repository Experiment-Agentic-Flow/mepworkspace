import { FavouritesGridColumnDefinition } from './favourites-grid-column-definition';
import { Injectable } from '@angular/core';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { createToolbarOptions } from 'libs/hcui/shared/ui/src/lib/components/mep-grid/options/toolbar-options';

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
      toolbar: createToolbarOptions({
        showCreate: true,
        showDelete: true,
        showEdit: true,
        createButtonText: "test",
        visible: true
      })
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
