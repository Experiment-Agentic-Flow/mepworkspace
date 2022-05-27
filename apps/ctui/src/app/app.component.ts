import { Component, OnDestroy, OnInit } from '@angular/core';
import { AssembliesFacade, AssetManagerService } from '@hcworkspace/shared/assemblies/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { AssetManager } from '@trimble-creator/creator-craft-table';
import { Subject } from 'rxjs';
import {  filter, takeUntil, withLatestFrom } from 'rxjs/operators';
import { environment } from '../environments/environment';


@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'CraftTable';
  private unsubscribe$ = new Subject();

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private aptrinsicService: AptrinsicService,
    private translocoService: TranslocoService,
    private navigationFacade: NavigationFacade,
    private assetManagerService: AssetManagerService,
    private assembliesFacade: AssembliesFacade
  ) {}

  ngOnInit(): void {
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([sessionToken, islogRocketEnabled]) => {
        if (islogRocketEnabled) {
          this.aptrinsicService.initializeGainsight();
        }

        // configure the asset manager wrapper service
        // this.assetManagerService.configAuth(environment.type, sessionToken.accessToken, sessionToken.idToken)
        //   .subscribe((configured) => {
        //     this.assembliesFacade.setAssetManagerIsConfigured(configured);
        //   });
      });

      this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess'),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((event) => {
        this.navigationFacade.setUserSettings([
          {
            id: 'companySettingsMenuLink',
            link: '/companysettings',
            description: this.translocoService.translate('settingsMenu.companySettings'),
            isVisible: true,
          },
        ]);
      });

      this.mepAuthenticateFacade.sessionToken$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((accessToken) => accessToken != null)
      )
      .subscribe(sessionToken => {
        const assetManager = AssetManager.getInstance();
        assetManager.configureAuth('stg', sessionToken.accessToken, sessionToken.idToken).then(() => {
          debugger;
          console.log(assetManager);
        });
      });

  }

  logout(){
    this.mepAuthenticateFacade.logout();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

}
