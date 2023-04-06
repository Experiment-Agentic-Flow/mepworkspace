import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { PropertyValueMappingAccordion } from '@hcworkspace/construction-content-portal/job-management/model';
import { DialogNameEnum } from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import coreValueMappingMock from '../../assets/json/coreValueMappingMock.json';
@Component({
  selector: 'mep-core-value-mapping',
  templateUrl: './core-value-mapping.component.html',
  styleUrls: ['./core-value-mapping.component.scss']
})
export class CoreValueMappingComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement';
  public filterOptions = ['Show All', 'Mapped', 'Not Mapped'];
  public propertyMappingValues :PropertyValueMappingAccordion[];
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
    this.propertyMappingValues = coreValueMappingMock;
  }
}
