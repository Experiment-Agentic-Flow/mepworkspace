import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, inject, Output } from '@angular/core';
import { BaseTypicalComponent } from '../base/base-typical.component';
import { TypicalListComponent } from '../typical-list/typical-list.component';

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
  imports: [CommonModule, TypicalListComponent],
})
export class TypicalContextMenuComponent extends BaseTypicalComponent {
   private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    this.loadTypicals();
  }

  ngAfterViewInit(): void {
    if (this.existingTypicalItems) {
      this.existingTypicalItems.load().then(() => {
        this.cdr.detectChanges();
      });
    }
  }

  /**
   * Handle typical item selection
   */
  onItemClick(e: any): void {
    const result = this.handleItemClick(e.itemData);
    this.onTypicalSelected(result.typicalId, result.itemIds);
  }

  /**
   * Handle "Create Typical" button click
   */
  onCreateTypicalClick(): void {
    this.createNewTypical.emit();
  }
}
