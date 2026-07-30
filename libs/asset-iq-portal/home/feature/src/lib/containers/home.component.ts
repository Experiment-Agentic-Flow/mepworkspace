import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AssetIQPortalRoutes } from '@hcworkspace/asset-iq-portal/settings/asset-iq-portal-routes';

@Component({
  selector: 'mep-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  standalone: false,
})
export class HomeComponent implements OnInit {
  firstName = '';
  overviewDate = '';
  readonly featureLockedModalId = 'home-feature-locked-modal';

  constructor(
    private router: Router,
    private authenticateApi: AuthenticateApi
  ) {}

  ngOnInit() {
    this.overviewDate = this.formatOverviewDate(new Date());

    this.authenticateApi.userName$.subscribe((userName) => {
      this.firstName = userName?.split(' ')[0] || '';
    });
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
    const modal = document.getElementById(this.featureLockedModalId) as HTMLDialogElement | null;
    if (!modal) {
      return;
    }

    if (action === 'show') {
      modal.showModal();
    } else {
      modal.close();
    }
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
