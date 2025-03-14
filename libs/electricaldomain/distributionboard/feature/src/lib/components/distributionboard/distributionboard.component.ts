import { Component, CUSTOM_ELEMENTS_SCHEMA, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, RouterModule } from '@angular/router';

import { DistributionBoardFacade, ViewDistributionBoard } from '@hcworkspace/electricaldomain/distributionboard/data-access';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { Observable } from 'rxjs';
import { loader } from '../../transloco.scope';

defineCustomElements();

@Component({
  selector: 'mep-distributionboard',
  standalone: true,
  imports: [CommonModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    RouterModule,
    TranslocoDirective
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
  ]
})
export class DistributionBoardComponent {

  projectId: string;
  dbId: string;
  distributionBoard: ViewDistributionBoard;
  isLoaded$: Observable<boolean>;
  isApplying$: Observable<boolean>;

  hasDetailsValidationErrorsSignal: Signal<boolean>;
  hasBoardLoadingMethodValidationErrorsSignal: Signal<boolean>;

  isApplyEnabledSignal: Signal<Boolean>;
  
  /**
   *
   */
  constructor(private distributionBoardFacade: DistributionBoardFacade, route: ActivatedRoute,
    private saveService: ProtectivedeviceSaveService, translocoService: TranslocoService) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.dbId = route.snapshot.paramMap.get('dbId') ?? '';
    this.distributionBoard = {} as ViewDistributionBoard;
    this.isLoaded$ = distributionBoardFacade.isLoaded$;
    this.isApplying$ = distributionBoardFacade.applying$;

    this.hasDetailsValidationErrorsSignal = distributionBoardFacade.hasDetailsValidationErrorsSignal;
    this.hasBoardLoadingMethodValidationErrorsSignal = distributionBoardFacade.hasBoardLoadingMethodValidationErrorsSignal;
    
    this.isApplyEnabledSignal = distributionBoardFacade.isApplyEnabledSignal;

    translocoService.setFallbackLangForMissingTranslation({ fallbackLang: 'en' });
    translocoService.setDefaultLang('en');
    let lang = route.snapshot.queryParamMap.get('lang') ?? translocoService.getActiveLang();
    if (!translocoService.isLang(lang)) {
      console.log("Language does not exist:", lang);
      lang = 'en';
    }
    translocoService.setActiveLang(lang);
    console.log("Language set to: ", lang);

    this.distributionBoardFacade.getDbOptions(this.projectId, this.dbId);
    this.distributionBoardFacade.distributionBoard$.pipe(takeUntilDestroyed()).subscribe(db => {
      if (db) {
        this.distributionBoard = db;
      }
    });
  }

  saveDb(): void {
    console.log("Saving distribution board...")
    console.log(this.distributionBoard);
    this.distributionBoardFacade.applyDbChanges(this.projectId, this.dbId, this.distributionBoard);

    this.saveService.emitSaveProtectionEvent();
  }
}
