import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { DrawingFullNamePipe } from '../../../pipes/drawing-full-name.pipe';
import { DxTemplateModule } from 'devextreme-angular/core';

@Component({
  selector: 'mep-drawing-full-name-cell-template',
  template: `<div *dxTemplate="let cell of 'drawingFullNameCellTemplate'">
    {{
      cell.data.numberText || cell.data.originalNumberText
        | drawingFullName: cell.data.name || cell.data.originalDrawingName
    }}
  </div>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DxTemplateModule, DrawingFullNamePipe],
})
export class DrawingFullNameCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
