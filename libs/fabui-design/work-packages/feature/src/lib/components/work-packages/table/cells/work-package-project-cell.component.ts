import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Project } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-project-cell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-package-project-cell.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./work-package-project-cell.component.scss'],
})
export class WorkPackageProjectCellComponent {
  project = input<Project | undefined>(undefined);
}
