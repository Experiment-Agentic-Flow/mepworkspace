import { Component, OnInit } from '@angular/core';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'hvac-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss']
})
export class ProjectsComponent implements OnInit {

  breadcrumbs: Breadcrumb[] = [];
  constructor(
    private readonly hvacStandardsFacade: HvacStandardsFacade,
    private readonly translocoService: TranslocoService
  ) { }

  ngOnInit() {
    console.log("initialize the breadcrumbs for projects");
    this.setupBreadcrumbs();
  }

  setupBreadcrumbs() {
    console.log("setupBreadcrumbs");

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
  
}
