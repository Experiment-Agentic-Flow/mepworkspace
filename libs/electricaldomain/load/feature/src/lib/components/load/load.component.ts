import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, LOCALE_ID, Signal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Params, RouterModule } from '@angular/router';
import {
  LoadEntity,
  LoadFacade,
  ViewLoad,
  applyLoadChanges,
  getLoadOptions,
} from '@hcworkspace/electricaldomain/load/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { customerConfigRoute } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { LocaleService } from 'libs/electricaldomain/common/data-access/src/lib/i18n/locale.service';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { GainsightHelperService } from 'libs/electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { setupTransloco } from 'libs/electricaldomain/common/data-access/src/lib/transloco.helper';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { Observable, Subscription, of } from 'rxjs';
import { loader } from '../../transloco.scope';

defineCustomElements();
@Component({
    selector: 'mep-load',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    imports: [
        CommonModule,
        MatToolbarModule,
        MatSidenavModule,
        MatListModule,
        RouterModule,
        MatDividerModule,
        TranslocoDirective,
    ],
    templateUrl: './load.component.html',
    styleUrls: ['../../../../../../common/styles/common.styles.scss', './load.component.scss'],
    providers: [
        provideTranslocoScope({
            scope: 'load',
            loader: loader,
        }),
        provideTranslocoScope({
            scope: 'common',
            loader: loader,
        }),
        { provide: LoadFacade },
        LocaleService,
        {
            provide: LOCALE_ID,
            useFactory: (localeService: LocaleService) => localeService.getLocale(),
            deps: [LocaleService]
        }
    ]
})
export class LoadComponent {
  public loadId: string;
  public projectId: string;
  isLoaded$: Observable<boolean>;
  load: ViewLoad;
  loadEntity: LoadEntity;
  loaded: boolean;

  hasDetailsValidationErrorsSignal: Signal<boolean>;
  hasConnectionValidationErrorsSignal: Signal<boolean>;
  hasVoltageDropValidationErrorsSignal: Signal<boolean>;

   isApplyEnabledSignal: Signal<boolean>;
   isApplying$: Observable<boolean>;
   subscriptions: Subscription[] = [];
   
  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);

  constructor(
    private loadFacade: LoadFacade,
    private readonly store: Store<LoadEntity>,
    route: ActivatedRoute,
    translocoService: TranslocoService,
    private applyService: ApplyStateService,
    private uiConfigReaderService : UiConfigReaderService,
    private gainsightHelperService : GainsightHelperService) {
    this.loadId = route.snapshot.paramMap.get('loadId') ?? '';
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.isLoaded$ = of(false);
    this.loaded = false;
    this.load = {} as ViewLoad;
    this.loadEntity = {} as LoadEntity;

    this.hasDetailsValidationErrorsSignal = loadFacade.hasDetailsValidationErrorsSignal;
    this.hasConnectionValidationErrorsSignal = loadFacade.hasConnectionValidationErrorsSignal;
    this.hasVoltageDropValidationErrorsSignal = loadFacade.hasVoltageDropValidationErrorsSignal;

    this.isApplyEnabledSignal = loadFacade.applyEnabledSignal;
    this.isApplying$ = loadFacade.applying$;

    let lang = route.snapshot.queryParamMap.get('lang') ?? "";
    setupTransloco(translocoService, lang);
    console.log('Load Language set to: ', translocoService.getActiveLang());

    this.loadFacade.isLoaded$.pipe(takeUntilDestroyed()).subscribe((isloaded) => (this.loaded = isloaded));
    route.params.pipe(takeUntilDestroyed()).subscribe((routeParams) => this.routeChangesHandler(routeParams));
    let configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? "";
    if (configKey.length > 0) {
      this.uiConfigReaderService.setClientConfiguration(configKey);
    }
    this.aptrinsicService.aptrinsicSetGlobalContext({ ProjectId: this.projectId });
  }

  private routeChangesHandler(routeParams: Params): void {
    this.isLoaded$ = this.loadFacade.isLoaded$;
      this.projectId = routeParams['projectId'];
      this.loadId = routeParams['loadId'];
      console.log('InitializeLoad Params:' + 'ProjectId:', this.projectId + ' LoadId:' + this.loadId);
      this.initializeLoad(this.projectId, this.loadId);
  }

  initializeLoad(prjId: string, ldId: string): void {
    this.store.dispatch(getLoadOptions({ projectId: prjId, loadId: ldId }));
    this.loadFacade.fetchedLoad$.subscribe((load) => {
      console.log('%cIn onFetchedLoad$', 'background: black; color: LightGreen');
      if (load !== null && load !== undefined) {
        this.load = load;
      }
      else {         
        this.gainsightHelperService.prepareGainsightWhenAccessModeExternal();
      }
    });
  }

  saveLoad(projectId: string, loadId: string, load: ViewLoad): void {
    this.store.dispatch(applyLoadChanges({ projectId: projectId, loadId: loadId, load: load }));
    console.log(load);
  }

  onMouseOverApply() {
    this.applyService.mouseOverApplyState = true;
  }

  onMouseOutApply() {
    this.applyService.mouseOverApplyState = false;
  }
}
