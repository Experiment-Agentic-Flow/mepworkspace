import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, effect, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  HcuiSharedReportsDataAccessModule,
  ReportEmbedSetupService,
  ReportsFacade,
} from '@hcworkspace/hcui/shared/reports/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { IPaginatedReportLoadConfiguration } from 'powerbi-models';
import { featureScopeFactory } from '../../transloco.scope';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  imports: [
    PowerBIEmbedModule,
    HcuiSharedReportsDataAccessModule,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class ReportsComponent implements OnDestroy {
  reportClass = 'report-container';
  private readonly reportFacade = inject(ReportsFacade);
  private readonly mepAuthenticateApi = inject(AuthenticateApi);
  private readonly applicationSettingsApi = inject(ApplicationSettingsApi);
  private readonly router = inject(Router);
  private readonly setupService = inject(ReportEmbedSetupService);
  reportConfiguration: IPaginatedReportLoadConfiguration = {
    type: 'report',
    embedUrl: '',
    tokenType: pbi.models.TokenType.Embed,
    accessToken: '',
    id: '',
  };
  private powerBi = new pbi.service.Service(
    pbi.factories.hpmFactory,
    pbi.factories.wpmpFactory,
    pbi.factories.routerFactory
  );

  isSpinnerVisible = true;
  private companyDetailsModel: CompanyDetails;
  isShowWarningCompanyDetails = false;

  constructor() {
    this.applicationSettingsApi.loadCompanyDetails(this.applicationSettingsApi.applicationSettings().tenant);

    // Domain-specific setup delegated to the route-provided strategy
    this.setupService.initialize();
    this.setupService.embedConfig$.pipe(takeUntilDestroyed()).subscribe((config) => {
      this.reportConfiguration = config;
      this.isSpinnerVisible = false;
      this.resetAndEmbedReport();
    });

    // Handle Power BI token refresh
    this.reportFacade.refreshTokenSuccess$.pipe(takeUntilDestroyed()).subscribe((response) => {
      this.reportConfiguration = {
        ...this.reportConfiguration,
        accessToken: response.embedToken.token,
      };
      this.resetAndEmbedReport();
    });

    // Handle authentication token refresh
    this.mepAuthenticateApi.tokenRefreshSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.reportConfiguration.parameterValues) {
        this.reportConfiguration.parameterValues = this.reportConfiguration.parameterValues.map((param) =>
          param.name === 'AccessToken' ? { ...param, value: this.mepAuthenticateApi.accessToken() } : param
        );
      }
      this.resetAndEmbedReport();
    });

    effect(() => {
      this.companyDetailsModel = this.applicationSettingsApi.companyDetails();
      this.isShowWarningCompanyDetails = !this.hasCompanyDetails(this.companyDetailsModel);
    });

    this.reportFacade.createQuotationReportFailure$.pipe(takeUntilDestroyed()).subscribe((response) => {
      console.error('Error creating report:', response.error);
      this.isSpinnerVisible = false;
    });
  }

  openSettings() {
    this.router.navigate(['/settings'], { queryParams: { section: 'companyDetails' } });
  }

  closeSnackbar() {
    this.isShowWarningCompanyDetails = false;
  }

  private hasCompanyDetails(companyDetails: CompanyDetails): boolean {
    if (!companyDetails) {
      return false;
    }

    return !!(
      companyDetails.companyName ||
      companyDetails.addressLine1 ||
      companyDetails.addressLine2 ||
      companyDetails.city ||
      companyDetails.postalCode ||
      companyDetails.country ||
      companyDetails.stateProvince ||
      companyDetails.companyLogoDetails?.fileId
    );
  }

  //reset and embed report with updated configuration
  private resetAndEmbedReport(): void {
    const reportContainer = document.getElementById('embedPaginatedReport');
    if (reportContainer) {
      this.powerBi.reset(reportContainer);
      this.powerBi.embed(reportContainer, this.reportConfiguration);
    }
  }

  ngOnDestroy(): void {
    this.reportFacade.resetReportConfiguration();
    this.setupService.cleanup();
  }
}
