import { Component, computed, inject } from '@angular/core';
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
  providers: [
    provideTranslocoScope({
      scope: 'bulkedit',
      loader,
    }),
  ]
})
export class BulkEditComponent {
  private readonly applyService = inject(BulkEditApplyService);
  private readonly bulkEditFacade = inject(BulkEditFacade);
  private readonly route = inject(ActivatedRoute);
  public readonly translocoService = inject(TranslocoService);

  readonly applying = this.bulkEditFacade.batchApplyingSignal;
  readonly updating = this.bulkEditFacade.batchUpdatingSignal;
  readonly modifiedCableIds = this.bulkEditFacade.modifiedCableIdsSignal;

  // Disable the Apply button when applying or when a batch update is in-flight
  readonly applyDisabled = computed(() => this.applying() || this.updating() || this.modifiedCableIds().length === 0);

  constructor() {
    console.log('constructor');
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

/**
 * Utility function to get translated column captions with a fallback value
 */
export function getTranslatedColumnCaption(translocoService: TranslocoService, unscopedKey: string, fallbackValue: string): string {
  console.log('getTranslatedColumnCaption');
  const translationKey = `bulkedit.${unscopedKey}`;
  const translation = translocoService.translate(translationKey);
  if (translation === translationKey) {
    return fallbackValue;
  }
  return translation;
}
