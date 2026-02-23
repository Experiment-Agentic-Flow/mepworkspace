import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'fabui-work-package-progress-cell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-package-progress-cell.component.html',
  styleUrls: ['./work-package-progress-cell.component.scss']
})
export class WorkPackageProgressCellComponent {
  @Input() completedItems = 0;
  @Input() totalItems = 0;

  get percentage(): number {
    if (this.totalItems === 0) return 0;
    return Math.round((this.completedItems / this.totalItems) * 100);
  }
}
