import { Component, Input, OnInit, OnChanges } from '@angular/core';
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
  @Input() filteredValue: string;
  public newPropertyMappingArray: PropertyValueMappingAccordion[];
  public isAddNewPropertyValueDialogVisible$: Observable<NewPropertyValueDialog>
  public isToastVisibleFlag = false;

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.newPropertyMappingArray = JSON.parse(JSON.stringify(this.propertyMappingValues));
    this.isAddNewPropertyValueDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyValueDialogVisible$;
  }

  ngOnChanges(): void {
    this.filterPropertyMappingData(this.filteredValue);
  }

  public filterPropertyMappingData(newValue: string): void {
    let gridDataValues = [];

    switch (newValue) {
      case FilterStatusEnum.ShowAll:
        this.newPropertyMappingArray = JSON.parse(JSON.stringify(this.propertyMappingValues));
        break;
      case FilterStatusEnum.Mapped:
        this.propertyMappingValues.map((mappingValues, i) => {
          gridDataValues = mappingValues.propertyValueGridData.map((mappedValue, i) => {
            if (mappedValue && mappedValue.mappedTo) {
              return mappedValue
            }
          });
          gridDataValues = gridDataValues.filter(item => item);
          this.newPropertyMappingArray[i].propertyValueGridData = JSON.parse(JSON.stringify(gridDataValues));
        });
        break;
      case FilterStatusEnum.NotMapped:
        this.propertyMappingValues.map((mappingValues, i) => {
          gridDataValues = mappingValues.propertyValueGridData.map((mappedValue, i) => {
            if (mappedValue && !mappedValue.mappedTo) {
              return mappedValue
            }
          });
          gridDataValues = gridDataValues.filter(item => item);
          this.newPropertyMappingArray[i].propertyValueGridData = JSON.parse(JSON.stringify(gridDataValues));
        });
        break;
    }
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
