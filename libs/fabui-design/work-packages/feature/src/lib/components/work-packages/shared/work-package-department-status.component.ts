import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  DEFAULT_DEPARTMENT_STATUS,
  DEPARTMENT_STATUS_COLORS,
  WorkPackageDepartmentStatus,
} from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-department-status',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-package-department-status.component.html',
  styleUrl: './work-package-department-status.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageDepartmentStatusComponent {
  status = input<WorkPackageDepartmentStatus>(DEFAULT_DEPARTMENT_STATUS);
  compact = input(false);
  /** Three-segment pipeline — for dense lists such as Workshop Overview. */
  minimal = input(false);

  readonly tracks: Array<{ key: keyof WorkPackageDepartmentStatus; label: string }> = [
    { key: 'fabrication', label: 'Fab' },
    { key: 'shipping', label: 'Ship' },
    { key: 'field', label: 'Field' },
  ];

  chipStyle(track: keyof WorkPackageDepartmentStatus): { backgroundColor: string; color: string } {
    const value = this.status()[track];
    const colors = DEPARTMENT_STATUS_COLORS[value];
    return { backgroundColor: colors.bg, color: colors.text };
  }

  pipelineAriaLabel(): string {
    return this.tracks.map((track) => `${track.label} ${this.status()[track.key]}`).join(', ');
  }
}
