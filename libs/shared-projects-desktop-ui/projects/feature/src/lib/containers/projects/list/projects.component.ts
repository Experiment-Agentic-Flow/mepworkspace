import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/projects/feature';
import { ProjectModel } from '@hcworkspace/shared/projects/model';
import { MEPToolbarItem, defaultSelectToolbarItem, defaultEditToolbarItem, defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridComponent } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';
import { combineLatest } from 'rxjs/operators';
import { DotNetRequestMessageService } from 'web-browser-bridge';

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
  toolbarItems$: Observable<MEPToolbarItem[]>;
  selectedProjectId: string;
  token: string;

  constructor(
    private projectsFacade: SharedProjectsDesktopUiProjectsFacade,
    private translocoService: TranslocoService,
    private messageHandler: DotNetRequestMessageService) {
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

    });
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

  createProject() {
    this.token = this.messageHandler.sendRequest('OnStartProjectCreate');
    this.projectsGrid.createProject();
  }

  selectProject() {
    this.messageHandler.sendRequest('OnProjectSelected', [this.selectedProjectId]);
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
          this.selectProject();
        },
        tooltipText$: this.selectTooltipText$
      },
      {
        ...defaultCreateToolbarItem,
        text: this.getCreateText(),
        id: 'createButton',
        itemClicked: (e) => {
          this.createProject();
        },
      },
    ]);
  }
}
