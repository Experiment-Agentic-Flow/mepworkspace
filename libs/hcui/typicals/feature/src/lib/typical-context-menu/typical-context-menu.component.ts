import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import DataSource from 'devextreme/data/data_source';
import { TypicalSelectionBaseComponent } from '../typical-selection-base/typical-selection-base.component';

/**
 * Typical selection component for context menus.
 * Provides UI for adding items to existing typicals or creating new ones.
 * Designed to be dynamically loaded into context menu items.
 */
@Component({
  selector: 'mep-typical-context-menu',
  templateUrl: './typical-context-menu.component.html',
  styleUrls: ['./typical-context-menu.component.scss'],
  standalone: true,
  imports: [CommonModule, TypicalSelectionBaseComponent],
})
export class TypicalContextMenuComponent{
  private cdr = inject(ChangeDetectorRef);
  private typicalsService = inject(TypicalsService);
  private typicalsApiService = inject(TypicalsApi);

  @Input() itemIdsToAdd: string[] = [];
  @Output() createNewTypical = new EventEmitter<void>();
  existingTypicalItems?: DataSource;

  ngOnInit(): void {
    this.existingTypicalItems = this.typicalsService.getDataSourceConfiguration(this.existingTypicalItems);
  }

  ngAfterViewInit(): void {
    if (this.existingTypicalItems) {
      this.existingTypicalItems.load().then(() => {
        this.cdr.detectChanges();
      });
    }
  }

  onItemClick(e: any): void {
    this.typicalsApiService.addItemsToTypical(e.itemData.id.toString(), this.itemIdsToAdd);
  }

  onCreateTypicalClick(): void {
    this.createNewTypical.emit();
  }
}
