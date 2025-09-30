import { Component, CUSTOM_ELEMENTS_SCHEMA, OnDestroy, OnInit, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Params, RouterModule } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';

import {
  DistributionBoardFacade,
  ViewDistributionBoard,
} from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { loader, providerUiConfig } from '../../transloco.scope';
import { UiconfigDirective } from 'electricaldomain-common-directives';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { customerConfigRoute } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { provideUiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';

defineCustomElements();

@Component({
  selector: 'mep-distributionboard',
  imports: [
    CommonModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    RouterModule,
    TranslocoDirective,
    UiconfigDirective,
  ],
  templateUrl: './distributionboard.component.html',
  styleUrls: ['./distributionboard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideTranslocoScope({
      scope: 'distributionboard',
      loader: loader,
    }),
    provideTranslocoScope({
      scope: 'common',
      loader: loader,
    }),
    provideUiConfig(...providerUiConfig),
  ],
})
export class DistributionBoardComponent {
  projectId: string;
  dbId: string;
  distributionBoard: ViewDistributionBoard;
  isLoaded$: Observable<boolean>;
  isApplying$: Observable<boolean>;

  hasDetailsValidationErrorsSignal: Signal<boolean>;
  hasBoardLoadingMethodValidationErrorsSignal: Signal<boolean>;

  isApplyEnabledSignal: Signal<boolean>;

  subscriptions: Subscription[] = [];

  /**
   *
   */
  constructor(
    private distributionBoardFacade: DistributionBoardFacade,
    route: ActivatedRoute,
    private saveService: ProtectivedeviceSaveService,
    translocoService: TranslocoService,
    private uiConfigReaderService: UiConfigReaderService,
    private applyService: ApplyStateService
  ) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.dbId = route.snapshot.paramMap.get('dbId') ?? '';
    this.distributionBoard = {} as ViewDistributionBoard;
    this.isLoaded$ = distributionBoardFacade.isLoaded$;
    this.isApplying$ = distributionBoardFacade.applying$;

    this.hasDetailsValidationErrorsSignal = distributionBoardFacade.hasDetailsValidationErrorsSignal;
    this.hasBoardLoadingMethodValidationErrorsSignal =
      distributionBoardFacade.hasBoardLoadingMethodValidationErrorsSignal;

    this.isApplyEnabledSignal = distributionBoardFacade.isApplyEnabledSignal;

    translocoService.setFallbackLangForMissingTranslation({ fallbackLang: 'en' });
    translocoService.setDefaultLang('en');
    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    if (!translocoService.isLang(lang)) {
      console.log('Language does not exist:', lang);
      lang = 'en';
    }
    translocoService.setActiveLang(lang);
    console.log('Language set to: ', lang);

    //TODO: Move this to service?
    let configKey = route.snapshot.queryParamMap.get(customerConfigRoute) ?? '';
    if (configKey.length > 0) {
      this.uiConfigReaderService.setClientConfiguration(configKey);
    }
    route.params.pipe(takeUntilDestroyed()).subscribe((params) => this.routeChangesHandler(params));
  }

  private routeChangesHandler(params: Params): void {
    this.projectId = params['projectId'] ?? '';
    this.dbId = params['dbId'] ?? '';
    console.log('Route params changed:', params);
    console.log('ProjectId:', this.projectId, 'DbId:', this.dbId);
    this.initializeDb(this.projectId, this.dbId);
  }

  private initializeDb(prjId: string, dbId: string): void {
    this.distributionBoardFacade.getDbOptions(prjId, dbId);
    this.subscriptions.push(this.distributionBoardFacade.distributionBoard$.pipe(takeUntilDestroyed()).subscribe((db) => {
      if (db) {
        this.distributionBoard = db;
      }
    }));
  }

  saveDb(): void {
    console.log('Saving distribution board...');
    console.log(this.distributionBoard);
    this.distributionBoardFacade.applyDbChanges(this.projectId, this.dbId, this.distributionBoard);

    this.saveService.emitSaveProtectionEvent();
  }
  
  onMouseOverApply() {
    this.applyService.mouseOverApplyState = true;
  }

  onMouseOutApply() {
    this.applyService.mouseOverApplyState = false;
  }
}
