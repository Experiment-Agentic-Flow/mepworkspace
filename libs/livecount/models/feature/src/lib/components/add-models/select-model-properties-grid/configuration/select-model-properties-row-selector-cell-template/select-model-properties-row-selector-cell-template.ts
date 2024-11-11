import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { DxCheckBoxModule, DxTemplateModule } from "devextreme-angular";

@Component({
  templateUrl: './select-model-properties-row-selector-cell-template.html',
  standalone: true,
  imports: [CommonModule, DxTemplateModule, DxCheckBoxModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SelectModelPropertiesRowSelectorCellTemplate {
  public onValueChanged(cell: any, event: any): void {
    if (event.value) {
      cell.component.selectRows([cell.key], true);
    } else {
      cell.component.deselectRows([cell.key]);
    }
  }
}