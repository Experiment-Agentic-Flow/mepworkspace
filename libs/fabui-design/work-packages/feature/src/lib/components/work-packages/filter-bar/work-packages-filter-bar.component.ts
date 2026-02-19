import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcButtonGroupComponent,
  ModusWcIconComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { ViewMode } from '../work-packages.component';

@Component({
  selector: 'fabui-work-packages-filter-bar',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcButtonGroupComponent, ModusWcIconComponent, ModusWcTextInputComponent],
  templateUrl: './work-packages-filter-bar.component.html',
  styleUrls: ['./work-packages-filter-bar.component.scss'],
})
export class WorkPackagesFilterBarComponent {
  @Input() viewMode: ViewMode = 'table';
  @Input() searchTerm = '';
  @Input() selectedCount = 0;
  @Input() selectedDraftCount = 0;
  @Input() selectedReleasableCount = 0;
  @Input() selectedReleasedCount = 0;
  @Input() currentCount = 0;
  @Input() totalCount = 0;

  @Output() viewModeChange = new EventEmitter<ViewMode>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() releaseToShop = new EventEmitter<void>();
  @Output() unreleaseFromShop = new EventEmitter<void>();
  @Output() putOnHold = new EventEmitter<void>();
  @Output() clearSelection = new EventEmitter<void>();

  onViewModeClick(mode: ViewMode): void {
    this.viewModeChange.emit(mode);
  }

  onSearchInput(event: CustomEvent | Event): void {
    const value = (event as CustomEvent).detail?.value ?? (event.target as HTMLInputElement)?.value ?? '';
    this.searchChange.emit(value);
  }

  onReleaseToShop(): void {
    this.releaseToShop.emit();
  }

  onUnreleaseFromShop(): void {
    this.unreleaseFromShop.emit();
  }

  onPutOnHold(): void {
    this.putOnHold.emit();
  }

  onClearSelection(): void {
    this.clearSelection.emit();
  }
}
