import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import {
  MY_TRIMBLE_PROFILE_URL,
  MY_TRIMBLE_PRODUCTS_URL,
  TRIMBLE_CONTACT_SUPPORT_URL,
} from '@hcworkspace/shared/user-profile/data-access';
import { UserProfileConfigService } from '@hcworkspace/shared/user-profile/api';

@Component({
  selector: 'mep-user-profile-links',
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './user-profile-links.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./user-profile-links.component.scss'],
})
export class UserProfileLinksComponent {
  private readonly myTrimbleProfileUrl = inject(MY_TRIMBLE_PROFILE_URL);
  private readonly myTrimbleProductsUrl = inject(MY_TRIMBLE_PRODUCTS_URL);
  private readonly contactSupportUrl = inject(TRIMBLE_CONTACT_SUPPORT_URL);

  private readonly userProfileConfigService = inject(UserProfileConfigService);

  readonly networkUrl = this.userProfileConfigService.networkUrl;

  myProfile(): void {
    window.open(this.myTrimbleProfileUrl, '_blank');
  }

  myProducts(): void {
    window.open(this.myTrimbleProductsUrl, '_blank');
  }

  theNetwork(): void {
    window.open(this.networkUrl(), '_blank');
  }

  supportCenter(): void {
    window.open(this.contactSupportUrl, '_blank');
  }
}
