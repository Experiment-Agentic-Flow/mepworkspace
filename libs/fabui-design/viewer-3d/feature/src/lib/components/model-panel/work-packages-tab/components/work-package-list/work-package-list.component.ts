import { Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import { WorkPackageListItemComponent } from '../work-package-list-item/work-package-list-item.component';

@Component({
  selector: 'fabui-work-package-list',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcTextInputComponent,
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    WorkPackageListItemComponent,
  ],
  template: `
    <div class="wp-list-container" [class.disabled]="disabled()">
      <!-- List Header -->
      <div class="list-header">
        <div class="header-left">
          <h4>Work Packages</h4>
          @if (workPackages().length > 0) {
            <modus-wc-badge color="tertiary" size="sm">
              {{ workPackages().length }}
            </modus-wc-badge>
          }
        </div>
      </div>

      <!-- Search Bar -->
      @if (workPackages().length > 5) {
        <div class="search-bar">
          <modus-wc-text-input
            [value]="searchTerm()"
            placeholder="Search work packages..."
            size="md"
            include-search
            include-clear
            (inputChange)="onSearchChange($event)">
          </modus-wc-text-input>
        </div>
      }

      <!-- WP Items -->
      <div class="wp-items">
        @if (filteredWorkPackages().length === 0) {
          @if (workPackages().length === 0) {
            <div class="empty-state">
              <modus-wc-icon name="work" decorative size="lg"></modus-wc-icon>
              <p>No work packages created</p>
              <span class="hint">Create a work package to group assemblies and loose parts for delivery</span>
            </div>
          } @else {
            <div class="empty-state">
              <modus-wc-icon name="cancel_circle" decorative size="lg"></modus-wc-icon>
              <p>No results found</p>
              <span class="hint">Try a different search term</span>
            </div>
          }
        } @else {
          @for (wp of filteredWorkPackages(); track wp.id) {
            <fabui-work-package-list-item
              [workPackage]="wp"
              [isActive]="activeWorkPackageId() === wp.id"
              [assemblyCount]="getAssemblyCount(wp.id)"
              (itemClicked)="workPackageClicked.emit($event)"
              (editRequested)="editRequested.emit($event)"
              (deleteRequested)="deleteRequested.emit($event)">
            </fabui-work-package-list-item>
          }
        }
      </div>
    </div>
  `,
  styleUrl: './work-package-list.component.scss',
})
export class WorkPackageListComponent {
  // Inputs
  readonly workPackages = input<IFabItem[]>([]);
  readonly allAssemblies = input<IFabItem[]>([]);
  readonly activeWorkPackageId = input<string | null>(null);
  readonly disabled = input<boolean>(false);

  // Outputs
  readonly workPackageClicked = output<IFabItem>();
  readonly editRequested = output<IFabItem>();
  readonly deleteRequested = output<IFabItem>();

  // Local state
  readonly searchTerm = signal<string>('');

  // Computed
  readonly filteredWorkPackages = computed(() => {
    const term = this.searchTerm().toLowerCase().trim();
    if (!term) return this.workPackages();

    return this.workPackages().filter(
      (wp) =>
        wp.name.toLowerCase().includes(term) ||
        wp.id.toLowerCase().includes(term)
    );
  });

  getAssemblyCount(workPackageId: string): number {
    return this.allAssemblies().filter(
      (a) => a.workPackageId === workPackageId
    ).length;
  }

  onSearchChange(event: any): void {
    const value =
      typeof event === 'string'
        ? event
        : event.target?.value ?? event.detail?.value ?? event.detail ?? '';
    this.searchTerm.set(value);
  }
}
