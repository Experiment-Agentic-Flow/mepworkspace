import { Component, OnInit } from '@angular/core';
import { PropertyValueMappingAccordion } from '@hcworkspace/construction-content-portal/job-management/model';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-property-value-mapping',
  templateUrl: './property-value-mapping.component.html',
  styleUrls: ['./property-value-mapping.component.scss'],
})
export class PropertyValueMappingComponent implements OnInit {
  readonly translationBaseSelector = 'jobManagement';
  public propertyMappingValues: PropertyValueMappingAccordion[];
  private unsubscribe = new Subject<void>();

  constructor(private jobManagamentFacade: JobManagementFacade) {}

  ngOnInit(): void {
    this.loadJobsData();
  }

  public ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  private loadJobsData() {
    this.jobManagamentFacade.isAttributeValueMappingDialogVisible$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res) => {
        this.propertyMappingValues = res.attributeValueData;
      });
  }
}
