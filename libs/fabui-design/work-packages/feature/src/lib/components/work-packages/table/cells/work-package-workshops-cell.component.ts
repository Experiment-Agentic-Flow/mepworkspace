import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { WorkshopAssignment, Workshop } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-workshops-cell',
  standalone: true,
  imports: [CommonModule, ModusWcIconComponent],
  templateUrl: './work-package-workshops-cell.component.html',
  styleUrls: ['./work-package-workshops-cell.component.scss'],
})
export class WorkPackageWorkshopsCellComponent {
  assignments = input<WorkshopAssignment[]>([]);
  workshops = input<Workshop[]>([]);

  readonly maxDisplay = 2;

  get displayAssignments(): WorkshopAssignment[] {
    // Sort by primary first, then take maxDisplay
    const assignments = this.assignments();
    const sorted = [...assignments].sort((a, b) => (b.isPrimary ? 1 : 0) - (a.isPrimary ? 1 : 0));
    return sorted.slice(0, this.maxDisplay);
  }

  get overflowCount(): number {
    return Math.max(0, this.assignments().length - this.maxDisplay);
  }

  getWorkshopName(slug: string): string {
    const workshop = this.workshops().find((w) => w.slug === slug);
    return workshop?.name || slug;
  }
}
