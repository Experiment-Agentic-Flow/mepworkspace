import { Component, DestroyRef, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { combineLatest, filter, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent {
  selectedPath = '';
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private router: Router,
    private authenticateApi: AuthenticateApi
  ) {
    const navigationEnd$ = this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null)
    );

    combineLatest([navigationEnd$, this.authenticateApi.isAuthenticated$])
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(([_, isAuthenticated]) => {
        const targetPath = this.router.url.split('/')[1] ?? '';
        this.selectedPath = targetPath;

        // Only navigate if we aren't already there
        if (isAuthenticated && !this.router.url.includes(targetPath)) {
          this.router.navigate(['/', this.selectedPath]);
        }
      });
  }

}
