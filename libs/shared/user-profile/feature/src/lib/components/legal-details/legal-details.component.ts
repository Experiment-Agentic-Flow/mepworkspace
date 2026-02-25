import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  TRIMBLE_CA_NOTICE_URL,
  TRIMBLE_PRIVACY_CHOICES_URL,
  TRIMBLE_PRIVACY_NOTICE_URL,
  TRIMBLE_TERMS_OF_USE_URL,
} from '@hcworkspace/shared/user-profile/data-access';
import { featureScopeFactory } from '../../transloco.scope';

interface LegalLink {
  labelKey: string;
  url: string;
  icon?: string;
}

@Component({
  selector: 'mep-legal-details',
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './legal-details.component.html',
  styleUrls: ['./legal-details.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalDetailsComponent {
  private readonly privacyNoticeUrl = inject(TRIMBLE_PRIVACY_NOTICE_URL);
  private readonly termsOfUseUrl = inject(TRIMBLE_TERMS_OF_USE_URL);
  private readonly caNoticeUrl = inject(TRIMBLE_CA_NOTICE_URL);
  private readonly privacyChoicesUrl = inject(TRIMBLE_PRIVACY_CHOICES_URL);

  readonly isLegalExpanded = signal(false);

  readonly legalLinks: LegalLink[] = [
    {
      labelKey: 'legal.privacyNotice',
      url: this.privacyNoticeUrl,
    },
    {
      labelKey: 'legal.termsOfUse',
      url: this.termsOfUseUrl,
    },
    {
      labelKey: 'legal.caNotice',
      url: this.caNoticeUrl,
    },
    {
      labelKey: 'legal.privacyChoices',
      url: this.privacyChoicesUrl,
      icon: '/assets/shared/images/privacy_icon.svg',
    },
  ];

  toggleLegal(): void {
    this.isLegalExpanded.update((value) => !value);
  }

  openLegalLink(url: string): void {
    window.open(url, '_blank');
  }
}
