import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-has-annotations-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'hasAnnotationsCelltemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
      @if (cell.value) {
        <div>
          <div *transloco="let t; read: 'drawingsFeature.newDrawingList'" title="{{ t('hasAnnotationsTitle') }}">
            <svg-icon style="color: #6a6e79" src="assets/estimation/images/has-annotations.svg" />
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class HasAnnotationsCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
