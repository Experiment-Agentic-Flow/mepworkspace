import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Projects Desktop';
  private readonly unsubscribe$ = new Subject();

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private aptrinsicService: AptrinsicService,
  ){}

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$
    .pipe(
      filter((token) => token !== null),
      takeUntil(this.unsubscribe$)
    )
    .subscribe((x) => {
        this.aptrinsicService.initializeGainsight();
        console.log(x);
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
