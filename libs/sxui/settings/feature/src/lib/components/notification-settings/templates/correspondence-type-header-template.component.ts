import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-correspondence-type-header-template',
  template: `
    <div
      id="typeHeaderCellContainer"
      *dxTemplate="let cell of 'correspondenceTypeHeaderTemplate'"
      [attr.data-test-field]="cell.column.name + 'Header'"
    >
      <div *transloco="let t; read: 'settings.settings'">
        <mep-toggle-button
          id="correspondenceParentToggleBtn"
          labelValue="{{ t(cell.column.name) }}"
          [value]="headerToggleValue"
          (valueChanged)="headerToggleClickEvent($event, cell)"
        ></mep-toggle-button>
      </div>
    </div>
  `,
  standalone: false,
})
export class CorrespondenceTypeHeaderTemplateComponent {
  @Output() onHeaderToggleSwitchClick = new EventEmitter();

  headerToggleClickEvent(event, cell) {
    cell.typeValue = event.value;
    this.onHeaderToggleSwitchClick.emit(event.value);
  }
}
