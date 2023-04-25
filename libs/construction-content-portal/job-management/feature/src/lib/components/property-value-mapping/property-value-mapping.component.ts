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
  @Input() showAddNewProperty: boolean =  true;
  @Output() emitMappedToValue: EventEmitter<any> = new EventEmitter();
  @Input() filteredValue: string;
  public newPropertyMappingArray: PropertyValueMappingAccordion[];
  public isAddNewPropertyValueDialogVisible$: Observable<NewPropertyValueDialog>
  public isToastVisibleFlag = false;

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.newPropertyMappingArray = this.propertyMappingValues;
    this.isAddNewPropertyValueDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyValueDialogVisible$;
  }

  ngOnChanges(): void {
    this.filterPropertyMappingData();
  }

  public receiveMappedToColumn(): void {
    this.emitMappedToValue.emit();
  }

  public filterPropertyMappingData(): void {
    this.newPropertyMappingArray = this.propertyMappingValues.filter(property => {
      switch (this.filteredValue) {
        case FilterStatusEnum.ShowAll:
          return this.propertyMappingValues;
        case FilterStatusEnum.NotMapped:
          if (!property.mappedStatus) {
            return property
          }
          break;
        case FilterStatusEnum.Mapped:
          if (property.mappedStatus) {
            return property
          }
          break;
      }
    });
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
