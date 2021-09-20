import { Component, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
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
import { BehaviorSubject, Observable, of } from 'rxjs';
import { ProjectModel, ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { StateService } from '../../application-services/state.service';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { filter, take } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  alive = true;
  gridOptions: MEPGridOptions;
  hasProjects = false;
  isManageProjectPopUpVisible: boolean;
  isDataLoaded = false;
  isNewEstimatesFeatureEnabled = false;
  isNewProject: boolean;
  isTrialUser$: Observable<boolean>;
  selectedProject: ProjectModel;
  toolbarItems = [];
  toolbarItemDisabled$ = new BehaviorSubject(true);
  projectIdDeleting = null

  constructor(
    private translocoService: TranslocoService,
    private projectsGridConfig: ProjectsGridConfig,
    private projectsFacade: ProjectsFacade,
    private stateService: StateService,
    private router: Router,
    private confirmationDialog: ConfirmationDialog
  ) {
    this.isTrialUser$ = stateService.isTrialUser$;

    this.configureGridOptions();

    this.isDataLoaded = true;
    this.stateService.accountId$.subscribe((accountId) => {
      this.projectsFacade.setCustomersConnectLicenseId(accountId);
      this.projectsFacade.loadCustomerProjects(accountId);
    });

    this.setToolbarItems();
  }

  ngOnInit(): void {
    this.projectsFacade.allUserProjects$.subscribe((projects) => {
      this.gridOptions.dataSource = projects;
      this.hasProjects = projects?.length > 0;
      this.isDataLoaded = true;
      this.clearSelectedItem();
    });

    this.projectsFacade.projectStatus$
    .pipe(filter((status) => status === ProjectStatus.DeleteProjectFailed || status === ProjectStatus.DeleteProjectSuccess))
    .subscribe((status) => {
      if (status === ProjectStatus.DeleteProjectSuccess){
        //delete all estimates associated with the project
        if (this.projectIdDeleting){
          this.stateService.deleteAllEstimatesForProject(this.projectIdDeleting);
        }
        else{
          this.isDataLoaded = true;
          this.projectIdDeleting = null;
        }
      }
      else {
        this.isDataLoaded = true;
        this.projectIdDeleting = null;
      }
      
    });

    this.stateService.estimatesForProjectStatus$
      .pipe(filter((status) => status && (status ===  ProjectStatus.DeleteAllEstimatesForProjectSuccess || status === ProjectStatus.DeleteAllEstimatesForProjectFailed)))
      .subscribe(_ => {
        this.isDataLoaded = true;
        this.projectIdDeleting = null;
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
    this.gridOptions.width = '100%';
    this.gridOptions.columnResizingMode = 'nextColumn';
    this.gridOptions.onRowDblClick = this.onRowDblClick;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.toolbarItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteProject(this.selectedProject);
        },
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
        disableItem$: this.isTrialUser$,
        tooltipText: this.getCreateTooltip(),
        itemClicked: (e) => {
          this.createProject();
        },
      },

      ///////////////////////DO NOT DELETE /////////////////////////////////////////////////////////////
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
    ];
  }

  ///////////////////////DO NOT DELETE /////////////////////////////////////////////////////////////
  //This will be reimplemented when creating an estimate from the project page is reintroduced
  // getProjectText(): string {
  //   return this.translocoService.translate('projects.project');
  // }

  // getEstimateText(): string {
  //   return this.translocoService.translate('projects.estimate');
  // }

  setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultCreateToolbarItem,
        text: this.getCreateText(),
        id: 'createButton',
        itemClicked: (e) => {
          this.createProject();
        },
      }),
    ] as MEPToolbarItem[];
  }

  getCreateText(): string {
    return this.translocoService.translate('projects.createProject');
  }

  getCreateTooltip(): string {
    let tooltipText: string;
    this.isTrialUser$.pipe(take(1)).subscribe(data => {
      if(data){
        tooltipText = this.translocoService.translate('projects.createDisabledTooltip');
      }
    });
    return tooltipText;
  }

  onCloseManageProjectPopup() {
    this.isManageProjectPopUpVisible = false;
  }

  createProject() {
    this.isNewProject = true;
    this.isManageProjectPopUpVisible = true;
  }

  editProject() {
    this.isNewProject = false;
    this.isManageProjectPopUpVisible = true;
  }

  deleteProject(project: ProjectModel) {
    const deleteDialog = this.confirmationDialog.deleteConfirmation();

      deleteDialog.afterClosed$.subscribe(dialogResult => {
        if (dialogResult) {
          this.projectIdDeleting = project.id;
          this.projectsFacade.deleteProject(project.id);
          this.isDataLoaded = false;
        }
      });
  }

  onProjectSelected(project: ProjectModel[]) {
    if (project?.length > 0) {
      this.selectedProject = project[0];
      this.toolbarItemDisabled$.next(false);
    }
  }

  clearSelectedItem() {
    this.mepGrid?.dxGrid?.instance?.deselectAll();
    this.selectedProject = undefined;
    this.projectsFacade.selectProject(undefined);
    this.toolbarItemDisabled$.next(true);
  }

  onRowDblClick = (e) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/estimates/${e.data.id}`);
  };
}
