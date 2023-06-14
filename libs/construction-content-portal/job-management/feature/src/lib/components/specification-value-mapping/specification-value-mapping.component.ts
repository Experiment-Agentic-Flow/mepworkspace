import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  FilterStatusEnum,
  SpecificationPropertyValueMappingAccordion,
  SpecificationPropertyValueMappingGrid,
  MapStatusEnum,
} from '@hcworkspace/construction-content-portal/job-management/model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MappedToModel } from '@hcworkspace/construction-content-portal/job-management/model';
import { TranslocoService } from '@ngneat/transloco';
import { custom } from 'devextreme/ui/dialog';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import specificationValueMappingMock from '../../assets/json/specificationValueMappingMock.json';
import mappedToMock from '../../assets/json/mappedToProperty.json';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'mep-specification-value-mapping',
  templateUrl: './specification-value-mapping.component.html',
  styleUrls: ['./specification-value-mapping.component.scss'],
})
export class SpecificationValueMappingComponent implements OnInit {
  readonly translationBaseSelector = 'jobManagement';
  public filterOptions = ['Show All', 'Mapped', 'Not Mapped'];
  public specificationPropertyMappingValues: SpecificationPropertyValueMappingAccordion[];
  public newSpecificationPropertyMappingArray: SpecificationPropertyValueMappingAccordion[];
  public filteredValue: string = FilterStatusEnum.ShowAll;
  public breadcrumbList: Breadcrumb[] = [];
  public disabledCompleteFlag: boolean = true;
  public mappedTo: MappedToModel[];
  public closeDropdown = null;
  public isUOMDialogVisible: boolean = false;
  public uomDescription: string = '';
  public uomValue: string = '';
  public dialogFns: DialogFnsType = { alert, custom };
  public newSpecification: SpecificationPropertyValueMappingGrid;

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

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
    this.specificationPropertyMappingValues.filter((val) => {
      val.mappedStatus = true;
      val.specificationPropertyValueGridData.filter((row) => {
        if (!row.specificationValue || !row.specificationUOM) {
          val.mappedStatus = false;
          return;
        }
      });
      if (!val.mappedStatus) {
        this.disabledCompleteFlag = true;
        return;
      }
    })
    this.filterPropertyMappingData();
  }

  public filterPropertyMappingData(): void {
    this.newSpecificationPropertyMappingArray = this.specificationPropertyMappingValues.filter((res) => {
      switch (this.filteredValue) {
        case FilterStatusEnum.ShowAll:
          return this.specificationPropertyMappingValues;
        case FilterStatusEnum.Mapped:
          if (res.mappedStatus) {
            return res;
          }
          break;
        case FilterStatusEnum.NotMapped:
          if (!res.mappedStatus) {
            return res;
          }
          break;
      }
    });
  }

  public resetNewUomValues() {
    this.uomDescription = '';
    this.uomValue = '';
  }

  public onAddNewUOMDialogOpen(cell) {
    this.newSpecification = cell.data;
    this.resetNewUomValues();
    this.isUOMDialogVisible = true;
    // Manually closing ng-select dropdown on button click inside dropdown
    this.closeDropdown = false;
    setTimeout(() => {
      // Resetting the 'isOpen' dropdown value
      this.closeDropdown = null;
    }, 500);
  }

  public disabledSubmitButton() {
    return this.uomDescription && this.uomValue ? false : true;
  }

  public onAddNewUOMDialogClose() {
    this.isUOMDialogVisible = false;
  }

  public onSubmitNewPropertyValue() {
    this.newSpecification.specificationUOM = this.uomValue;
    this.newSpecification.mapStatus = MapStatusEnum.PendingApproval;
    this.updateMappedStatus();
    this.onAddNewUOMDialogClose();

    const message: string = this.translocoService.translate('jobManagement.requestSubmitted');
    this.toastService.success(message, 'newPropertyAddedToastSuccess');
  }

  private loadJobsData(): void {
    this.specificationPropertyMappingValues = specificationValueMappingMock;
    this.newSpecificationPropertyMappingArray = this.specificationPropertyMappingValues;
    this.mappedTo = mappedToMock;
  }

  public canDeactivate() {
    const result = this.dialogFns
      .custom({
        title: this.translocoService.translate(`jobManagement.confirmation`),
        messageHtml: this.translocoService.translate(`jobManagement.exitScreenConfirmMessage`),
        buttons: [
          {
            text: this.translocoService.translate(`jobManagement.no`),
            elementAttr: { class: 'modal-blue-button' },
            onClick: () => {
              return false;
            },
          },
          {
            text: this.translocoService.translate(`jobManagement.yes`),
            onClick: () => {
              return true;
            },
          },
        ],
        showTitle: true,
      })
      .show();
    return result.then((dialogResult) => {
      return dialogResult;
    });
  }
}
