import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';
import { PresetList, PurchaseList } from "@hcworkspace/sxmobile/projects/model";

@Component({
  selector: 'mep-subheader',
  templateUrl: './subheader.component.html',
  styleUrl: './subheader.component.scss',
})
export class SubheaderComponent {
  @Input() data: ProcurementProject | PurchaseList | PresetList;
  @Input() displaySearchInput: boolean;
  @Input() nameProperty: string = 'projectName';
  @Input() navigateDestination: string = '..';
  @Output() infoBtnClick = new EventEmitter<boolean>();

  constructor(private router: Router) {}

  navigateBack(): void {
    this.router.navigate([this.navigateDestination]);
  }

  handleInfoBtnClick(): void {
    this.infoBtnClick.emit(true);
  }
}
