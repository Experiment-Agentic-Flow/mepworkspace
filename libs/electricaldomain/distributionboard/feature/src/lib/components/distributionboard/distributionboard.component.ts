import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, Signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Params, RouterModule } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { Observable, switchMap } from 'rxjs';

import {
  DistributionBoardFacade,
  ViewDistributionBoard,
} from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { UiconfigDirective } from 'electricaldomain-common-directives';
import { customerConfigRoute } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { provideUiConfig } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { GainsightHelperService } from 'libs/electricaldomain/common/data-access/src/lib/services/gainsight-helper-service';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { loader, providerUiConfig } from '../../transloco.scope';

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
  styleUrls: ['../../../../../../common/styles/common.styles.scss', './distributionboard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Eager,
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
  projectId!: string;
  dbId!: string;
  distributionBoard$: Observable<ViewDistributionBoard | null | undefined>;
  isApplying$: Observable<boolean>;

  hasDetailsValidationErrorsSignal: Signal<boolean>;
  hasBoardLoadingMethodValidationErrorsSignal: Signal<boolean>;

  isApplyEnabledSignal: Signal<boolean>;

  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);

  /**
   *
   */
  constructor(
    private distributionBoardFacade: DistributionBoardFacade,
    route: ActivatedRoute,
    private saveService: ProtectivedeviceSaveService,
    translocoService: TranslocoService,
    private uiConfigReaderService: UiConfigReaderService,
    private applyService: ApplyStateService,
    private gainsightHelperService: GainsightHelperService
  ) {
    this.distributionBoard$ = distributionBoardFacade.distributionBoard$;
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
    route.params
      .pipe(
        takeUntilDestroyed(),
        switchMap((params: Params) => {
          this.projectId = params['projectId'] ?? '';
          this.dbId = params['dbId'] ?? '';
          console.log('Route params changed:', params);
          console.log('ProjectId:', this.projectId, 'DbId:', this.dbId);
          this.distributionBoardFacade.getDbOptions(this.projectId, this.dbId);
          return this.distributionBoardFacade.distributionBoard$;
        })
      )
      .subscribe((db) => {
        if (!db) {
          this.gainsightHelperService.prepareGainsightWhenAccessModeExternal();
        }
      });
    this.aptrinsicService.aptrinsicSetGlobalContext({ ProjectId: this.projectId });
  }

  saveDb(db: ViewDistributionBoard): void {
    console.log('Saving distribution board...');
    console.log(this.distributionBoard$);
    this.distributionBoardFacade.applyDbChanges(this.projectId, this.dbId, db);

    this.saveService.emitSaveProtectionEvent();
  }

  onMouseOverApply() {
    this.applyService.mouseOverApplyState = true;
  }

  onMouseOutApply() {
    this.applyService.mouseOverApplyState = false;
  }
}
