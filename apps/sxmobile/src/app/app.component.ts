import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import DevExpress from 'devextreme';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { ProjectsService } from '@hcworkspace/sxmobile/projects/feature';
import { validateDevExtremeLicense } from 'devextreme-validator';
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {
  tabletView = false;
  private unsubscribe = new Subject<void>();
  selectedProjectId: string;
  allUserProjectsItems: ProcurementProject[];
  showSpinner: boolean;

  constructor(
    private router: Router,
    private navigationStateService: NavigationStateService,
    private projectsFacade: SxmobileProjectsFacade,
    private projectsService: ProjectsService
  ) {}

  ngOnInit() {
    this.tabletView = this.navigationStateService.tabletView;
    this.navigationStateService.projectId$.subscribe((projectId) => {
      if (projectId) {
        this.showSpinner = true;

        this.projectsService.loadAllProjects().finally(() => {
          this.showSpinner = false;
        });

        this.selectedProjectId = projectId;
      }
    });

    this.projectsFacade.allUserProjectsItems$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((projects: ProcurementProject[]) => {
        this.allUserProjectsItems = [...projects];

        const selectedProject = this.getProjectById(this.selectedProjectId);
        this.projectsFacade.setSelectedProject(selectedProject);
        this.showSpinner = false;
      });

    this.navigationStateService.clickedIcon$.subscribe((iconName) => {
      if (iconName === 'search') {
        this.router.navigate([`/projects/${this.selectedProjectId}/quick-list`]);
        this.showSpinner = true;
      }
    });
  }

  projectsDropdownVisible() {
    return this.navigationStateService.projectsDropdownVisible;
  }

  changeProject(e: ValueChangedEvent) {
    this.router.navigate([`/projects/${e.value}`]);
    this.showSpinner = true;
  }

  getProjectById(projectId: string): ProcurementProject {
    return this.allUserProjectsItems?.find((project) => project.id === projectId);
  }

  onContentReady(e: any) {
    const overlayWrapper = e?.component?._popup?.$wrapper();
    if (overlayWrapper) {
      overlayWrapper.attr('id', 'headerDropdownOverlay');
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
