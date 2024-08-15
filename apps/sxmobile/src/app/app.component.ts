import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import DevExpress from 'devextreme';
import { NavigationStateService } from './module-services/navigation-state.service';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;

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

  constructor(
    private router: Router,
    private navigationStateService: NavigationStateService,
    private projectsFacade: SxmobileProjectsFacade
  ) {}

  ngOnInit() {
    this.tabletView = this.navigationStateService.tabletView;
    this.navigationStateService.projectId$.subscribe((projectId) => {
      if (projectId) {
        const selectedProject = this.getProjectById(projectId);

        this.selectedProjectId = projectId;

        this.projectsFacade.setSelectedProject(selectedProject);
      }
    });

    this.projectsFacade.allUserProjectsItems$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((projects: ProcurementProject[]) => {
        this.allUserProjectsItems = [...projects];
      });
  }

  projectsDropdownVisible() {
    return this.navigationStateService.projectsDropdownVisible;
  }

  changeProject(e: ValueChangedEvent) {
    this.router.navigate([`/projects/${e.value}`]);
  }

  getProjectById(projectId: string): ProcurementProject {
    return this.allUserProjectsItems.find((project) => project.id === projectId);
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
