import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  STATUS_CONFIG,
  StatusConfig,
  WorkPackage,
} from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-unassigned-wp-list',
  standalone: true,
  imports: [CommonModule, ModusWcButtonComponent, ModusWcIconComponent],
  templateUrl: './unassigned-wp-list.component.html',
  styleUrl: './unassigned-wp-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UnassignedWorkPackageListComponent {
  readonly workPackages = input<WorkPackage[]>([]);
  readonly disabled = input<boolean>(false);

  readonly editRequested = output<WorkPackage>();

  readonly expanded = signal(false);

  readonly count = computed(() => this.workPackages().length);

  statusConfig(wp: WorkPackage): StatusConfig | null {
    return STATUS_CONFIG[wp.status] ?? null;
  }

  toggleExpanded(): void {
    this.expanded.update((value) => !value);
  }

  onEdit(event: Event, wp: WorkPackage): void {
    event.stopPropagation();
    if (this.disabled()) return;
    this.editRequested.emit(wp);
  }
}
