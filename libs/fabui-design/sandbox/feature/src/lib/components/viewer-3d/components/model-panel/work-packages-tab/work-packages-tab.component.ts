import { Component, input, output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcProgressComponent } from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';

@Component({
  selector: 'fabui-work-packages-tab',
  standalone: true,
  imports: [CommonModule, DatePipe, ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcProgressComponent],
  template: `
    <div class="tab-content">
      <div class="content-header">
        <h4>Work Packages</h4>
        <div class="content-actions">
          <modus-wc-button
            variant="fill"
            color="primary"
            size="sm"
            (buttonClick)="createRequested.emit()">
            <i class="modus-icons">add</i>
            <span>Create</span>
          </modus-wc-button>
        </div>
      </div>
      
      <div class="work-package-list">
        @if (loading()) {
          <div class="loading-state">
            <modus-wc-progress [value]="50" [indeterminate]="true"></modus-wc-progress>
            <p>Loading work packages...</p>
          </div>
        } @else if (error()) {
          <div class="empty-state">
            <i class="modus-icons">error_outline</i>
            <p>Error loading work packages</p>
            <span class="hint">{{ error() }}</span>
          </div>
        } @else if (workPackages().length === 0) {
          <div class="empty-state">
            <i class="modus-icons">work</i>
            <p>No work packages found</p>
            <span class="hint">Work packages will appear here when loaded from the model</span>
          </div>
        } @else {
          <div class="work-package-items">
            @for (wp of workPackages(); track wp.id) {
              <div class="work-package-item" (click)="workPackageClicked.emit(wp)">
                <div class="item-header">
                  <h5>{{ wp.name }}</h5>
                  @if (wp.fabDataWorkPackage?.status) {
                    <modus-wc-badge 
                      [color]="wp.fabDataWorkPackage.status === 'Active' ? 'success' : 'tertiary'"
                      size="sm">
                      {{ wp.fabDataWorkPackage.status }}
                    </modus-wc-badge>
                  }
                </div>
                @if (wp.description) {
                  <p class="item-description">{{ wp.description }}</p>
                }
                <div class="item-meta">
                  @if (wp.createdBy) {
                    <span class="meta-item">
                      <i class="modus-icons">person</i>
                      {{ wp.createdBy }}
                    </span>
                  }
                  @if (wp.createdDate) {
                    <span class="meta-item">
                      <i class="modus-icons">calendar_today</i>
                      {{ wp.createdDate | date:'short' }}
                    </span>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styleUrl: '../model-panel.component.scss'
})
export class WorkPackagesTabComponent {
  // Inputs
  readonly workPackages = input<IFabItem[]>([]);
  readonly loading = input<boolean>(false);
  readonly error = input<string | null>(null);
  
  // Outputs
  readonly createRequested = output<void>();
  readonly workPackageClicked = output<IFabItem>();
}
