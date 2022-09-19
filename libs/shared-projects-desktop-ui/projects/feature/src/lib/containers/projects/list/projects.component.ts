import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { SharedProjectsDesktopUiProjectsFacade } from '@hcworkspace/shared-projects-desktop-ui/projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/projects/feature';
import { ProjectModel } from '@hcworkspace/shared/projects/model';
import { MEPToolbarItem, defaultSelectToolbarItem, defaultEditToolbarItem, defaultCreateToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { ProjectsGridConfig } from 'libs/shared/projects/feature/src/lib/components/projects-grid/configuration/projects-grid.config';
import { MEPGridComponent } from 'libs/shared/user-interface/mep-grid/src/lib/components/mep-grid/mep-grid.component';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';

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
  selectTooltipText$ = new BehaviorSubject('bogus');
  editTooltipText$ = new BehaviorSubject('edit bogus');
  isNewProject: boolean;
  toolbarItems$: Observable<MEPToolbarItem[]>;
  hasProjects = false;
  selectedProject: ProjectModel;
  isManageProjectPopUpVisible: boolean;
  initialLoadDone = false;
  isDataLoaded = false;

  constructor(
    private projectsFacade: SharedProjectsDesktopUiProjectsFacade,
    private translocoService: TranslocoService) {
      this.setProjectToolbarItems();
    }

  ngOnInit(): void {
    this.projectsGrid.toolbarItemDisabled$.subscribe((isDisabled) => {
      this.toolbarItemDisabled$.next(isDisabled);
      if(isDisabled) {
        console.log('disabled');
        this.selectTooltipText$.next('disabled'); //this.translocoService.translate('procurementProjects.selectProjectTooltip'));
        this.editTooltipText$.next('disabled'); //this.translocoService.translate('procurementProjects.selectProjectTooltip'));
      } else {
        console.log('enabled');
        this.selectTooltipText$.next('test');
        this.editTooltipText$.next('test');
      }
    });
  }

  // clearSelectedItem() {
  //   this.mepGrid?.dxGrid?.instance?.deselectAll();
  //   this.selectedProject = undefined;
  //   this.projectsFacade.clearSelectedProjectUsers();
  //   this.projectsFacade.selectProject(undefined);
  //   this.toolbarItemDisabled$.next(true);
  // }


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
    this.projectsFacade.selectProject(e.data.id);
    this.projectsGrid.selectedProject = e;
    //this.toolbarItemDisabled$.next(false);
    console.log(e);
  }

  // editProject() {
  //   this.editClickEvent.emit(this.selectedProject.id);
  //   this.isNewProject = false;
  //   this.isManageProjectPopUpVisible = true;
  // }
  
  getCreateText(): string {
    return this.translocoService.translate('procurementProjects.createProject');
  }

// getSelectTooltipText() {
//   if (!this.toolbarItemDisabled$.value) {
//     this.selectTooltipText$.next(this.translocoService.translate('procurementProjects.selectProjectTooltip'));
//   } else {
//     this.selectTooltipText$.next('');
//   }
//   return this.selectTooltipText$;
// }
  
  // createProject() {
  //   this.isNewProject = true;
  //   this.isManageProjectPopUpVisible = true;
  // }

  setProjectToolbarItems() {
    this.toolbarItems$ = of([
      {
        ...defaultEditToolbarItem,
        disableItem$: this.toolbarItemDisabled$, // ?? of(true),
        itemClicked: (e) => {
          this.projectsGrid.editProject();
        },
        tooltipText$: this.editTooltipText$,
      },
      {
        ...defaultSelectToolbarItem,
        disableItem$: this.toolbarItemDisabled$, //?? of(true),
        text: this.translocoService.translate('procurementProjects.selectProject'),
        // location: 'after',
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
    ]);
  }

}
