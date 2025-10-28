import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { combineLatest, filter, map, startWith } from 'rxjs';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { AdminAssistPortalRoutes } from '../settings/admin-assist-portal-routes';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent {
  title = 'Admin Assist Portal';
  showNavbar: boolean = false;
  showSideMenu: boolean = false;
  selectedPath: string = undefined;
  expanded: boolean = false;
  adminAssistPortalRoutes = AdminAssistPortalRoutes;
  navBarItems = { mainMenu: true, user: true };

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private stateService: LoginOrchestrationStateService
  ) {
    const navigationEnd$ = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      startWith(null)
    );

    combineLatest([navigationEnd$, this.stateService.isAuthenticated$])
      .pipe(map(([_, isAuthenticated]) => {
          this.selectedPath = this.router.url.split('/')[1] || undefined;
          const isLayoutElementsHidden = this.isLayoutElementsHidden(this.route);
          return isAuthenticated && !isLayoutElementsHidden;
        })
      )
      .subscribe((result) => {
        this.showNavbar = this.showSideMenu = result;
      });
  }

  onSelectMenu(selectedPath: string) {
    this.selectedPath = selectedPath;
    this.router.navigate(['/', selectedPath]);
  }

  mainMenuOpenChange(isOpen: any) {
    this.expanded = isOpen.detail;
  }

  onExpandedChange(isExpanded: any) {
    this.expanded = isExpanded.detail;
  }

  private isLayoutElementsHidden(route: ActivatedRoute): boolean {
    while (route.firstChild) route = route.firstChild;
    return route.snapshot.data['hideLayoutElements'] === true;
  }
}