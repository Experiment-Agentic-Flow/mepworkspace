import { Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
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
    ModusWcTextInputComponent,
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    WorkPackageListItemComponent,
  ],
  templateUrl: './work-package-list.component.html',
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
