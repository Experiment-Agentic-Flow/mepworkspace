import { Component, OnDestroy, OnInit } from '@angular/core';
import { filter, takeUntil } from "rxjs/operators";
import { TranslocoService } from "@ngneat/transloco";
import { Subject } from "rxjs";
import { NavigationFacade } from "@hcworkspace/shared/application/navigation/data-access";
import { Router } from '@angular/router';
import { ProcurementProject } from "@hcworkspace/sxmobile/projects/model";
import DevExpress from "devextreme";
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;
import { NavigationStateService } from "./module-services/navigation-state.service";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {

  tabletView = false;
  private unsubscribe = new Subject<void>();
  projects: ProcurementProject[] = [];
  selectedProjectId: string;

  constructor(private translocoService: TranslocoService,
              private navigationFacade: NavigationFacade,
              private router: Router,
              private navigationStateService: NavigationStateService,
              private projectsFacade: SxmobileProjectsFacade) {
  }

  ngOnInit() {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && !event.payload.scope),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        this.navigationFacade.setUserSettings([
          {
            id: 'companySettingsMenuLink',
            link: '/companysettings',
            description: this.translocoService.translate('settingsMenu.companySettings'),
            isVisible: true,
          },
        ]);
      });
    this.tabletView = this.navigationStateService.tabletView;
    this.navigationStateService.projectId$.subscribe(projectId => {
      if (projectId) {
        this.selectedProjectId = projectId;
      }
    });
    this.projectsFacade.allUserProjects$.pipe(takeUntil(this.unsubscribe)).subscribe((projects) => {
      this.projects = [...this.projects, ...projects.items];
    });
  }

  isProjectsRoute() {
    return this.navigationStateService.isProjectsRoute;
  }

  changeProject(e: ValueChangedEvent) {
    this.router.navigate([`/projects/${e.value}`]);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
