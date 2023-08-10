import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ProjectModel, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCreateToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { ProjectsGridConfig } from './configuration/projects-grid.config';
import { CustomGridOptions } from '@hcworkspace/sxui/procurement-projects/model';

@Component({
  selector: 'mep-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() additionalGridToolbarItems: MEPToolbarItem[];
  @Input() additionalEmptyGridToolbarItems: MEPToolbarItem[];
  @Input() isDeleteButtonHidden: boolean;
  @Input() customGridOptions: CustomGridOptions;
  @Output() rowDbClickEvent = new EventEmitter();
  @Output() editClickEvent = new EventEmitter();

  unsubscribe = new Subject();
  gridOptions: MEPGridOptions;
  hasProjects = false;
  isManageProjectPopUpVisible: boolean;
  isDataLoaded = false;
  isNewProject: boolean;
  selectedProject: ProjectModel;
  toolbarItems = [];
  toolbarItemDisabled$ = new BehaviorSubject(true);
  isRowSelected$ = new BehaviorSubject(false);
  projectIdDeleting = null;
  currentUserId: string;
  initialLoadDone = false;
  deleteTooltipText$ = new BehaviorSubject('');
  editTooltipText$ = new BehaviorSubject('');
  isProjectAddressVisible = false;
  addressUuid: string;

  constructor(
    private translocoService: TranslocoService,
    private projectsGridConfig: ProjectsGridConfig,
    private projectsFacade: ProjectsFacade,
    private stateService: StateService,
    private dialogService: MepDialogService
  ) {
    this.stateService.userId$.pipe(takeUntil(this.unsubscribe)).subscribe((userId) => {
      this.currentUserId = userId;
    });

    this.stateService.isProjectAddressVisible$.pipe(takeUntil(this.unsubscribe)).subscribe((data) => {
      this.isProjectAddressVisible = data;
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
    if (this.customGridOptions) {
      this.gridOptions.pager = this.customGridOptions.pager;
      this.gridOptions.paging = this.customGridOptions.paging;
    } else {
      this.gridOptions.paging.pageSize = 100;
    }
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.wordWrapEnabled = true;
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.width = '100%';
    this.gridOptions.columnResizingMode = 'nextColumn';
    this.gridOptions.onRowDblClick = this.onRowDblClick;
    this.gridOptions.onContentReady = this.setLoadingDone;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'projectsListsGrid' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        rowSelected$: this.isRowSelected$,
        disableItem$: this.toolbarItemDisabled$,
        hideItem$: of(this.isDeleteButtonHidden),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteProject(this.selectedProject);
        },
        tooltipText$: this.deleteTooltipText$,
      },
      {
        ...defaultEditToolbarItem,
        rowSelected$: this.isRowSelected$,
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
    ];
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate('projects.searchProject'),
    };
    this.setToolbarOrder();
  }

  setToolbarOrder() {
    if (this.additionalGridToolbarItems) {
      this.additionalGridToolbarItems.forEach((element) => {
        this.gridOptions.toolbarOptions.items.unshift(element);
      });
    }
  }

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

  createProject() {
    this.isNewProject = true;
    this.isManageProjectPopUpVisible = true;
    this.isRowSelected$.next(false);
  }

  editProject() {
    this.editClickEvent.emit(this.selectedProject.id);
    this.isNewProject = false;
    this.isManageProjectPopUpVisible = true;
  }

  deleteProject(project: ProjectModel) {
    const deleteDialog = this.dialogService.deleteConfirmation();

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.projectIdDeleting = project.id;
        this.projectsFacade.deleteProject(project.id);

        if (this.isProjectAddressVisible) {
          this.projectsFacade.deleteAddress(this.addressUuid);
        }

        this.isDataLoaded = false;
        this.isRowSelected$.next(false);
      }
    });
  }

  onProjectSelected(project: ProjectModel[]) {
    if (project?.length > 0) {
      this.isRowSelected$.next(true);
      this.selectedProject = project[0];
      this.projectsFacade.selectProject(this.selectedProject.id);

      this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe)).subscribe((project) => {
        this.addressUuid = project.address?.text;
      });

      if (this.isProjectAddressVisible) {
        this.projectsFacade.loadAddress(this.addressUuid);
      }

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
    this.isRowSelected$.next(false);
  }

  onRowDblClick = (e) => {
    this.rowDbClickEvent.emit(e);
  };
}
