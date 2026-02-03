import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule } from 'devextreme-angular';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { ModusWcButton, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'fabui-side-panel',
  standalone: true,
  imports: [
    CommonModule,
    DxDataGridModule,
    ModusWcButton,
    ModusWcProgress,
    TranslocoModule
  ],
  templateUrl: './side-panel.component.html',
  styleUrls: ['./side-panel.component.scss'],
})
export class SidePanelComponent {
  // Inputs
  @Input() items: BOMItem[] = [];
  @Input() loading = false;
  @Input() error: string | null = null;

  // Outputs
  @Output() isOpen = new EventEmitter<boolean>();

  // State - Load collapsed state from localStorage on initialization
  toolbarCollapsed = signal<boolean>(
    localStorage.getItem('bom-panel-collapsed') === 'true'
  );

  close(): void {
    this.toolbarCollapsed.set(true);
    this.isOpen.emit(false);
  }

  toggleToolbar(): void {
    const newState = !this.toolbarCollapsed();
    this.toolbarCollapsed.set(newState);
    // Save state to localStorage
    localStorage.setItem('bom-panel-collapsed', String(newState));
    // Emit open state (inverted because collapsed=true means closed)
    this.isOpen.emit(!newState);
  }

  loadBOM(): void {
    // Reload is handled by parent component via facade
    // This method is called from the error state retry button
    this.error = null;
  }

  formatWeight(value: number | undefined): string {
    if (value === undefined || value === null) return '-';
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} lb`;
  }

  formatLength(value: number | undefined): string {
    if (value === undefined || value === null) return '-';
    return `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ft`;
  }
}
