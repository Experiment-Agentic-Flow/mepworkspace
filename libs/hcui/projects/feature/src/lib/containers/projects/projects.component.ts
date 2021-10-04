import { Component, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  createToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
  defaultLinkToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { BehaviorSubject, Observable, Subject, combineLatest, of } from 'rxjs';
import { ProjectModel, ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { StateService } from '../../application-services/state.service';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { filter, take, takeUntil } from 'rxjs/operators';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  unsubscribe = new Subject();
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
  projectIdDeleting = null;  
  currentUserId: string;
  initialLoadDone = false;
  hideEstimatesWithoutAProjectLink$ = new BehaviorSubject(false);
  deleteTooltipText$ = new BehaviorSubject("");
  editTooltipText$ = new BehaviorSubject("");


  constructor(
    private translocoService: TranslocoService,
    private projectsGridConfig: ProjectsGridConfig,
    private projectsFacade: ProjectsFacade,
    private stateService: StateService,
    private router: Router,
    private confirmationDialog: ConfirmationDialog
  ) {
    this.isTrialUser$ = stateService.isTrialUser$;

    this.stateService.userId$.pipe(takeUntil(this.unsubscribe)).subscribe(userId => {
      this.currentUserId = userId;
    });

    this.setToolbarItems();
  }

  ngOnInit(): void {
    combineLatest([this.projectsFacade.allUserProjects$, this.stateService.hasEstimatesWithoutAProject$]).pipe(
      takeUntil(this.unsubscribe))
      .subscribe(([projects,hasEstimatesWithoutAProject]) => {
        this.hideEstimatesWithoutAProjectLink$.next(!hasEstimatesWithoutAProject);
        this.configureGridOptions();
        this.gridOptions.dataSource = projects;
        this.hasProjects = projects?.length > 0;
        if (!this.hasProjects) {
          this.setLoadingDone();
        }
        this.clearSelectedItem();
      });

    this.projectsFacade.projectStatus$
    .pipe(
      filter((status) => status === ProjectStatus.DeleteProjectFailed || status === ProjectStatus.DeleteProjectSuccess),
      takeUntil(this.unsubscribe))      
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
      .pipe(filter((status) => status && (status ===  ProjectStatus.DeleteAllEstimatesForProjectSuccess || status === ProjectStatus.DeleteAllEstimatesForProjectFailed)),
      takeUntil(this.unsubscribe))      
      .subscribe(_ => {
        if (this.initialLoadDone) {
          this.isDataLoaded = true;
        }
        this.projectIdDeleting = null;
      });

    this.stateService.clearSelectedEstimate();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  // This is meant to run:
  // 1. After initial load of projects and there are no projects
  // 2. Or if there are projects, after the grid is done rendering
  setLoadingDone = () => {
    if (!this.initialLoadDone) {
      this.isDataLoaded = true;
    }
    this.initialLoadDone = true;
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
    this.gridOptions.onContentReady = this.setLoadingDone;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultLinkToolbarItem,
        text: this.translocoService.translate('projects.estimatesWithoutProject'),
        id: 'estimatesWithoutProjectsLink',
        url: '/estimates/noproject',
        location: 'after',
        hideItem$: this.hideEstimatesWithoutAProjectLink$
      },
      {
        ...defaultDeleteToolbarItem,
        disableItem$: this.toolbarItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteProject(this.selectedProject);
        },
        tooltipText$: this.deleteTooltipText$
      },
      {
        ...defaultEditToolbarItem,
        disableItem$: this.toolbarItemDisabled$,
        itemClicked: (e) => {
          this.editProject();
        },
        tooltipText$: this.editTooltipText$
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
      {
        ...defaultLinkToolbarItem,
        text: this.translocoService.translate('projects.estimatesWithoutProject'),
        id: 'estimatesWithoutProjectsLink',
        url: '/estimates/noproject',
        location: 'after',
        hideItem$: this.hideEstimatesWithoutAProjectLink$
      },
      {
        ...defaultCreateToolbarItem,
        text: this.getCreateText(),
        id: 'createButton',
        itemClicked: (e) => {
          this.createProject();
        },
      }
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
    this.projectsFacade.clearSelectedProjectUsers();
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

      if (this.selectedProject.currentUserRole === "ADMIN"){
        this.toolbarItemDisabled$.next(false);
        this.deleteTooltipText$.next("");
        this.editTooltipText$.next("");
      }
      else{
        this.toolbarItemDisabled$.next(true);
        this.deleteTooltipText$.next(this.translocoService.translate('projects.dontHavePermissionToDeleteTheProject'));
        this.editTooltipText$.next(this.translocoService.translate('projects.dontHavePermissionToEditTheProject'));
      }
      
    }
  }

  clearSelectedItem() {
    this.mepGrid?.dxGrid?.instance?.deselectAll();
    this.selectedProject = undefined;
    this.projectsFacade.clearSelectedProjectUsers();
    this.projectsFacade.selectProject(undefined);
    this.toolbarItemDisabled$.next(true);
  }

  onRowDblClick = (e) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/estimates/${e.data.id}`);
  };
}
