import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MEPExtensionMethods } from '../../extensions/extension-methods';
import { BaseCellTemplateComponent } from './base-cell-template.component';

export type MEPCellTemplate = 'defaultCell' | 'precisionOneCell' | 'precisionTwoCell' | 'precisionThreeCell' | 'imageCell';

@Component({
  selector: 'mep-common-cell-templates',
  templateUrl: './common-cell-templates.component.html',
  styleUrls: ['./common-cell-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class CommonCellTemplatesComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
}
