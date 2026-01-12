import { Directive, EventEmitter, Input, Output, inject } from '@angular/core';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import DataSource from 'devextreme/data/data_source';

/**
 * Base class for components that work with typical lists.
 * Provides shared data loading and event handling logic.
 */
@Directive()
export abstract class BaseTypicalComponent {
  /**
   * IDs of grid items to add to the selected typical
   */
  @Input() itemIdsToAdd: string[] = [];

  /**
   * Emitted when "Create New Typical" is clicked
   */
  @Output() createNewTypical = new EventEmitter<void>();

  /**
   * DataSource for existing typical items
   */
  existingTypicalItems?: DataSource;

  protected typicalsService = inject(TypicalsService);
  protected typicalsApiService = inject(TypicalsApi);

  /**
   * Load typicals data into the DataSource
   */
  protected loadTypicals(): void {
    this.existingTypicalItems = this.typicalsService.getDataSourceConfiguration(
      this.existingTypicalItems
    );
  }

  /**
   * Transform item click event data into a consistent format
   */
  protected handleItemClick(itemData: any): { typicalId: string; itemIds: string[] } {
    return {
      typicalId: itemData.id.toString(),
      itemIds: this.itemIdsToAdd,
    };
  }

  protected onTypicalSelected(typicalId: string, itemIds: string[]): void {
    this.typicalsApiService.addItemsToTypical(typicalId, itemIds);
  }
}
