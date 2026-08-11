import { Component, EventEmitter, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/platform/projects/feature';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  defaultCreateToolbarItem,
  defaultSelectToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/spdui/projects/data-access';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { combineLatest } from 'rxjs/operators';

@Component({
  selector: 'mep-spdui-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProjectsComponent implements OnInit {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Output() editClickEvent = new EventEmitter();

  toolbarItemDisabled$ = new BehaviorSubject(true);
  selectTooltipText$ = new BehaviorSubject('');
  editTooltipText$ = new BehaviorSubject('');
  isNoProjectSelected$ = new BehaviorSubject(false);
  isNewProject: boolean;
  additionalToolbarItems: MEPToolbarItem[];
  hasProjects = false;
  toolbarItems: MEPToolbarItem[];
  selectedProjectId: string;
  token: string;

  constructor(
    private projectsFacade: SharedProjectsDesktopUiProjectsFacade,
    private translocoService: TranslocoService,
    private messageHandler: DotNetRequestMessageService
  ) {}

  ngOnInit(): void {
    this.setProjectToolbarItems();
    this.projectsGrid.toolbarItemDisabled$
      .pipe(combineLatest(this.projectsFacade.selectedProjectId$, this.projectsFacade.allUserProjects$))
      .subscribe(([isDisabled, selectedProjectId, allUserProjects]) => {
        this.toolbarItemDisabled$.next(isDisabled);
        this.selectedProjectId = selectedProjectId;
        this.isNoProjectSelected$.next(!selectedProjectId);
        this.setTooltips();

        if (allUserProjects.length < 1) {
          this.setEmptyGridToolbarItems();
        }
      });

    this.projectsGrid.setToolbarOrder = () => {
      this.setToolbarOrder();
    };
  }

  setTooltips() {
    if (this.toolbarItemDisabled$.value) {
      this.editTooltipText$.next(this.translocoService.translate('procurementProjects.editProjectDisabledTooltip'));
    } else {
      this.editTooltipText$.next(this.translocoService.translate('procurementProjects.editProjectTooltip'));
    }

    if (this.isNoProjectSelected$.value) {
      this.selectTooltipText$.next(this.translocoService.translate('procurementProjects.selectProjectTooltip'));
    } else {
      this.selectTooltipText$.next(this.translocoService.translate('procurementProjects.selectProject'));
    }
  }

  setEmptyGridToolbarItems() {
    this.projectsGrid.toolbarItems = [
      {
        ...defaultCreateToolbarItem,
        text: this.getCreateText(),
        id: 'createButton',
        itemClicked: (e) => {
          this.createProject();
        },
      },
    ] as MEPToolbarItem[];
  }

  getCreateText(): string {
    return this.translocoService.translate('projects.createProject');
  }

  setToolbarOrder() {
    let items = this.projectsGrid.gridOptions.toolbarOptions.items;
    const additional = this.additionalToolbarItems;
    const createItem = items.find((x) => x.template === 'createAction');
    const editItem = items.find((x) => x.template === 'editAction');
    const selectItem = additional.find((x) => x.template === 'selectAction');

    createItem.itemClicked = (e) => {
      this.createProject();
    };

    editItem.itemClicked = (e) => {
      this.editProject(e);
    };

    editItem.tooltipText$ = this.editTooltipText$;
    selectItem.tooltipText$ = this.selectTooltipText$;

    this.projectsGrid.gridOptions.toolbarOptions.items = [editItem, selectItem, createItem];
    this.toolbarItems = this.projectsGrid.gridOptions.toolbarOptions.items;
  }

  onChildGridRowDblClick = (e) => {
    this.selectProject();
  };

  onCloseManageProjectPopup() {
    this.projectsGrid.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onEditClick(event) {
    this.token = this.messageHandler.sendRequest('OnStartProjectEdit');
    this.projectsFacade.getProject(event);
  }

  editProject(e) {
    this.projectsGrid.editProject();
  }

  createProject() {
    this.token = this.messageHandler.sendRequest('OnStartProjectCreate');
    this.projectsGrid.createProject();
  }

  selectProject() {
    this.messageHandler.sendRequest('OnProjectSelected', [this.selectedProjectId]);
    this.projectsFacade.setSelectedProjectEvent({ event: 'OnProjectSelected', projectId: this.selectedProjectId });
  }

  setProjectToolbarItems() {
    this.additionalToolbarItems = [
      {
        ...defaultSelectToolbarItem,
        id: 'selectToolbarButton',
        disableItem$: this.isNoProjectSelected$,
        text: this.translocoService.translate('procurementProjects.selectProject'),
        itemClicked: (e) => {
          this.selectProject();
        },
        tooltipText$: this.selectTooltipText$,
      },
    ];
  }
}
