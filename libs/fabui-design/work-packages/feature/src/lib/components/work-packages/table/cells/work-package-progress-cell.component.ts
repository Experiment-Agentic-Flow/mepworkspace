import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'fabui-work-package-progress-cell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-package-progress-cell.component.html',
  styleUrls: ['./work-package-progress-cell.component.scss'],
})
export class WorkPackageProgressCellComponent {
  completedItems = input(0);
  totalItems = input(0);

  get percentage(): number {
    const total = this.totalItems();
    if (total === 0) return 0;
    return Math.round((this.completedItems() / total) * 100);
  }
}
