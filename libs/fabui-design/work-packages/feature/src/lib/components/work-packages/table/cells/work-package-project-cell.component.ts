import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Project } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-project-cell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './work-package-project-cell.component.html',
  styleUrls: ['./work-package-project-cell.component.scss']
})
export class WorkPackageProjectCellComponent {
  @Input() project?: Project;
}
