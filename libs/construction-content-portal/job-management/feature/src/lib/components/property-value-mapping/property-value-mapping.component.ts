import { Component, Input, OnInit, OnChanges } from '@angular/core';
import { PropertyValueMappingAccordion } from '@hcworkspace/construction-content-portal/job-management/model';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';

@Component({
  selector: 'mep-property-value-mapping',
  templateUrl: './property-value-mapping.component.html',
  styleUrls: ['./property-value-mapping.component.scss'],
})
export class PropertyValueMappingComponent implements OnInit, OnChanges {
  readonly translationBaseSelector = 'jobManagement';
  @Input() propertyMappingValues: PropertyValueMappingAccordion[];
  @Input() filteredValue;
  public newPropertyMappingArray: PropertyValueMappingAccordion[];

  constructor(private jobManagamentFacade: JobManagementFacade) {}

  ngOnInit(): void {
    this.duplicateMappingData();
  }

  ngOnChanges(){
    this.filterPropertyMappingData(this.filteredValue);
  }

  duplicateMappingData():void{
    this.newPropertyMappingArray = JSON.parse(JSON.stringify(this.propertyMappingValues));
  }

  filterPropertyMappingData(newValue:string):void {
    if(newValue === 'Show All') {
      this.newPropertyMappingArray = JSON.parse(JSON.stringify(this.propertyMappingValues));
    }
    else if(newValue === 'Mapped' || newValue === 'Not Mapped') {
      this.propertyMappingValues.map((mappingValues, i) => {
        let gridDataValues = [];
        if(newValue === 'Mapped') {
          gridDataValues = mappingValues.propertyValueGridData.map((mappedValue, i) => {
            if(mappedValue && mappedValue.mappedTo) {
              return mappedValue
            }
          });
        }
        if(newValue === 'Not Mapped') {
          gridDataValues = mappingValues.propertyValueGridData.map((mappedValue, i) => {
            if(mappedValue && !mappedValue.mappedTo) {
              return mappedValue
            }
          });
        }
        this.newPropertyMappingArray[i].propertyValueGridData = JSON.parse(JSON.stringify(gridDataValues));
      });
    }
  }
}
