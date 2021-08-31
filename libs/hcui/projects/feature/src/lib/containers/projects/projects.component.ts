import { Component, OnInit } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  createToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { BehaviorSubject } from 'rxjs';
import { ProjectModel } from '@hcworkspace/hcui/projects/model';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  alive = true;
  gridOptions: MEPGridOptions;
  hasProjects = false;
  isManageProjectPopUpVisible: boolean;
  isDataLoaded = false;
  isNewEstimatesFeatureEnabled = false;
  isNewProject: boolean;
  selectedProject: ProjectModel;
  toolbarItems = [];
  toolbarItemDisabled$ = new BehaviorSubject(true);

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

    this.setToolbarItems();
  }

  ngOnInit(): void {
    this.projectsFacade.allUserProjects$.subscribe((projects) => {
      this.gridOptions.dataSource = projects;
      if (projects?.length > 0) {
        this.hasProjects = true;
      }
      // update the toolbars when the grid refreshes
      this.clearSelectedItem();
    });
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
    (this.gridOptions.width = '100%'),
      (this.gridOptions.columnResizingMode = 'nextColumn'),
      (this.gridOptions.toolbarOptions.items = [
        {
          ...defaultDeleteToolbarItem,
        },
        {
          ...defaultEditToolbarItem,
          disableItem$: this.toolbarItemDisabled$,
          itemClicked: (e) => {
            this.editProject();
          },
        },
        {
          ...defaultCreateToolbarItem,
          text: this.getCreateText(),
          id: 'createButton',
          itemClicked: (e) => {
            this.isNewProject = true;
            this.isManageProjectPopUpVisible = true;
          },
        },

        //This will be reimplemented when creating an estimate from the project page is reintroduced
        // {
        //   ...defaultDropDownButtonItem,
        //   text: this.getCreateText(),
        //   id: "createDropDownButton",
        //   items: [
        //     {
        //       id: "projectMenuItem",
        //       text: this.getProjectText(),
        //       itemClicked: (e) => {
        //         this.isNewProject = true;
        //         this.isManageProjectPopUpVisible = true;
        //       }
        //     },
        //     {
        //       id: "estimateMenuItem",
        //       text: this.getEstimateText(),
        //       itemClicked: (e) => {
        //        //e = {id: "estimate", text: "estimate"}
        //        throw new Error('Method not implemented.');
        //       }
        //     }

        //   ]
        // }
      ]);
  }

  setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCreateToolbarItem,
        text: this.getCreateText(),
        id: 'createButton',
        itemClicked: (e) => {
          this.isNewProject = true;
          this.isManageProjectPopUpVisible = true;
        },
      }),
    ] as MEPToolbarItem[];
  }

  getCreateText(): string {
    return this.translocoService.translate('projects.createProject');
  }

  // getProjectText(): string {
  //   return this.translocoService.translate('projects.project');
  // }

  // getEstimateText(): string {
  //   return this.translocoService.translate('projects.estimate');
  // }

  onCloseManageProjectPopup() {
    this.isManageProjectPopUpVisible = false;
  }

  editProject() {
    this.isNewProject = false;
    this.isManageProjectPopUpVisible = true;
  }

  onProjectSelected(project: ProjectModel[]) {
    if (project?.length > 0) {
      this.selectedProject = project[0];
      this.toolbarItemDisabled$.next(false);
    }
  }

  clearSelectedItem() {
    this.selectedProject = undefined;
    this.toolbarItemDisabled$.next(true);
  }
}
