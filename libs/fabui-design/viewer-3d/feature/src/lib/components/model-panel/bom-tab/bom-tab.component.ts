import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButtonComponent, ModusWcProgressComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

interface BOMPart {
  id: string;
  partNumber?: string;
  name: string;
  familyName?: string;
  dimensions?: string;
  material?: string;
}

@Component({
  selector: 'fabui-bom-tab',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcProgressComponent, ModusWcIconComponent],
  template: `
    <div class="tab-content">
      <div class="content-header">
        <h4>Bill of Materials</h4>
        <div class="content-actions">
          <modus-wc-button
            variant="outlined"
            color="secondary"
            size="sm"
            (buttonClick)="refreshRequested.emit()"
            [disabled]="loading()">
            <modus-wc-icon name="refresh" decorative size="sm"></modus-wc-icon>
            <span>Refresh</span>
          </modus-wc-button>
        </div>
      </div>
      
      <div class="bom-list">
        @if (loading()) {
          <div class="loading-state">
            <modus-wc-progress [value]="50" [indeterminate]="true"></modus-wc-progress>
            <p>Loading BOM...</p>
          </div>
        } @else if (error()) {
          <div class="empty-state">
            <modus-wc-icon name="error_outline" decorative size="lg"></modus-wc-icon>
            <p>Error loading BOM</p>
            <span class="hint">{{ error() }}</span>
          </div>
        } @else if (parts().length === 0) {
          <div class="empty-state">
            <modus-wc-icon name="list_alt" decorative size="lg"></modus-wc-icon>
            <p>No parts found</p>
            <span class="hint">Load models to see parts in the BOM</span>
          </div>
        } @else {
          <!-- BOM Summary -->
          <div class="bom-summary">
            <div class="summary-item">
              <span class="summary-label">Total Parts:</span>
              <span class="summary-value">{{ parts().length }}</span>
            </div>
          </div>
          
          <!-- BOM Table -->
          <div class="bom-table-container">
            <table class="bom-table">
              <thead>
                <tr>
                  <th>Part #</th>
                  <th>Name</th>
                  <th>Family</th>
                  <th>Dimensions</th>
                  <th>Material</th>
                </tr>
              </thead>
              <tbody>
                @for (part of parts(); track part.id) {
                  <tr>
                    <td class="part-number-cell">
                      @if (part.partNumber && part.partNumber !== '-') {
                        <span class="part-number-value">{{ part.partNumber }}</span>
                      } @else {
                        <span class="part-number-empty">—</span>
                      }
                    </td>
                    <td class="name-cell">
                      <span class="part-name">{{ part.name }}</span>
                    </td>
                    <td class="family-cell">
                      <span class="family-name">{{ part.familyName }}</span>
                    </td>
                    <td class="dimensions-cell">
                      @if (part.dimensions && part.dimensions !== '-') {
                        <span class="dimensions-value">{{ part.dimensions }}</span>
                      } @else {
                        <span class="dimensions-empty">—</span>
                      }
                    </td>
                    <td class="material-cell">
                      @if (part.material && part.material !== '-') {
                        <span class="material-value">{{ part.material }}</span>
                      } @else {
                        <span class="material-empty">—</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: '../model-panel.component.scss'
})
export class BomTabComponent {
  // Inputs
  readonly parts = input<BOMPart[]>([]);
  readonly loading = input<boolean>(false);
  readonly error = input<string | null>(null);
  
  // Outputs
  readonly refreshRequested = output<void>();
}
