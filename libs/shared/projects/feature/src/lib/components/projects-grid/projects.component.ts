import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ProjectModel, ProjectStatus } from '@hcworkspace/hcui/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ProjectsGridConfig } from './configuration/projects-grid.config';

@Component({
  selector: 'mep-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsBaseComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() additionalGridToolbarItems: MEPToolbarItem[];
  @Input() additionalEmptyGridToolbarItems: MEPToolbarItem[];
  @Output() rowDbClickEvent = new EventEmitter();

  unsubscribe = new Subject();
  gridOptions: MEPGridOptions;
  hasProjects = false;
  isManageProjectPopUpVisible: boolean;
  isDataLoaded = false;
  isNewProject: boolean;
  selectedProject: ProjectModel;
  toolbarItems = [];
  toolbarItemDisabled$ = new BehaviorSubject(true);
  projectIdDeleting = null;
  currentUserId: string;
  initialLoadDone = false;
  deleteTooltipText$ = new BehaviorSubject('');
  editTooltipText$ = new BehaviorSubject('');

  constructor(
    private translocoService: TranslocoService,
    private projectsGridConfig: ProjectsGridConfig,
    private projectsFacade: ProjectsFacade,
    private stateService: StateService,
    private confirmationDialog: ConfirmationDialog
  ) {
    this.stateService.userId$.pipe(takeUntil(this.unsubscribe)).subscribe((userId) => {
      this.currentUserId = userId;
    });
  }

  ngOnInit(): void {
    this.setEmptyGridToolbarItems();

    this.projectsFacade.allUserProjects$.pipe(takeUntil(this.unsubscribe)).subscribe((projects) => {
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
        filter(
          (status) => status === ProjectStatus.DeleteProjectFailed || status === ProjectStatus.DeleteProjectSuccess
        ),
        takeUntil(this.unsubscribe)
      )
      .subscribe((status) => {
        this.isDataLoaded = true;
        this.projectIdDeleting = null;
      });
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
  };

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
        ...defaultDeleteToolbarItem,
        disableItem$: this.toolbarItemDisabled$,
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteProject(this.selectedProject);
        },
        tooltipText$: this.deleteTooltipText$,
      },
      {
        ...defaultEditToolbarItem,
        disableItem$: this.toolbarItemDisabled$,
        itemClicked: (e) => {
          this.editProject();
        },
        tooltipText$: this.editTooltipText$,
      },
      {
        ...defaultCreateToolbarItem,
        text: this.getCreateText(),
        id: 'createButton',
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
    if (this.additionalGridToolbarItems) {
      this.additionalGridToolbarItems.forEach((element) => {
        this.gridOptions.toolbarOptions.items.unshift(element);
      });
    }
  }

  ///////////////////////DO NOT DELETE /////////////////////////////////////////////////////////////
  //This will be reimplemented when creating an estimate from the project page is reintroduced
  // getProjectText(): string {
  //   return this.translocoService.translate('projects.project');
  // }

  // getEstimateText(): string {
  //   return this.translocoService.translate('projects.estimate');
  // }

  setEmptyGridToolbarItems() {
    this.toolbarItems = [
      {
        ...defaultCreateToolbarItem,
        text: this.getCreateText(),
        id: 'createButton',
        itemClicked: (e) => {
          this.createProject();
        },
      },
    ] as MEPToolbarItem[];
    if (this.additionalEmptyGridToolbarItems) {
      this.additionalEmptyGridToolbarItems.forEach((item) => {
        this.toolbarItems.unshift(item);
      });
    }
  }

  getCreateText(): string {
    return this.translocoService.translate('projects.createProject');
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

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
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
      this.projectsFacade.selectProject(this.selectedProject.id);

      if (this.selectedProject.currentUserRole === 'ADMIN') {
        this.toolbarItemDisabled$.next(false);
        this.deleteTooltipText$.next('');
        this.editTooltipText$.next('');
      } else {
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
    this.rowDbClickEvent.emit(e);
  };
}
