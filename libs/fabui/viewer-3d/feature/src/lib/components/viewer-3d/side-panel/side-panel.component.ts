import { Component, Input, Output, EventEmitter, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxResizableModule } from 'devextreme-angular';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { ModusWcButton, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'fabui-side-panel',
  standalone: true,
  imports: [
    CommonModule,
    DxDataGridModule,
    DxResizableModule,
    ModusWcButton,
    ModusWcProgress,
    TranslocoModule
  ],
  templateUrl: './side-panel.component.html',
  styleUrls: ['./side-panel.component.scss'],
})
export class SidePanelComponent implements OnInit {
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

  // Panel width - Load from localStorage or use default
  panelWidth = signal<number>(
    parseInt(localStorage.getItem('bom-panel-width') || '600', 10)
  );

  close(): void {
    this.toolbarCollapsed.set(true);
    localStorage.setItem('bom-panel-collapsed', 'true');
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

  ngOnInit(): void {
    const clampedWidth = Math.min(this.panelWidth(), 1200);
    this.panelWidth.set(clampedWidth);
    localStorage.setItem('bom-panel-width', String(clampedWidth));
    // Set initial CSS variable for button positioning
    document.documentElement.style.setProperty('--panel-position', `${clampedWidth}px`);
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

  onPanelResize(event: { width?: number }): void {
    if (event.width) {
      const clampedWidth = Math.min(event.width, 1200);
      this.panelWidth.set(clampedWidth);
      localStorage.setItem('bom-panel-width', String(clampedWidth));
      // Update CSS variable for button positioning
      document.documentElement.style.setProperty('--panel-position', `${clampedWidth}px`);
    }
  }
}
