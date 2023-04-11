import { Component, Input, OnInit, OnChanges, EventEmitter, Output } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { FilterStatusEnum, NewPropertyValueDialog, PropertyValueMappingAccordion } from '@hcworkspace/construction-content-portal/job-management/model';
import { Observable } from 'rxjs';
@Component({
  selector: 'mep-property-value-mapping',
  templateUrl: './property-value-mapping.component.html',
  styleUrls: ['./property-value-mapping.component.scss'],
})
export class PropertyValueMappingComponent implements OnInit, OnChanges {
  readonly translationBaseSelector = 'jobManagement';
  @Input() propertyMappingValues: PropertyValueMappingAccordion[];
  @Output() emitMappedToValue: EventEmitter<any> = new EventEmitter();
  @Input() filteredValue: string;
  public newPropertyMappingArray: PropertyValueMappingAccordion[];
  public isAddNewPropertyValueDialogVisible$: Observable<NewPropertyValueDialog>
  public isToastVisibleFlag = false;
  public dataGridInstance = [];

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.newPropertyMappingArray = this.propertyMappingValues;
    this.isAddNewPropertyValueDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyValueDialogVisible$;
  }

  ngOnChanges(): void {
    this.filterPropertyMappingData();
  }

  public saveGridInstance(event): void {
    this.dataGridInstance.push(event.component);
    this.filterPropertyMappingData();
  }

  public receiveMappedToColumn(): void {
    this.emitMappedToValue.emit();
  }

  public filterPropertyMappingData(): void {
    this.dataGridInstance.forEach(inst=>{
      switch(this.filteredValue){
        case FilterStatusEnum.ShowAll:
          inst.filter(['id', '>', '0']);
          break
        case FilterStatusEnum.Mapped:
          inst.filter(["!", ['mappedTo', "=", null]]);
          break
        case FilterStatusEnum.NotMapped:
          inst.filter(['mappedTo', '=', null]);
          break
      }
      inst.repaint;
    })
  }

  public onAddNewPropertyValueDialogClose() {
    let newPropertyValueDialog: NewPropertyValueDialog = {
      flag: false,
      propertyValueData:{
        id: null,
        providedName: null,
        mappedTo: null,
        mapStatus: null
      }
    };
    this.jobManagamentFacade.handleAddNewPropertyValueDialog(newPropertyValueDialog);
  }

  // Using static toaster until API's are ready
  public isToastVisible(eve: boolean) {
    this.isToastVisibleFlag = eve;
  }

}
