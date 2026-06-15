import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { combineLatest, filter, map, startWith } from 'rxjs';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  selectedPath: string = undefined;

  constructor(
    private router: Router,
    private stateService: LoginOrchestrationStateService
  ) {
    const navigationEnd$ = this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(this.router.url)
    );

    combineLatest([navigationEnd$, this.stateService.isAuthenticated$])
      .pipe(
        map(([_, isAuthenticated]) => {
          this.selectedPath = this.router.url.split('/')[1];
          return isAuthenticated;
        })
      )
      .subscribe((isAuthenticated) => {
        if (isAuthenticated) {
          this.router.navigate(['/', this.selectedPath]);
        }
      });
  }

  ngOnInit(): void {}
}
