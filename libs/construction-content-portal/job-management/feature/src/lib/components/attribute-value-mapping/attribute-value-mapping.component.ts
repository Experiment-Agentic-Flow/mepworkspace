import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { DialogNameEnum, PropertyValueMappingAccordion } from '@hcworkspace/construction-content-portal/job-management/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-attribute-value-mapping',
  templateUrl: './attribute-value-mapping.component.html',
  styleUrls: ['./attribute-value-mapping.component.scss']
})
export class AttributeValueMappingComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement';
  public filterOptions = ['Show All', 'Mapped', 'Not Mapped'];
  public propertyMappingValues: PropertyValueMappingAccordion[];
  private unsubscribe = new Subject<void>();
  public filteredValue: string = "";

  constructor(private jobManagamentFacade: JobManagementFacade) { }

  ngOnInit(): void {
    this.loadJobsData();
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

  public onAttributeValueMappingDialogClose(): void {
    let confirmDialogObj = {
      flag: true,
      parentName: DialogNameEnum.AttributeValueMapping
    }
    this.jobManagamentFacade.handleConfirmationDialog(confirmDialogObj);
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  test() {
    this.propertyMappingValues.forEach(res=>{
      res.propertyValueGridData.filter(r=>{
        r.mapStatus === "User Input"
      })
    })
    console.log(this.propertyMappingValues)
  }

  public onItemClick(event) {
    this.filteredValue = event.itemData;

  }


  public loadJobsData() {
    this.jobManagamentFacade.isAttributeValueMappingDialogVisible$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res) => {
        this.propertyMappingValues = res.attributeValueData;
      });
  }

}
