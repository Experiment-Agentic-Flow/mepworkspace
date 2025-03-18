
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { applyCableChanges, getCableOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { Observable } from 'rxjs';
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { CableEntity, ViewCable } from "../../../../../data-access/src/lib/+state/cable.models";
import { loader } from '../../transloco.scope';
import { UiconfigDirective } from 'electricaldomain-common-directives';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { provideUiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { customerConfigRoute, supportedClientCfgs } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { ConfigProvider, ProviderUiConfig, UiConfig, UiLoader } from 'libs/electricaldomain/common/data-access/src/lib/common.models';

defineCustomElements();

// const uiLoader = supportedClientCfgs.reduce((acc: UiLoader, client) => {
//   acc[client] = import(`./../../../../../../common/directives/src/assets/i18n/uiConfig/${client}.json`);
//   //acc[client] = () => import(`./../../../../../../common/directives/src/assets/i18n/uiConfig/${client}.json`).then(x=> x.default ? x.default : x)
//   //acc[client] = () => import(`./../../../../../../common/directives/src/assets/i18n/uiConfig/nova.json`);
//   return acc;
// }, {});

const providerUiConfig : ProviderUiConfig[] = supportedClientCfgs.map<ProviderUiConfig>(s => ( {client: s, 
                                                                             loader: import(`./../../../../../../common/directives/src/assets/i18n/uiConfig/${s}.json`)
                                                                                      .then(x => x.default ? x.default : x)
                                                                                      .catch((error) => console.log(`Loading client config for ${s} => Failed. Error:`, error)),
                                                                             alias: "",
                                                                            }));
 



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
  standalone: true,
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
    //provideUiConfig(`libs/electricaldomain/common/directives/src/assets/i18n/uiConfig`)
    //provideUiConfig({client: "", loader: uiLoader})
    provideUiConfig(...providerUiConfig)
  ]
})

export class CableComponent implements OnInit {

  projectId: string;
  cableId: string;
  cable: ViewCable;
  isLoaded$: Observable<boolean>;
  isApplying$: Observable<boolean>;

  hasDetailsValidationErrorsSignal: Signal<boolean>;
  hasConnectionValidationErrorsSignal: Signal<boolean>;
  hasGroupingValidationErrorsSignal: Signal<boolean>;

  isApplyEnabled$: Observable<boolean>;

  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>, route: ActivatedRoute, private translocoService: TranslocoService,
    private saveService: ProtectivedeviceSaveService, private uiConfigReaderService: UiConfigReaderService) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.cableId = route.snapshot.paramMap.get('cableId') ?? '';
    this.cable = {} as ViewCable;
    this.isLoaded$ = cableFacade.isLoaded$;
    this.isApplying$ = cableFacade.applying$;

    this.hasDetailsValidationErrorsSignal = cableFacade.hasDetailsValidationErrorsSignal;
    this.hasConnectionValidationErrorsSignal = cableFacade.hasConnectionValidationErrorsSignal;
    this.hasGroupingValidationErrorsSignal = cableFacade.hasGroupingValidationErrorsSignal;

    this.isApplyEnabled$ = cableFacade.applyEnabled$;

    translocoService.setFallbackLangForMissingTranslation({ fallbackLang: 'en' });
    translocoService.setDefaultLang('en');
    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    if (!translocoService.isLang(lang)) {
      console.log("Language does not exist:", lang);
      lang = 'en';
    }
    translocoService.setActiveLang(lang);

    let configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? "";
    if(configKey.length > 0){
      this.uiConfigReaderService.setClientConfiguration(configKey);
    }

  }

  ngOnInit(): void {
    console.log('InitializeCable Params:' + 'ProjectId:', this.projectId + ' CableId:' + this.cableId);
    this.initializeCable(this.projectId, this.cableId);
  }

  initializeCable(prjId: string, cableId: string): void {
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
}
