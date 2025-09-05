import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit, Signal, LOCALE_ID } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router';
import {
  LoadEntity,
  LoadFacade,
  ViewLoad,
  applyLoadChanges,
  getLoadOptions,
} from '@hcworkspace/electricaldomain/load/data-access';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { Observable, of, Subscription } from 'rxjs';
import { loader } from '../../transloco.scope';
import { setupTransloco } from 'libs/electricaldomain/common/data-access/src/lib/transloco.helper';
import { LocaleService } from 'libs/electricaldomain/common/data-access/src/lib/i18n/locale.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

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
    styleUrls: ['./load.component.scss', '../../../../../../common/styles/common.styles.scss'],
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
  private isCalculationInExecution: boolean;
  
  hasDetailsValidationErrorsSignal: Signal<boolean>;
  hasConnectionValidationErrorsSignal: Signal<boolean>;
  hasVoltageDropValidationErrorsSignal: Signal<boolean>;

   isApplyEnabledSignal: Signal<boolean>;
   isApplying$: Observable<boolean>;
   subscriptions: Subscription[] = [];

  constructor(
    private loadFacade: LoadFacade,
    private readonly store: Store<LoadEntity>,
    route: ActivatedRoute,
    translocoService: TranslocoService,
    private applyService: ApplyStateService) {
    this.loadId = route.snapshot.paramMap.get('loadId') ?? '';
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.isLoaded$ = of(false);
    this.loaded = false;
    this.isCalculationInExecution = false;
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
    this.loadFacade.isCalculationInExecution$.pipe(takeUntilDestroyed()).subscribe((isCalcInExecution) => (this.isCalculationInExecution = isCalcInExecution));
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
    });
  }

  saveLoad(projectId: string, loadId: string, load: ViewLoad): void {
    if (this.isCalculationInExecution) {
        this.applyService.applyAfterChangeState.set(true);
        return;
    }
    this.store.dispatch(applyLoadChanges({ projectId: projectId, loadId: loadId, load: load }));
    console.log(load);
  }
  
  onMouseOverApply() {
    this.applyService.mouseOverApplyState.set(true);
  }

  onMouseOutApply() {
    this.applyService.mouseOverApplyState.set(false);
  }
}
