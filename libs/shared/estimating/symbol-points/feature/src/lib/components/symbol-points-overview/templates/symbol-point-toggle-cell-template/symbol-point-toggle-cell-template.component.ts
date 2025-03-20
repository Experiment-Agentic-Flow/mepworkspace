import { Component } from '@angular/core';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';

@Component({
  templateUrl: './symbol-point-toggle-cell-template.component.html',
  styleUrl: './symbol-point-toggle-cell-template.component.scss',
  standalone: false
})
export class SymbolPointToggleCellTemplateComponent {
  constructor(private symbolPointsFacade: SymbolPointsFacade) {}

  onValueChanged(symbolPointId: string, newValue: boolean) {
    this.symbolPointsFacade.toggleCompanySelectedSymbolPoint(symbolPointId, newValue);
  }
}
