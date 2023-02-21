import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';

@Component({
  selector: 'mep-add-new-property-map',
  templateUrl: './add-new-property-map.component.html',
  styleUrls: ['./add-new-property-map.component.scss']
})
export class AddNewPropertyMapComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement.jobConfiguration';
  public propertyGroup: string;
  public headerName: string;
  public definition: string;
  public propertyGroupList = ["Group 1", "Group 2", "Group 3"];

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
  }

  public mousewheel(event: any) {
    event.stopPropagation();
  }

  public onAddNewPropertyDialogClose() {
    this.jobManagamentFacade.handleAddNewPropertyDialog(false);
  }

  public disabledSubmitButton() {
    if(this.propertyGroup && this.headerName && this.definition) {
      return false
    } else {
      return true
    }
  }

}
