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
      toolbarOptions: createToolbarOptions({
        items: [
          {
            location: "after", 
            template: "deleteAction",
          },
          {
            location: "after", 
            template: "editAction"
          },
          {
            location: "after", 
            template: "createAction",
            text: "Create List"
          }
        ],
        visible: false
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
