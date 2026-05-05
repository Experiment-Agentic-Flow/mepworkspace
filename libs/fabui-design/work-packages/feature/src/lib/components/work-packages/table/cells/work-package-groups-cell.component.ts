import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-groups-cell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-package-groups-cell.component.html',
  styleUrls: ['./work-package-groups-cell.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageGroupsCellComponent {
  readonly workPackage = input.required<WorkPackage>();

  readonly count = computed(() => this.workPackage().groupCount ?? this.workPackage().groups?.length ?? 0);
}
