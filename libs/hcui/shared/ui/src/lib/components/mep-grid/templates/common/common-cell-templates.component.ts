import { Component, Input } from "@angular/core";

export type MEPCellTemplate = 'defaultCell' | 'precisionTwoCell' | 'precisionThreeCell'

@Component({
  selector: 'mep-common-cell-templates',
  templateUrl: './common-cell-templates.component.html',
  styleUrls: ['./common-cell-templates.component.scss']
})
export class CommonCellTemplatesComponent {
  constructor() {}
}
