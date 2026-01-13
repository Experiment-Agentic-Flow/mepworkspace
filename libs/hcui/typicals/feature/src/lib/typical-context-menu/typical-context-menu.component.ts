import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { TypicalSelectionBaseDirective } from '../base/typical-selection-base-directive.component';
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
export class TypicalContextMenuComponent extends TypicalSelectionBaseDirective {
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

  onItemClick(e: any): void {
    const result = this.handleItemClick(e.itemData);
    this.onTypicalSelected(result.typicalId, result.itemIds);
  }

  onCreateTypicalClick(): void {
    this.createNewTypical.emit();
  }
}
