import { Component, OnInit } from '@angular/core';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { DialogNameEnum } from '@hcworkspace/construction-content-portal/job-management/model';

@Component({
  selector: 'mep-attribute-value-mapping',
  templateUrl: './attribute-value-mapping.component.html',
  styleUrls: ['./attribute-value-mapping.component.scss']
})
export class AttributeValueMappingComponent implements OnInit {

  readonly translationBaseSelector = 'jobManagement';
  public filterOptions = ['Show All', 'Mapped', 'Not Mapped'];

  constructor(private jobManagamentFacade: JobManagementFacade ) { }

  ngOnInit(): void {
  }

  // Downloading some sample file until backend is ready
  public downloadSourceFile(){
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

}
