
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, LOCALE_ID, OnDestroy } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router';
import { applyCableChanges, getCableOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { languageEnglish, noExternalNavRequired } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { Observable, Subscription } from 'rxjs';
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { CableEntity, ViewCable } from "../../../../../data-access/src/lib/+state/cable.models";
import { loader, providerUiConfig } from '../../transloco.scope';
import { UiconfigDirective } from 'electricaldomain-common-directives';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { provideUiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { customerConfigRoute } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { ElectricalDomainAuthService } from 'libs/electricaldomain/common/data-access/src/lib/auth.services';
import { LocaleService } from 'libs/electricaldomain/common/data-access/src/lib/i18n/locale.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

defineCustomElements();

@Component({
    selector: 'mep-cable',
    imports: [CommonModule,
        MatToolbarModule,
        MatSidenavModule,
        MatListModule,
        RouterModule,
        TranslocoDirective,
        UiconfigDirective
    ],
    templateUrl: './cable.component.html',
    styleUrls: ['./cable.component.scss'],
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    providers: [
        provideTranslocoScope({
            scope: 'cable',
            loader: loader,
        }),
        provideTranslocoScope({
            scope: 'common',
            loader: loader,
        }),
        provideUiConfig(...providerUiConfig),
        LocaleService,
        {
            provide: LOCALE_ID,
            useFactory: (localeService: LocaleService) => localeService.getLocale(),
            deps: [LocaleService]
        }
    ]
})

export class CableComponent {

  projectId: string;
  cableId: string;
  cable: ViewCable;
  isLoaded$: Observable<boolean>;
  isApplying$: Observable<boolean>;

  hasDetailsValidationErrorsSignal: Signal<boolean>;
  hasConnectionValidationErrorsSignal: Signal<boolean>;
  hasGroupingValidationErrorsSignal: Signal<boolean>;
  hasCpcValidationErrorsSignal: Signal<boolean>;

  isApplyEnabled$: Observable<boolean>;
  private noExternalNavRequired: boolean = false;

  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>, route: ActivatedRoute, private translocoService: TranslocoService,
    private saveService: ProtectivedeviceSaveService, private uiConfigReaderService: UiConfigReaderService,
    private protectivedDeviceFacade: ProtectivedeviceFacade, private router: Router, private applyService: ApplyStateService) {
    this.noExternalNavRequired = this.router.getCurrentNavigation()?.extras?.state?.[noExternalNavRequired] ?? false;
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.cableId = route.snapshot.paramMap.get('cableId') ?? '';
    this.cable = {} as ViewCable;
    this.isLoaded$ = cableFacade.isLoaded$;
    this.isApplying$ = cableFacade.applying$;

    this.hasDetailsValidationErrorsSignal = cableFacade.hasDetailsValidationErrorsSignal;
    this.hasConnectionValidationErrorsSignal = cableFacade.hasConnectionValidationErrorsSignal;
    this.hasGroupingValidationErrorsSignal = cableFacade.hasGroupingValidationErrorsSignal;
    this.hasCpcValidationErrorsSignal = cableFacade.hasCpcValidationErrorsSignal;

    this.isApplyEnabled$ = cableFacade.applyEnabled$;

    translocoService.setFallbackLangForMissingTranslation({ fallbackLang: languageEnglish });
    translocoService.setDefaultLang(languageEnglish);
    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    if (!translocoService.isLang(lang)) {
      console.log("Language does not exist:", lang);
      lang = languageEnglish;
    }
    translocoService.setActiveLang(lang);

    //TODO: Move this to service?
    let configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? "";
    if(configKey.length > 0){
      this.uiConfigReaderService.setClientConfiguration(configKey);
    }

    route.params.pipe(takeUntilDestroyed()).subscribe(params => this.routeChangesHandler(params));
  }

  private routeChangesHandler(params: Params): void {
    console.log('ProjectId:', params['projectId'], 'CableId:', params['cableId']);
    this.projectId = params['projectId'] ?? '';
    this.cableId = params['cableId'] ?? '';
    this.initializeCable(this.projectId, this.cableId);
  }

  initializeCable(prjId: string, cableId: string): void {
    if(this.uiConfigReaderService.getUiConfig('cable.navigation.protection').visible && !this.noExternalNavRequired){
      this.protectivedDeviceFacade.getCombinationOptionsForConductor(prjId, cableId);
    }
    this.store.dispatch(getCableOptions({ projectId: prjId, cableId: cableId }));
    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      if (cable !== null && cable !== undefined) {
        this.cable = cable;
      }
    }));
    
  }

  saveCable(projectId: string, cableId: string, cable: ViewCable): void {
    console.log("Saving cable..")
    console.log(cable);
    this.store.dispatch(applyCableChanges({ projectId: projectId, cableId: cableId, cable: cable }));

    this.saveService.emitSaveProtectionEvent();
  }

  onMouseOverApply() {
    this.applyService.mouseOverApplyState.set(true);
  }

  onMouseOutApply() {
    this.applyService.mouseOverApplyState.set(false);
  }
}
