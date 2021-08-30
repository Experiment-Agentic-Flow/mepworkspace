import * as $ from 'jquery';
import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import {
  defaultDeleteToolbarItem,
  defaultDropDownButtonItem,
  defaultEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { ProjectsFacade } from  '@hcworkspace/hcui/projects/data-access';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent implements OnInit {

  alive = true;
  gridOptions: MEPGridOptions;
  isCreateProjectPopUpVisible: boolean;
  isDataLoaded = false;
  isNewEstimatesFeatureEnabled = false;

  constructor(
    private translocoService: TranslocoService,
    private projectsGridConfig: ProjectsGridConfig,
    private projectsFacade: ProjectsFacade,
    private stateService: StateService
    ) {
    this.configureGridOptions();

    this.isDataLoaded = true;
    this.stateService.accountId$.subscribe((accountId) => {
      this.projectsFacade.setCustomersConnectLicenseId(accountId);
    });

    this.projectsFacade.loadCustomerProjects();
   }

  ngOnInit(): void {
    this.projectsFacade.allUserProjects$.subscribe((projects) => {
      this.gridOptions.dataSource = projects;
    })
  }

  ngOnDestroy() {
    this.alive = false;
  }

  private configureGridOptions() {
    this.gridOptions = this.projectsGridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.width = '100%',
    this.gridOptions.columnResizingMode = 'nextColumn',
    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
      },
      {
        ...defaultEditToolbarItem,
      },
     {
        ...defaultDropDownButtonItem,
        text: this.getCreateText(),
        id: "createDropDownButton",
        items: [
          {
            id: "projectMenuItem",
            text: this.getProjectText(),
            itemClicked: (e) => {
              this.isCreateProjectPopUpVisible = true;
            }
          },
          {
            id: "estimateMenuItem",
            text: this.getEstimateText(),
            itemClicked: (e) => {
             //e = {id: "estimate", text: "estimate"}
             throw new Error('Method not implemented.');
            }
          }

        ]
      }


    ];
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const noDataContainer = $('#noDataContainer');

      setTimeout(() => {
        noDataSpan.html(noDataContainer.html());
      }, 100);
    }
  }

  getCreateText(): string {
    return this.translocoService.translate('projects.create');
  }

  getProjectText(): string {
    return this.translocoService.translate('projects.project');
  }

  getEstimateText(): string {
    return this.translocoService.translate('projects.estimate');
  }

  onCloseCreateProjectPopup() {
    this.isCreateProjectPopUpVisible = false;
  }
}
