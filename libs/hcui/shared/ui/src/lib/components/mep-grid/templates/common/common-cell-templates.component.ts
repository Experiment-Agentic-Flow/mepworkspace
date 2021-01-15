import { Component, Input } from '@angular/core';
import { MEPExtensionMethods } from '../../extensions/extension-methods';
import { BaseCellTemplateComponent } from './base-cell-template.component';

export type MEPCellTemplate = 'defaultCell' | 'precisionTwoCell' | 'precisionThreeCell';

@Component({
  selector: 'mep-common-cell-templates',
  templateUrl: './common-cell-templates.component.html',
  styleUrls: ['./common-cell-templates.component.scss']
})
export class CommonCellTemplatesComponent implements BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
}
