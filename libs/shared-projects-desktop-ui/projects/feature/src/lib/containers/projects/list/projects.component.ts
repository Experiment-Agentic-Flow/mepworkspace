import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/projects/feature';
import { ProjectModel } from '@hcworkspace/shared/projects/model';
import { MEPToolbarItem, defaultSelectToolbarItem, defaultEditToolbarItem, defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridComponent } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';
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
  toolbarItems$: Observable<MEPToolbarItem[]>;
  toolbarItems: [];
  hasProjects = false;
  selectedProjectId: string;
  isManageProjectPopUpVisible: boolean;
  initialLoadDone = false;
  isDataLoaded = false;

  constructor(
    private projectsFacade: SharedProjectsDesktopUiProjectsFacade,
    private translocoService: TranslocoService) {
    }

  ngOnInit(): void {
    this.setProjectToolbarItems();
    this.projectsGrid.toolbarItemDisabled$
    .pipe(combineLatest(this.projectsFacade.selectedProjectId$, this.projectsFacade.allUserProjects$))
    .subscribe(([isDisabled, selectedProjectId, allUserProjects]) => {
      this.toolbarItemDisabled$.next(isDisabled);
      this.selectedProjectId = selectedProjectId;

      if(allUserProjects.length < 1) {
        this.projectsGrid.setEmptyGridToolbarItems();
      }
      else {
        this.projectsGrid.toolbarItems = this.toolbarItems;
        (this.projectsGrid as any).configureGridOptions();
      }
    });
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

  selectProject(e) {
    // intentionally blank. This will call the CefSharp event.
  }

  getCreateText(): string {
    return this.translocoService.translate('procurementProjects.createProject');
  }

  setProjectToolbarItems() {
    this.toolbarItems = <any>[
      {
        ...defaultEditToolbarItem,
        id: 'editToolbarButton',
        disableItem$: this.toolbarItemDisabled$,
        itemClicked: (e) => {
          this.projectsGrid.editProject();
        },
        tooltipText$: this.editTooltipText$,
      },
      {
        ...defaultSelectToolbarItem,
        id: 'selectToolbarButton',
        disableItem$: this.toolbarItemDisabled$,
        text: this.translocoService.translate('procurementProjects.selectProject'),
        itemClicked: (e) => {
          this.selectProject(e);
        },
        tooltipText$: this.selectTooltipText$
      },
      {
        ...defaultCreateToolbarItem,
        text: this.getCreateText(),
        id: 'createButton',
        itemClicked: (e) => {
          this.projectsGrid.createProject();
        },
      },
    ];
  }
}
