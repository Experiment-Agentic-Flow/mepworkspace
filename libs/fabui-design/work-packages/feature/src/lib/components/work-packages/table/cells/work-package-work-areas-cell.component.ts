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

  getWorkAreaColor(slug: string): string | null {
    const workArea = this.workAreas().find((wa) => wa.slug === slug);
    return workArea?.color ?? null;
  }

  getWorkAreaBgColor(slug: string): string {
    const color = this.getWorkAreaColor(slug);
    if (!color) return 'transparent';
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, 0.12)`;
  }
}
