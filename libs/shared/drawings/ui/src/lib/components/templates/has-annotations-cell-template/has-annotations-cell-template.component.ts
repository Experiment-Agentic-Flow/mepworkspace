import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'mep-has-annotations-cell-template',
  template: `
    <div
      *dxTemplate="let cell of 'hasAnnotationsCelltemplate'"
      [attr.data-test-row]="cell.rowIndex"
      [attr.data-test-field]="cell.column.dataField"
    >
    <div *ngIf="cell.value == true">
      <div *transloco="let t; read: 'drawingsFeature.newDrawingList'">
          <img id="hasAnnotationsImage" src="assets/images/has_annotations.svg" title="{{ t('hasAnnotationsTitle') }}">
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class hasAnnotationsCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
