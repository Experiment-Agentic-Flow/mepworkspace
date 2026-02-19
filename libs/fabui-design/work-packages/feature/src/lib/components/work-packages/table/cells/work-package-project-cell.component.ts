import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Project } from '@hcworkspace/fabui-design/work-packages/data-access';

@Component({
  selector: 'fabui-work-package-project-cell',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (project) {
      <div class="project-cell">
        <div
          class="project-color"
          [style.background-color]="project.color"
        ></div>
        <span class="project-name">{{ project.name }}</span>
      </div>
    } @else {
      <span class="no-project">—</span>
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .project-cell {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .project-color {
        width: 12px;
        height: 12px;
        border-radius: 2px;
        flex-shrink: 0;
      }

      .project-name {
        font-size: 0.875rem;
        color: var(--modus-wc-color-base-content, #252a2e);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .no-project {
        color: var(--modus-wc-color-base-content-secondary, #6a6e79);
      }
    `,
  ],
})
export class WorkPackageProjectCellComponent {
  @Input() project?: Project;
}
