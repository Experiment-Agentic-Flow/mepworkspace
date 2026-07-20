import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-auto-rename-result-cell-template',
  templateUrl: 'auto-rename-result-cell-template.component.html',
  styleUrls: ['./auto-rename-result-cell-template.component.scss'],

  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class AutoRenameResultCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  onEditButtonClicked(cell: any) {
    cell.component.editCell(cell.rowIndex, cell.column.dataField);
  }
}
