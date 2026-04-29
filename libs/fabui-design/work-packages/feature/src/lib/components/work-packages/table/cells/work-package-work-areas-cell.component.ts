import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkArea } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-work-areas-cell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-package-work-areas-cell.component.html',
  styleUrls: ['./work-package-work-areas-cell.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageWorkAreasCellComponent {
  workAreaSlugs = input<string[]>([]);
  workAreas = input<WorkArea[]>([]);

  readonly maxDisplay = 2;

  get displaySlugs(): string[] {
    return this.workAreaSlugs().slice(0, this.maxDisplay);
  }

  get overflowCount(): number {
    return Math.max(0, this.workAreaSlugs().length - this.maxDisplay);
  }

  getWorkAreaName(slug: string): string {
    const workArea = this.workAreas().find((wa) => wa.slug === slug);
    return workArea?.name || slug;
  }
}
