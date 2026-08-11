import { Component, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbar } from '@angular/material/toolbar';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { BulkEditApplyService, BulkEditFacade } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { loader } from '../../transloco.scope';

@Component({
  selector: 'ed-bulkedit',
  imports: [CommonModule, MatToolbar, RouterModule, TranslocoDirective],
  templateUrl: './bulkedit.component.html',
  styleUrls: ['./bulkedit.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    provideTranslocoScope({
      scope: 'bulkedit',
      loader: loader,
    }),
    provideTranslocoScope({
      scope: 'common',
      loader: loader,
    }),
  ],
})
export class BulkEditComponent {
  private readonly applyService = inject(BulkEditApplyService);
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  public readonly translocoService = inject(TranslocoService);

  readonly applying = computed(
    () =>
      this.bulkEditFacade.batchApplyingSignal() ||
      this.bulkEditFacade.batchApplyingProtectiveDevicesSignal() ||
      this.bulkEditFacade.batchApplyingLoadsSignal() ||
      this.bulkEditFacade.batchApplyDistributionBoardsSignal()
  );
  readonly updating = computed(
    () =>
      this.bulkEditFacade.batchUpdatingSignal() ||
      this.bulkEditFacade.batchUpdatingProtectiveDevicesSignal() ||
      this.bulkEditFacade.batchUpdatingLoadsSignal() ||
      this.bulkEditFacade.batchUpdateDistributionBoardsSignal()
  );
  readonly modifiedCableIds = this.bulkEditFacade.modifiedCableIdsSignal;
  readonly hasValidationErrors = this.bulkEditFacade.hasValidationErrorsSignal;
  readonly modifiedProtectiveDeviceKeys = this.bulkEditFacade.modifiedProtectiveDeviceKeysSignal;
  readonly modifiedLoadIds = this.bulkEditFacade.modifiedLoadIdsSignal;
  readonly modifiedDistributionBoardIds = this.bulkEditFacade.modifiedDistributionBoardIdsSignal;

  // Disable Apply only when there are no pending cable, protective-device, or load changes.
  readonly applyDisabled = computed(
    () =>
      this.applying() ||
      this.updating() ||
      (this.modifiedCableIds().length === 0 &&
        this.modifiedProtectiveDeviceKeys().length === 0 &&
        this.modifiedLoadIds().length === 0 &&
        this.modifiedDistributionBoardIds().length === 0) ||
      this.hasValidationErrors()
  );

  constructor() {
    this.translocoService.setFallbackLangForMissingTranslation({ fallbackLang: 'en' });
    this.translocoService.setDefaultLang('en');
    let lang = this.route.snapshot?.queryParamMap?.get('lang') ?? this.translocoService.getActiveLang();
    if (!this.translocoService.isLang(lang)) {
      lang = 'en';
    }
    this.translocoService.setActiveLang(lang);
  }

  onApplyClick(): void {
    this.applyService.triggerApply();
  }
}
