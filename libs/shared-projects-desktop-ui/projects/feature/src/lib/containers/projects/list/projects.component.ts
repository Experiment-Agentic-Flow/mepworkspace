import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/projects/feature';
import { ProjectModel } from '@hcworkspace/shared/projects/model';
import { MEPToolbarItem, defaultSelectToolbarItem, defaultEditToolbarItem, defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridComponent } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';
import { withLatestFrom } from 'rxjs/operators';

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
  hasProjects = false;
  selectedProjectId: string;
  isManageProjectPopUpVisible: boolean;
  initialLoadDone = false;
  isDataLoaded = false;

  constructor(
    private projectsFacade: SharedProjectsDesktopUiProjectsFacade,
    private translocoService: TranslocoService) {
      this.setProjectToolbarItems();
    }

  ngOnInit(): void {
    this.projectsGrid.toolbarItemDisabled$
    .pipe(withLatestFrom(this.projectsFacade.selectedProjectId$))
    .subscribe(([isDisabled, selectedProjectId]) => {
      this.toolbarItemDisabled$.next(isDisabled);
      this.selectedProjectId = selectedProjectId;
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
    console.log(event);
    this.projectsFacade.getProject(event);
  }

  onProjectSelected(event) {
    console.log(event);
  }

  selectProject(e) {
    console.log("a", this.selectedProjectId);
    this.projectsFacade.selectProject(this.selectedProjectId);
  }

  getCreateText(): string {
    return this.translocoService.translate('procurementProjects.createProject');
  }

  setProjectToolbarItems() {
    this.toolbarItems$ = of([
      {
        ...defaultEditToolbarItem,
        id: 'editToolbarButton',
        disableItem$: this.toolbarItemDisabled$,
        itemClicked: (e) => {
          console.log(e);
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
          console.log(e);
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
    ]);
  }
}
