import { Component, ElementRef, OnInit, ViewChild, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AssetIQPortalRoutes } from '@hcworkspace/asset-iq-portal/settings/asset-iq-portal-routes';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HomeComponent implements OnInit {
  @ViewChild('featureLockedModal', { read: ElementRef })
  private featureLockedModal?: ElementRef<HTMLElement>;

  firstName = '';
  overviewDate = '';
  readonly featureLockedModalId = 'home-feature-locked-modal';

  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly router = inject(Router);

  constructor() {
    this.authenticateApi.userName$.pipe(takeUntilDestroyed()).subscribe((userName) => {
      this.firstName = userName?.split(' ')[0] || '';
    });
  }

  ngOnInit() {
    this.overviewDate = this.formatOverviewDate(new Date());
  }

  onManageParserClick() {
    this.router.navigate(['/', AssetIQPortalRoutes.DocumentParsing]);
  }

  onManageCatalogsClick() {
    this.toggleFeatureLockedModal('show');
  }

  closeFeatureLockedModal() {
    this.toggleFeatureLockedModal('hide');
  }

  private toggleFeatureLockedModal(action: 'show' | 'hide') {
    const modal = this.getFeatureLockedDialog();
    if (!modal) {
      return;
    }

    if (action === 'show') {
      modal.showModal();
    } else {
      modal.close();
    }
  }

  private getFeatureLockedDialog(): HTMLDialogElement | null {
    const host = this.featureLockedModal?.nativeElement;
    const modalId = host?.getAttribute('modal-id') ?? this.featureLockedModalId;
    return document.getElementById(modalId) as HTMLDialogElement | null;
  }

  private formatOverviewDate(date: Date): string {
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
}
