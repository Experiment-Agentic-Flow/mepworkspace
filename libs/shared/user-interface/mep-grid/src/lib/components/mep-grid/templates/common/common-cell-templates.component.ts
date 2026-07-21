import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MEPExtensionMethods } from '../../extensions/extension-methods';
import { BaseCellTemplateComponent } from './base-cell-template.component';
import { DxTemplateModule } from 'devextreme-angular';
import { MepGridCellComponent } from '../mep-grid-cell.component';

export type MEPCellTemplate =
  | 'defaultCell'
  | 'precisionOneCell'
  | 'precisionTwoCell'
  | 'precisionThreeCell'
  | 'imageCell';

@Component({
  selector: 'mep-common-cell-templates',
  templateUrl: './common-cell-templates.component.html',
  styleUrls: ['./common-cell-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [DxTemplateModule, MepGridCellComponent],
})
export class CommonCellTemplatesComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
}
