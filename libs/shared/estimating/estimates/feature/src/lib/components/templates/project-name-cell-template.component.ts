import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'mep-project-name-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'projectNameCellTemplate'"
      [attr.data-test-field]="cell.column.dataField"
      [title]="cell.text"
    >
      @if (!cell.data.hasAccessToProject) {
        <img
          data-test-field="notInvitedProjectIcon"
          class="icon-notification"
          src="/assets/estimation/images/not-invited-project.svg"
        />
      }
      {{ cell.text }}
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProjectNameCellTemplateComponent {}
