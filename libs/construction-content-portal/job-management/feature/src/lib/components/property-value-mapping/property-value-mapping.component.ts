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
  public newPropertyMappingArray: PropertyValueMappingAccordion[];
  @Input() filteredValue;

  constructor(private jobManagamentFacade: JobManagementFacade) {}

  ngOnInit(): void {
    this.newPropertyMappingArray = JSON.parse(JSON.stringify(this.propertyMappingValues));
  }

  ngOnChanges(){
    this.filterPropertyMappingData1(this.filteredValue);
    console.log(this.filteredValue)
  }

  filterPropertyMappingData(newValue:string) {
    debugger;
    const listOfIds = this.propertyMappingValues.map((propertyData, i) => {
      const data = propertyData.propertyValueGridData.filter((data)=> {
        switch(newValue){
          case "Show All":
            return true;
            break;
          case "Mapped":
            if(data.mappedTo) {
              return true;
            }
            else {
              return false
            }
            break;
          case "Not Mapped":
            if(!data.mappedTo) {
              return true;
            }
            else {
              return false
            }
            break;
        }
      })
      console.log(data);
      return data;
    });
  }

  filterPropertyMappingData1(newValue:string) {
    debugger;
    this.newPropertyMappingArray = JSON.parse(JSON.stringify(this.propertyMappingValues));
    // if(newValue === 'Show All') {
    // }
    for(let i = 0; i<this.newPropertyMappingArray.length;i++){
      if(newValue === 'Mapped') {
        this.newPropertyMappingArray[i].propertyValueGridData.filter(r=>{
          r.mappedTo ? r : false;
        })
      } else {
        this.newPropertyMappingArray[i].propertyValueGridData.filter(r=>{
          r.mappedTo ? false : r;
        })
      }
    }
  }
}
