import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { accessTokenConstant, externalAuthenticationConstant } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ElectricalDomainAuthService } from 'libs/electricaldomain/common/data-access/src/lib/auth.services';
import { Subject, filter, takeUntil } from 'rxjs';
import { AptrinsicService } from '../../../../libs/shared/platform/gainsight/util/src';
import { environment } from '../environments/environment';
import { GainsightAccount, GainsightUser } from '../../../../libs/shared/platform/gainsight/model/src';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { loadMessages } from 'devextreme/localization';

validateDevExtremeLicense();

// DevExtreme messages localization
loadMessages({
  en: {
    // The DevExtreme message shown when a user presses on a drop down and the options are loaded
    'dxList-pageLoadingText': 'Loading…',
  },
});

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'electricaldomain';
  
  private readonly unsubscribe$ = new Subject<void>();

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private aptrinsicService: AptrinsicService) {}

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
