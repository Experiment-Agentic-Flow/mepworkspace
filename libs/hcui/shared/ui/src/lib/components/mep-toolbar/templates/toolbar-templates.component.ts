import { ChangeDetectionStrategy, Component, Input } from '@angular/core';


export type MEPCellTemplate = 'defaultCell' | 'precisionOneCell' | 'precisionTwoCell' | 'precisionThreeCell';

@Component({
  selector: 'mep-toolbar-templates',
  templateUrl: './toolbar-templates.component.html',
  styleUrls: ['./toolbar-templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToolbarTemplates  {
  @Input() itemSelected: boolean;
  @Input() createButtonText: string;
 
}
