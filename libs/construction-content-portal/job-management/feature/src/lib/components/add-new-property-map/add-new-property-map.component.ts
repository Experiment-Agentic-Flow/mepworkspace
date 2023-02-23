import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { NewPropertyDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import mockData from './../../assets/json/jobConfigurationMock1.json';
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
  public isAddNewPropertyDialogVisible$: Observable<NewPropertyDialog>;
  private unsubscribe = new Subject<void>();

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.isAddNewPropertyDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyDialogVisible$;
  }

  public mousewheel(event: any) {
    event.stopPropagation();
  }

  public onAddNewPropertyDialogClose() {
    let obj = {
      selectedIndex: null,
      flag: false
    }
    this.jobManagamentFacade.handleAddNewPropertyDialog(obj);
  }

  public disabledSubmitButton() {
    if(this.propertyGroup && this.headerName && this.definition) {
      return false
    } else {
      return true
    }
  }

  public onSubmitNewProperty() {
    this.isAddNewPropertyDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=> {
      mockData[res.selectedIndex].mappedTo = this.headerName;
    });
    let obj = {
      selectedIndex: null,
      flag: false
    }
    this.jobManagamentFacade.handleAddNewPropertyDialog(obj);

    //Using static toast until API's are ready
    this.isToastVisible.emit(true);
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

}
