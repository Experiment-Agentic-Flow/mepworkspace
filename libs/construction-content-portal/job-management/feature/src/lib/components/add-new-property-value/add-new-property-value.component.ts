import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MapStatusEnum, NewPropertyValueDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';


@Component({
  selector: 'mep-add-new-property-value',
  templateUrl: './add-new-property-value.component.html',
  styleUrls: ['./add-new-property-value.component.scss']
})
export class AddNewPropertyValueComponent implements OnInit {

  @Output() isToastVisible: EventEmitter<boolean> = new EventEmitter();
  readonly translationBaseSelector = 'jobManagement';
  public lookUpTable: string;
  public value: string;
  public lookUpTableList = ["Group 1", "Group 2", "Group 3"];
  public isAddNewPropertyValueDialogVisible$: Observable<NewPropertyValueDialog>;
  private unsubscribe = new Subject<void>();

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.isAddNewPropertyValueDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyValueDialogVisible$;
  }

  public mousewheel(event: any) {
    event.stopPropagation();
  }

  public onAddNewPropertyValueDialogClose() {
    let newPropertyValueDialog = {
      flag: false,
      propertyValueData:{
        id: null,
        providedName: null,
        mappedTo: null,
        mapStatus: null
      }
    }
    this.jobManagamentFacade.handleAddNewPropertyValueDialog(newPropertyValueDialog);
  }

  public disabledSubmitButton() {
    return (this.lookUpTable && this.value) ? false : true;
  }

  public onSubmitNewPropertyValue() {
    this.isAddNewPropertyValueDialogVisible$.pipe(takeUntil(this.unsubscribe)).subscribe(res=> {
        res.propertyValueData.mappedTo = this.value;
        res.propertyValueData.mapStatus = MapStatusEnum.PendingApproval;
        res.flag = false;
    });

    //Using static toast until API's are ready
    this.isToastVisible.emit(true);
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

}

