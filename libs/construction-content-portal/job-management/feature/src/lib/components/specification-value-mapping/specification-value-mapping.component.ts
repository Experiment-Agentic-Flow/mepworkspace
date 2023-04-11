import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { FilterStatusEnum, SpecificationPropertyValueMappingAccordion, NewPropertyValueDialog } from '@hcworkspace/construction-content-portal/job-management/model';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MappedToModel } from '@hcworkspace/construction-content-portal/job-management/model';
import specificationValueMappingMock from '../../assets/json/specificationValueMappingMock.json';
import mappedToMock from '../../assets/json/mappedToProperty.json';

@Component({
  selector: 'mep-specification-value-mapping',
  templateUrl: './specification-value-mapping.component.html',
  styleUrls: ['./specification-value-mapping.component.scss']
})

export class SpecificationValueMappingComponent implements OnInit {
  readonly translationBaseSelector = 'jobManagement';
  public filterOptions = ['Show All', 'Mapped', 'Not Mapped'];
  public specificationPropertyMappingValues: SpecificationPropertyValueMappingAccordion[];
  public newSpecificationPropertyMappingArray: SpecificationPropertyValueMappingAccordion[];
  public filteredValue: string = "Filter";
  public dataGridInstance = [];
  public breadcrumbList: Breadcrumb[] = [];
  public disabledCompleteFlag: boolean = true;
  public isAddNewPropertyValueDialogVisible$: Observable<NewPropertyValueDialog>
  public isToastVisibleFlag = false;
  public mappedTo: MappedToModel[];
  public closeDropdown = null;
  public isUOMDialogVisible: boolean = false;
  public uomDescription: string = "";
  public uomValue: string = "";
  constructor(private router: Router, private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.loadJobsData();
    this.breadcrumbList = this.router.getCurrentNavigation()?.extras?.state?.breadCrumbs;
    if (!this.breadcrumbList) {
      this.breadcrumbList = JSON.parse(localStorage.getItem('breadCrumbs'));
    }
    this.updateMappedStatus();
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
    this.filterPropertyMappingData();
  }

  public updateMappedStatus(): void {
    this.disabledCompleteFlag = false;
    this.specificationPropertyMappingValues.filter(val => {
      val.mappedStatus = true;
      val.specificationPropertyValueGridData.filter(row => {
        if (!row.specificationValue || !row.specificationUOM) {
          val.mappedStatus = false;
          return
        }
      })
      if (!val.mappedStatus) {
        this.disabledCompleteFlag = true;
        return
      }
    })
  }

  public filterPropertyMappingData(): void {
    this.newSpecificationPropertyMappingArray = this.specificationPropertyMappingValues.filter(res => {
      switch (this.filteredValue) {
        case FilterStatusEnum.ShowAll:
          return this.specificationPropertyMappingValues;
          break
        case FilterStatusEnum.Mapped:
          if (res.mappedStatus) {
            return res
          }
          break
        case FilterStatusEnum.NotMapped:
          if (!res.mappedStatus) {
            return res
          }
          break
      }
    });
  }

  // Using static toaster until API's are ready
  public isToastVisible(eve: boolean) {
    this.isToastVisibleFlag = eve;
  }

  public onAddNewUOMDialogOpen(cell) {
    this.isUOMDialogVisible = true;
    // Manually closing ng-select dropdown on button click inside dropdown
    this.closeDropdown = false;
    setTimeout(() => {
    // Resetting the 'isOpen' dropdown value
      this.closeDropdown = null;
    }, 500);
  }

  public disabledSubmitButton() {
    return (this.uomDescription && this.uomValue) ? false : true;
  }

  public onAddNewUOMDialogClose() {
    this.isUOMDialogVisible = false;
  }

  public onSubmitNewPropertyValue(){
    this.onAddNewUOMDialogClose();
  }

  private loadJobsData(): void {
    this.specificationPropertyMappingValues = specificationValueMappingMock;
    this.newSpecificationPropertyMappingArray = this.specificationPropertyMappingValues;
    this.isAddNewPropertyValueDialogVisible$ = this.jobManagamentFacade.isAddNewPropertyValueDialogVisible$;
    this.mappedTo = mappedToMock;
  }

}
