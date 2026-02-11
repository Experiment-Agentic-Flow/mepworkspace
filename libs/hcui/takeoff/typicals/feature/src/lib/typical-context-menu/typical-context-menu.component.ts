import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { TypicalsApi } from '@hcworkspace/hcui/takeoff/typicals/api';
import { TypicalsService } from '@hcworkspace/hcui/takeoff/typicals/data-access';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TypicalSelectionBaseComponent],
})
export class TypicalContextMenuComponent implements OnInit, AfterViewInit {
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
        // Manual change detection required: DevExtreme DataSource.load() executes
        // outside Angular's zone, so changes won't be detected automatically with OnPush
        this.cdr.detectChanges();
      });
    }
  }

  onItemClick(e: number): void {
    this.typicalsApiService.addItemsToTypical(e.toString(), this.itemIdsToAdd);
  }

  onCreateTypicalClick(): void {
    this.createNewTypical.emit();
  }
}
