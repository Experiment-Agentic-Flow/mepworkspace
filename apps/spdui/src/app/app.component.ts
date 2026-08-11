import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { filter, takeUntil } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Projects Desktop';
  private readonly unsubscribe$ = new Subject<void>();

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private aptrinsicService: AptrinsicService
  ) {}

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((x) => {
        this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
