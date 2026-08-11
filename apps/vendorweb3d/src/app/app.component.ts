import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { environment } from '../environments/environment';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  showSpinner: boolean = false;
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private readonly mepAuthenticateFacade: MepAuthenticateFacade,
    private readonly aptrinsicService: AptrinsicService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
    this.showSpinner = true;
    this.router.events.pipe(filter((event): boolean => event instanceof NavigationEnd)).subscribe(() => {
      this.showSpinner = false;
    });
    this.mepAuthenticateFacade.sessionToken$.pipe(takeUntil(this.unsubscribe$)).subscribe((sessionToken) => {
      if (sessionToken) this.mepAuthenticateFacade.authenticatedLogin();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
