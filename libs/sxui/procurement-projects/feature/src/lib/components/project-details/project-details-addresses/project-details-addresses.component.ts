import { Component, Input } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxui/procurement-projects/model';
import { AddressFields, AddressResponse } from '@hcworkspace/shared/platform/projects/model';

@Component({
  selector: 'mep-sxui-project-details-addresses',
  templateUrl: './project-details-addresses.component.html',
  styleUrls: ['./project-details-addresses.component.scss'],
  standalone: false,
})
export class ProjectDetailsAddressesComponent {
  @Input() projectDetails: ProcurementProject;
  @Input() addressResponse: AddressResponse;

  showMore: boolean = true;

  editAddressPopupVisible: boolean = false;

  showMoreClick(): void {
    this.showMore = !this.showMore;
  }

  setEditAddressPopupVisible(value: boolean) {
    this.editAddressPopupVisible = value;
  }
}
