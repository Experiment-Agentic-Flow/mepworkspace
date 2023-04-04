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
  public filteredValue: string = "";
  public breadcrumbList: Breadcrumb[] = [];

  constructor(private router: Router) { }

  ngOnInit(): void {
    this.loadJobsData();
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if (!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
  }

  // Downloading some sample file until backend is ready
  public downloadSourceFile() {
    const link = document.createElement('a');
    link.setAttribute('target', '_blank');
    link.setAttribute('href', '');
    link.setAttribute('download', `sample.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  public onItemClick(event) {
    this.filteredValue = event.itemData;

  }

  private loadJobsData() {
    this.propertyMappingValues = attributeValueMappingMock;
  }
}
