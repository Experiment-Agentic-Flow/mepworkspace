import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PropertyValueMappingAccordion } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import attributeValueMappingMock from '../../assets/json/attributeValueMappingMock.json';
@Component({
  selector: 'mep-attribute-value-mapping',
  templateUrl: './attribute-value-mapping.component.html',
  styleUrls: ['./attribute-value-mapping.component.scss']
})
export class AttributeValueMappingComponent implements OnInit {
  readonly translationBaseSelector = 'jobManagement';
  public filterOptions = ['Show All', 'Mapped', 'Not Mapped'];
  public propertyMappingValues: PropertyValueMappingAccordion[];
  public filteredValue: string = "Filter";
  public breadcrumbList: Breadcrumb[] = [];
  public disabledCompleteFlag: boolean = true;

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.loadJobsData();
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if (!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
    this.receiveMappedToColumn();
  }

  // Downloading some sample file until backend is ready
  public downloadSourceFile(): void {
    const link = document.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', '');
    link.setAttribute('download', `sample.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  public onItemClick(event): void {
    this.filteredValue = event.itemData;
  }

  public receiveMappedToColumn(): void {
    this.disabledCompleteFlag = false;
    this.propertyMappingValues.filter(val=>{
      val.mappedStatus = true;
      val.propertyValueGridData.filter(row=>{
        if(!row.mappedTo){
          val.mappedStatus = false;
          return
        }
      })
      if(!val.mappedStatus) {
        this.disabledCompleteFlag = true;
        return
      }
    })
  }

  private loadJobsData(): void {
    this.propertyMappingValues = attributeValueMappingMock;
  }

}
