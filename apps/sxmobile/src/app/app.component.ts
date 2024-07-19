import { Component, OnDestroy, OnInit } from '@angular/core';
import { filter, takeUntil } from "rxjs/operators";
import { TranslocoService } from "@ngneat/transloco";
import { Subject } from "rxjs";
import { NavigationFacade } from "@hcworkspace/shared/application/navigation/data-access";
import { Router, ActivatedRoute } from '@angular/router';
import { ProcurementProject } from "@hcworkspace/sxmobile/projects/model";
import DevExpress from "devextreme";
import ValueChangedEvent = DevExpress.ui.dxDropDownBox.ValueChangedEvent;
import { NavigationStateService } from "./module-services/navigation-state.service";

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit, OnDestroy {

  tabletView = false;
  private unsubscribe = new Subject<void>();
  mockProjects: ProcurementProject[] = [
    {
      id: '1',
      projectName: 'Westminster Building',
      managerName: 'Tom Green',
      formattedAddress: '123 A St. Beverly Hills, CA 90210',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
    {
      id: '2',
      projectName: 'Children’s Hospital #223',
      managerName: 'Tom Green',
      formattedAddress: '123 Hospital ln., Cambridge, AL, 89098',
      createdAt: new Date('01 July 2001').toDateString(),
      startDate: new Date('17 July 2001').toDateString(),
    },
  ];
  selectedProjectId = this.mockProjects[0].id;

  constructor(private translocoService: TranslocoService,
              private navigationFacade: NavigationFacade,
              private router: Router,
              private route: ActivatedRoute,
              private navigationStateService: NavigationStateService) {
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
    })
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
