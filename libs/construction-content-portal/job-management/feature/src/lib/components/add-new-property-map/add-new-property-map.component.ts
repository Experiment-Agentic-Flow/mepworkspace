import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';

@Component({
  selector: 'mep-add-new-property-map',
  templateUrl: './add-new-property-map.component.html',
  styleUrls: ['./add-new-property-map.component.scss']
})
export class AddNewPropertyMapComponent implements OnInit {
  @Output() isToastVisible: EventEmitter<boolean> = new EventEmitter();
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

  public onSubmitNewProperty() {
    this.jobManagamentFacade.handleAddNewPropertyDialog(false);

    //Using static toast until API's are ready
    this.isToastVisible.emit(true);
  }

}
