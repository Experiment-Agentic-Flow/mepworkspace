import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/projects/feature';
import {
  defaultSelectToolbarItem, MEPToolbarItem
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridComponent } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { combineLatest } from 'rxjs/operators';

@Component({
  selector: 'mep-shared-projects-desktop-ui-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent implements OnInit {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Output() editClickEvent = new EventEmitter();

  unsubscribe = new Subject();
  toolbarItemDisabled$ = new BehaviorSubject(true);
  selectTooltipText$ = new BehaviorSubject('');
  editTooltipText$ = new BehaviorSubject('');
  isNewProject: boolean;
  additionalToolbarItems: MEPToolbarItem[];
  hasProjects = false;
  toolbarItems: MEPToolbarItem[];
  selectedProjectId: string;
  isManageProjectPopUpVisible: boolean;
  initialLoadDone = false;
  isDataLoaded = false;

  constructor(
    private projectsFacade: SharedProjectsDesktopUiProjectsFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.setProjectToolbarItems();
    this.projectsGrid.toolbarItemDisabled$
      .pipe(combineLatest(this.projectsFacade.selectedProjectId$, this.projectsFacade.allUserProjects$))
      .subscribe(([isDisabled, selectedProjectId, allUserProjects]) => {
        this.toolbarItemDisabled$.next(isDisabled);
        this.selectedProjectId = selectedProjectId;

        if (allUserProjects.length < 1) {
          this.projectsGrid.setEmptyGridToolbarItems();
        }
      });

    this.projectsGrid.setToolbarOrder = () => {
      this.setToolbarOrder();
    };
  }

  setToolbarOrder() {
    let items = this.projectsGrid.gridOptions.toolbarOptions.items;
    const additional = this.additionalToolbarItems;
    const createItem = items.find((x) => x.template === 'createAction');
    const editItem = items.find((x) => x.template === 'editAction');
    const selectItem = additional.find((x) => x.template === 'selectAction');

    createItem.itemClicked = (e) => {
      this.createProject(e);
    };

    editItem.itemClicked = (e) => {
      this.editProject(e);
    };

    this.projectsGrid.gridOptions.toolbarOptions.items = [editItem, selectItem, createItem];
    this.toolbarItems = this.projectsGrid.gridOptions.toolbarOptions.items;
  }

  onChildGridRowDblClick = (e) => {
    this.selectProject(e);
  };

  onCloseManageProjectPopup() {
    this.projectsGrid.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onEditClick(event) {
    this.projectsFacade.getProject(event);
  }

  editProject(e) {
    this.projectsGrid.editProject();
  }

  createProject(e) {
    this.projectsGrid.createProject();
  }

  selectProject(e) {
    // intentionally blank. This will call the CefSharp event.
  }

  setProjectToolbarItems() {
    this.additionalToolbarItems = [
      {
        ...defaultSelectToolbarItem,
        id: 'selectToolbarButton',
        disableItem$: this.toolbarItemDisabled$,
        text: this.translocoService.translate('procurementProjects.selectProject'),
        itemClicked: (e) => {
          this.selectProject(e);
        },
        tooltipText$: this.selectTooltipText$,
      },
    ];
  }
}
