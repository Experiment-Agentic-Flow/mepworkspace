import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'fabui-work-package-tags-cell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-package-tags-cell.component.html',
  styleUrls: ['./work-package-tags-cell.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackageTagsCellComponent {
  tags = input<string[]>([]);

  readonly maxDisplay = 2;

  get displayTags(): string[] {
    return this.tags().slice(0, this.maxDisplay);
  }

  get overflowCount(): number {
    return Math.max(0, this.tags().length - this.maxDisplay);
  }
}
