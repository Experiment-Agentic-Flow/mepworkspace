import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { Store } from '@ngrx/store';
import { environment } from '../environments/environment';
import { AppState, Storage } from './+state/app.reducer';
import { NotificationsFacade } from './+state/notifications/notifications.facade';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { createSignalRHub, ISignalRHub } from 'ngrx-signalr';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { LiveCountMenuType } from '@hcworkspace/shared/navigation/model';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { MepAuthenticateFacade, LogRocketService } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { GainsightAccount, GainsightUser } from '@hcworkspace/shared/gainsight/model';
import { getBrowserCultureLang, TranslocoService } from '@ngneat/transloco';
import jwt_decode from 'jwt-decode';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'livecount';
  notificationHubStatus$: Observable<string>;
  _jwt_decode = jwt_decode;

  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private navigationFacade: NavigationFacade,
    private estimatesFacade: EstimatesFacade,
    private notificationHubFacade: NotificationsFacade,
    private logRocketService: LogRocketService,
    private aptrinsicService: AptrinsicService,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade,
    private customerFacade: CustomerFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private translocoService: TranslocoService
  ) {
    this.notificationHubStatus$ = this.notificationHubFacade.notificationsStatus$;

    const hub = {
      hubName: environment.notificationsSettings.notificationsHubName,
      url: environment.notificationsSettings.notificationsURI,
    } as ISignalRHub;

    // this dispatches SIGNALR_HUB_UNSTARTED, which is listened for in notifications.effects
    this.store.dispatch(createSignalRHub(hub));
  }

  ngOnInit() {
    combineLatest([
      this.navigationFacade.menuType$,
      this.estimatesFacade.selectedEstimate$,
      this.navigationFacade.isMenuTypeLoaded$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([menuType, selectedEstimate, isMenuTypeLoaded]) => isMenuTypeLoaded)
      )
      .subscribe(([menuType, selectedEstimate]) => {
        if (selectedEstimate && menuType === LiveCountMenuType.Jobs) {
          this.navigationFacade.setTitle(selectedEstimate.name);
        } else {
          this.navigationFacade.setTitle(undefined);
        }
      });
    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });

    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$,
          this.mepAuthenticateFacade.sessionToken$,
          this.licenseFacade.license$,
          this.customerFacade.customer$,
          this.appSettingsFacade.companySettings$),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([x, lr, sessionToken, license, customer, companySettings]) => {
        if (lr) {
          this.aptrinsicService.initializeGainsight();
          this.initAptrinsicIdentify(sessionToken, license, customer, companySettings);
        }
      });

    combineLatest([this.translocoService.events$, this.mepAuthenticateFacade.isTrimbleAdmin$])
      .pipe(
        filter(([event, _]) => event.type === 'translationLoadSuccess'),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([event, _]) => {
        this.navigationFacade.setUserSettings([
          {
            id: 'companySettingsMenuLink',
            link: '/companysettings',
            description: this.translocoService.translate('settingsMenu.companySettings'),
            isVisible: true,
          }
        ]);
      });

    this.logRocketService.initLogRocket();
  }


  initAptrinsicIdentify(sessionToken, license, customer, companySettings) {
    const userFields = new GainsightUser();
    let userDetails;

    try {
      userDetails = this._jwt_decode<{
        given_name;
        family_name;
        ['http://wso2.org/claims/firstname'];
        ['http://wso2.org/claims/lastname'];
      }>(sessionToken.jwt);
    } catch {
      userDetails = {
        given_name: 'unknown',
        family_name: 'unknown',
      };
    }

    userFields.id = sessionToken.uuid;
    userFields.email = sessionToken.email;
    userFields.lastName = userDetails.family_name ?? userDetails['http://wso2.org/claims/lastname'];
    userFields.firstName = userDetails.given_name ?? userDetails['http://wso2.org/claims/firstname'];
    userFields.subscriptionId = license?.productSku;
    userFields.RegionNameCustom = companySettings?.region;
    userFields.IndustrySettingCustom = companySettings?.industry;
    userFields.BrowserLanguage = getBrowserCultureLang();

    const accountFields = new GainsightAccount();
    accountFields.id = customer?.accountId;
    accountFields.name = customer?.accountName;
    accountFields.Program = customer?.sku;
    this.aptrinsicService.aptrinsicIdentify(userFields, accountFields);
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

}
