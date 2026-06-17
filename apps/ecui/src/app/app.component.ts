import { Component, inject, NgZone, OnInit, OnDestroy, Renderer2, ChangeDetectorRef } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { cloneDeep } from 'lodash';
import { EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import {
  ConnectionStatus,
  FormatParse,
  MultiWindowMessage,
  MultiWindowManager,
  TranslationUtils,
} from '@hcworkspace/ecui/utils-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LogRocketService } from '@hcworkspace/shared/platform/logrocket/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { CompanySetupFacade } from './+state/company-setup/company-setup.facade';
import { TranslocoEvents, TranslocoService } from '@jsverse/transloco';
import { combineLatest, Subject } from 'rxjs';
import { filter, map, take, takeUntil, takeWhile, withLatestFrom } from 'rxjs/operators';
import { ROUTE_PATHS } from './app.constants';
import { environment } from '../environments/environment';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { validateWijmoLicense } from 'wijmo-validator';
import * as wijmoInput from '@mescius/wijmo.input';
import { AppState, Storage } from './+state/app.reducer';
import { Store } from '@ngrx/store';

validateDevExtremeLicense();
validateWijmoLicense();

@Component({
  selector: 'twine-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  authSessionAcquired$ = this.mepAuthenticateFacade.sessionAcquired$;
  customerLoaded$ = this.customerFacade.loaded$;
  importInProgress$ = this.companySetupFacade.selectShowSpinner$;
  isCustomersPage = false;

  startupLoading$ = combineLatest([
    this.importInProgress$,
    this.customerLoaded$,
    this.authSessionAcquired$,
  ]).pipe(
    map(([importInProgress, customerLoaded, sessionAcquired]) =>
      importInProgress || !customerLoaded || !sessionAcquired
    )
  );

  alive = true;
  private unsubscribe = new Subject<void>();

  disableApplication = false;
  isTranslationLoaded = false;

  private multiWindowManager: MultiWindowManager = inject(MultiWindowManager);
  private ngZone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private translation: TranslocoService,
    private customerFacade: CustomerFacade,
    private companySetupFacade: CompanySetupFacade,
    private aptrinsicService: AptrinsicService,
    private logRocketService: LogRocketService,
    private estimatesFacade: EstimatesFacade,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
  ) {
    this.wijmoSetup();

    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      takeUntil(this.unsubscribe)
    ).subscribe((event: NavigationEnd) => {
      this.isCustomersPage = event.url.includes(`/${ROUTE_PATHS.CUSTOMERS}`);

      if (event.url.includes('/drawings')) {
        const estimateId = new URLSearchParams(event.url.split('?')[1]).get('estimateId');
        if (estimateId) {
          this.multiWindowManager.scheduleRegisterAsChild(estimateId);
        }
      }
    });
  }

  wijmoSetup() {
    // The Wijmo Date Picker has a a drop-arrow to show display calendar selector UI, but the Date-Time picker shows a nice calendar icon
    // (as well as a time icon) to display the calendar selector UI.  We would like to show the calendar icon for the Date Picker too.
    // This is Wijmo's suggest solution for this. (see https://developer.mescius.com/wijmo/demos/Input/InputDate/Customization/angular)

    wijmoInput.InputDate.controlTemplate =
      '<div style="position:relative" class="wj-template">' +
      '<div class="wj-input">' +
      '<div class="wj-input-group wj-input-btn-visible">' +
      '<input wj-part="input" type="text" class="wj-form-control"/>' +
      '<span wj-part="btn" class="wj-input-group-btn" tabindex="-1">' +
      '<button class="wj-btn wj-btn-default" type="button" tabindex="-1">' +
      '<span class="wj-glyph-calendar"></span>' +
      '</button>' +
      '</span>' +
      '</div>' +
      '</div>' +
      '<div wj-part="dropdown" class="wj-content wj-dropdown-panel" ' +
      'style="display:none;position:absolute;z-index:100">' +
      '</div>' +
      '</div>';
  }

  ngOnInit() {
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        takeWhile(() => this.alive),
        filter((token) => token != null && token.accessToken != null && token.accessToken.trim() != ''),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$)
      )
      .subscribe(([x, lr]) => {
        localStorage.setItem('userName', x.name);
        localStorage.setItem('userEmail', x.email);
        localStorage.setItem('userId', x.uuid);
        localStorage.setItem('environment_env', environment.env);
        localStorage.setItem('environment_production', environment.production ? true.toString() : false.toString());
        localStorage.setItem('environment_dev', environment.env === 'dev' ? true.toString() : false.toString());
      });

    combineLatest([this.mepAuthenticateFacade.sessionToken$, this.mepAuthenticateFacade.isLogRocketEnabled$])
      .pipe(
        filter(
          ([token, isLogRocketEnabled]) =>
            token !== null && token.accessToken != null && token.accessToken.trim() !== '' && isLogRocketEnabled
        ),
        take(1)
      )
      .subscribe(() => {
        this.aptrinsicService.initializeGainsight(environment.aptrinsicKey);
      });

    this.logRocketService.initLogRocket();

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe((lang) => {
      localStorage.setItem('languageId', lang);
      if (this.isTranslationLoaded) {
        this.languageChanged();
      }
    });

    this.translation.events$
      .pipe(filter((e) => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((event) => {
        this.isTranslationLoaded = true;
        if (this.disableApplication) {
          this.showAlert('app.alertMessage');
        }
        this.languageChanged();
        this.dumpTranslocoDifferences(event);
      });

    // Listen estimate grid info name changes and update store across windows
    this.multiWindowManager.multiWindowMessage$.pipe(takeUntil(this.unsubscribe)).subscribe((value: MultiWindowMessage) => {
      if (value.event === 'renameEstimate') {
        const estimate: MEPEstimateDto = value.data.estimate;
        this.estimatesFacade.updateEstimate(cloneDeep(estimate));
      }
    });

    // sync ngrx store on multiple tabs
    this.renderer.listen('window', 'storage', (event) => {
      if (event.key.startsWith('ngxmw_w')) {
        return;
      }
      this.store.dispatch(new Storage(event.key));
    });

    this.multiWindowManager.multiWindowRelationStatusChanged$.pipe(takeUntil(this.unsubscribe)).subscribe((status) => {
      this.ngZone.run(() => {
        if (status.connectionStatus === ConnectionStatus.Connected || status.connectionStatus === ConnectionStatus.Pending) {
          this.estimatesFacade.openingCanvasTab(false);
        } else if (status.connectionStatus === ConnectionStatus.Disconnected) {
          this.estimatesFacade.openingCanvasTab(false);
          if (status.selfWasChild && !this.disableApplication) {
            this.disableApplication = true;
            if (this.isTranslationLoaded) {
              this.showAlert('app.alertMessage');
            }
            this.cdr.detectChanges();
          }
        }
      });
    });
  }

  private showAlert(key: string) {
    const message = this.translation.translate(key);
    alert(message);
  }

  ngOnDestroy() {
    this.alive = false;
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  languageChanged() {
    FormatParse.translationLoaded(this.translation);
    document.title = this.translation.translate('appName');
  }

  dumpTranslocoDifferences(event: TranslocoEvents) {
    if (event?.payload && event?.payload.scope === null) {
      let langNames = this.translation.getAvailableLangs();
      let otherNameLang = event.payload.langName;
      let baseLangName: string = '';
      if (typeof langNames[0] == 'string') {
        baseLangName = langNames[0];
      } else {
        baseLangName = langNames[0].id;
      }

      if (otherNameLang != baseLangName) {
        try {
          let translations = this.translation['translations'] as Map<string, object>;
          let baseLang = translations.get(baseLangName);
          let otherLang = translations.get(otherNameLang);
          if (otherLang) {
            TranslationUtils.compareLanguages(
              { key: baseLangName, value: baseLang },
              { key: otherNameLang, value: otherLang }
            );
          }
        } catch {
          // carry on, this is just code for QA
        }
      }
    }
  }
}
