import { Breadcrumb, SharedUserInterfaceMepNavigationBreadcrumbsModule } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { SharedPlatformProjectsFeatureModule, ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/platform/projects/feature';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  SharedUserInterfaceMepToolbarModule,
  defaultSelectToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject } from 'rxjs';
import { combineLatest } from 'rxjs/operators';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { Router } from '@angular/router';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { AdditionalProjectFieldsComponent } from './additional-project-fields/additional-project-fields.component';
import { SharedPlatformProjectsDataAccessModule } from '@hcworkspace/shared/platform/projects/data-access';
import { SharedPlatformProjectsModelModule } from '@hcworkspace/shared/platform/projects/model';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'mep-csui-projects',
  templateUrl: './hvac-projects.component.html',
  styleUrls: ['./hvac-projects.component.scss'],
  standalone: true,
  imports: [
    SharedPlatformProjectsFeatureModule,
    SharedPlatformProjectsModelModule,
    SharedUserInterfaceMepToolbarModule,
    SharedPlatformProjectsDataAccessModule,
    SharedUserInterfaceMepToolbarModule,
    AdditionalProjectFieldsComponent,
    SharedUserInterfaceMepNavigationBreadcrumbsModule
  ],
})
export class HvacProjectsComponent implements OnInit {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Output() editClickEvent = new EventEmitter();

  breadcrumbs: Breadcrumb[] = [];
  unsubscribe = new Subject<void>();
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
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private projectsFacade: ProjectsFacade,
    private translocoService: TranslocoService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.setProjectToolbarItems();
    this.projectsGrid.toolbarItemDisabled$
      .pipe(combineLatest(this.projectsFacade.selectedProjectId$, this.projectsFacade.allUserProjects$))
      .subscribe(([isDisabled, selectedProjectId, allUserProjects]) => {
        this.toolbarItemDisabled$.next(isDisabled);
        this.selectedProjectId = selectedProjectId;
        this.isNoProjectSelected$.next(!selectedProjectId);
        this.setTooltips();
      });

    this.projectsGrid.setToolbarOrder = () => {
      this.setToolbarOrder();
    };

    this.setupBreadcrumbs();
  }

  setupBreadcrumbs() {
    this.breadcrumbs.push({
      id: 'landingPageBreadcrumb',
      name: this.translocoService.translate('hvacStandards.navigation.landing'),
      path: '/'
    });
    this.breadcrumbs.push({
      id: 'projectsPageBreadcrumb',
      name: this.translocoService.translate('hvacStandards.navigation.projects'),
      path: '/projects'
    });
  }

  setTooltips() {
    if (this.toolbarItemDisabled$.value) {
      this.editTooltipText$.next(this.translocoService.translate('hvacStandards.projects.tooltips.editProjectDisabled'));
    } else {
      this.editTooltipText$.next(this.translocoService.translate('hvacStandards.projects.tooltips.editProject'));
    }

    if (this.isNoProjectSelected$.value) {
      this.selectTooltipText$.next(this.translocoService.translate('hvacStandards.projects.tooltips.selectProjectDisabled'));
    }
    else {
      this.selectTooltipText$.next(this.translocoService.translate('hvacStandards.projects.tooltips.selectProject'));
    }
  }

  setToolbarOrder() {
    let items = this.projectsGrid.gridOptions.toolbarOptions.items;
    const additional = this.additionalToolbarItems;
    const createItem = items.find((x) => x.template === 'createAction');
    const editItem = items.find((x) => x.template === 'editAction');
    const selectItem = additional.find((x) => x.template === 'selectAction');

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
    this.projectsFacade.getProject(event);
  }

  editProject(e) {
    this.projectsGrid.editProject();
  }

  selectProject() {
    this.hvacStandardsFacade.setSelectedProject(this.selectedProjectId);
    this.router.navigate(['projects', this.selectedProjectId, 'standards']);
  }

  setProjectToolbarItems() {
    this.additionalToolbarItems = [
      {
        ...defaultSelectToolbarItem,
        id: 'selectToolbarButton',
        disableItem$: this.isNoProjectSelected$,
        text: this.translocoService.translate('projects.selectProject'),
        itemClicked: (e) => {
          this.selectProject();
        },
        tooltipText$: this.selectTooltipText$,
      },
    ];
  }
}
