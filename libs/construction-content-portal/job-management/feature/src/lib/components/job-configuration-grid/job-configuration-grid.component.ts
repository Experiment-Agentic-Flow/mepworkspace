import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { defaultMEPGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { JobConfigurationGridColumnDefinition } from './configuration/job-configuration-grid-column-definition';
import { JobConfigurationGridConfig } from './configuration/job-configuration-grid-config';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { ImportedFileHeader } from '@hcworkspace/construction-content-portal/job-management/model';
import mockData from './../../assets/json/jobConfigurationMock1.json';
@Component({
  selector: 'mep-job-configuration-grid',
  templateUrl: './job-configuration-grid.component.html',
  styleUrls: ['./job-configuration-grid.component.scss'],
  providers: [JobConfigurationGridConfig, JobConfigurationGridColumnDefinition],
})

export class JobConfigurationGridComponent implements OnInit, OnDestroy {

  public gridOptions: MEPGridOptions = defaultMEPGridOptions;
  public addNewHeader$ = Observable<ImportedFileHeader>;
  private unsubscribe = new Subject<void>();

  constructor( private gridConfig: JobConfigurationGridConfig, private jobManagamentFacade: JobManagementFacade ) {}

  ngOnInit(): void {
    this.jobManagamentFacade.addNewHeader$.subscribe(res=> {
      if(res.importedFileHeader){
        let importedHeader = res.importedFileHeader;
        let insertIndex = mockData.findIndex(x=> x.importedFileHeader === importedHeader) + 1;
        mockData.splice(insertIndex, 0, res);
        this.gridOptions.sorting.mode = 'none';
      }
    });
    this.setupGridOptions();
  }

  public setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing!.mode = 'cell';
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling!.showScrollbar = 'onHover';
    this.gridOptions.dataSource = mockData;
    this.gridOptions.showBorders = false;
    this.gridOptions.hoverStateEnabled = false;
    this.gridOptions.showColumnLines = false;
    this.gridOptions.showRowLines = false;
    this.gridOptions.sorting.mode = 'single';
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
