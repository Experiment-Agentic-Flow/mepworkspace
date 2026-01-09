import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { BOMSummary, BOMItem } from '../../bom.models';

/**
 * BOM Grid Summary Bar - Displays summary statistics and bulk actions
 */
@Component({
  selector: 'fabui-bom-grid-summary',
  standalone: true,
  imports: [CommonModule, ModusWcButton],
  template: `
    <div class="summary-bar">
      <div class="summary-item">
        <span class="summary-value">{{ summary().totalItems | number }}</span>
        <span class="summary-label">Items</span>
      </div>
      <div class="summary-divider"></div>
      <div class="summary-item">
        <span class="summary-value">{{ summary().totalQuantity | number }}</span>
        <span class="summary-label">Total Qty</span>
      </div>
      <div class="summary-divider"></div>
      <div class="summary-item">
        <span class="summary-value">{{ formatWeight(summary().totalWeight) }}</span>
        <span class="summary-label">Total Weight</span>
      </div>
      
      @if (selectedItems().length > 0) {
        <div class="summary-divider"></div>
        <div class="summary-item selected">
          <span class="summary-value">{{ selectedItems().length }}</span>
          <span class="summary-label">Selected</span>
        </div>
        <div class="selected-actions">
          <modus-wc-button 
            class="selected-action-btn" 
            color="tertiary"
            size="xs"
            button-style="borderless"
            attr.title="Create Assembly from Selected" 
            (buttonClick)="createAssemblyRequested.emit()">
            <i class="modus-icons">add_circle</i>
            Create Assembly
          </modus-wc-button>
          <modus-wc-button 
            class="selected-action-btn" 
            color="tertiary"
            size="xs"
            button-style="borderless"
            attr.title="Create Work Package from Selected" 
            (buttonClick)="createWorkPackageRequested.emit()">
            <i class="modus-icons">folder_new</i>
            Create Work Package
          </modus-wc-button>
        </div>
      }
    </div>
  `,
  styleUrl: '../bom-grid.component.scss'
})
export class BomGridSummaryComponent {
  // Inputs
  readonly summary = input.required<BOMSummary>();
  readonly selectedItems = input<BOMItem[]>([]);
  
  // Outputs
  readonly createAssemblyRequested = output<void>();
  readonly createWorkPackageRequested = output<void>();
  
  formatWeight(weight: number): string {
    if (weight < 1) return `${(weight * 16).toFixed(1)} oz`;
    if (weight < 2000) return `${weight.toFixed(1)} lb`;
    return `${(weight / 2000).toFixed(2)} ton`;
  }
}
