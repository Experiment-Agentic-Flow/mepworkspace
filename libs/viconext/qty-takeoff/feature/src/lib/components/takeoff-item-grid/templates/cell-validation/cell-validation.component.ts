import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-cell-validation',
  templateUrl: './cell-validation.component.html',
  styleUrls: ['./cell-validation.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CellValidationComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;
  constructor() {
    super();
  }

  ngOnInit(): void {}

  public cellBinding = (value) => {
    console.log("value",value);

    return true;
  };

  
}
