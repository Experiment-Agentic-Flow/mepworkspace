import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-api-error',
  templateUrl: './apiError.component.html',
  styleUrls: ['./apiError.component.scss'],
  standalone: false,
})
export class ApiErrorComponent {
  private readonly authenticateApi = inject(AuthenticateApi);
  private readonly route = inject(ActivatedRoute);

  canLogout = this.authenticateApi.hasIdToken;

  private readonly source = signal<string | null>(null);
  private readonly status = signal('');
  private readonly errorMessage = signal('');

  readonly detailTranslationKey = computed(() => this.resolveDetailKey(this.source()));
  readonly showTechnicalDetail = computed(() => Boolean(this.status() || this.errorMessage()));
  readonly technicalDetailParams = computed(() => ({
    status: this.status() || 'n/a',
    errorMessage: this.errorMessage() || 'n/a',
  }));

  constructor() {
    this.route.queryParamMap.pipe(take(1)).subscribe((params) => {
      const source = params.get('source');
      const status = params.get('status') ?? '';
      const errorMessage = params.get('errorMessage') ?? '';

      if (!source) {
        return;
      }

      this.source.set(source);
      this.status.set(status);
      this.errorMessage.set(errorMessage);
      console.warn('[ApiError] Login failure', { source, status, errorMessage });
    });
  }

  logout() {
    this.authenticateApi.logout();
  }

  private resolveDetailKey(source: string | null): string | null {
    switch (source) {
      case 'auth':
        return 'errorPageDetailAuth';
      case 'customers':
        return 'errorPageDetailCustomers';
      case 'license':
        return 'errorPageDetailLicense';
      case 'no-customer':
        return 'errorPageDetailNoCustomer';
      default:
        return null;
    }
  }
}
