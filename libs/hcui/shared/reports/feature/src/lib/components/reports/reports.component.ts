import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { BreakdownType } from '@hcworkspace/hcui/closeout/data-access';
import { HcuiSharedReportsDataAccessModule, ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import { filter, take, withLatestFrom } from 'rxjs';
import { featureScopeFactory } from '../../transloco.scope';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    PowerBIEmbedModule,
    HcuiSharedReportsDataAccessModule,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoModule,
    TranslocoLocaleModule,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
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
  private language: string;
  private mepAuthenticateApi = inject(AuthenticateApi);
  private applicationSettingsApi = inject(ApplicationSettingsApi);
  private router = inject(Router);
  reportConfiguration: IPaginatedReportLoadConfiguration = {
    type: 'report',
    embedUrl: '',
    tokenType: pbi.models.TokenType.Embed,
    accessToken: '',
    id: '',
  };
  parametersValue: IPaginatedReportParameter[] = [];
  private powerBi = new pbi.service.Service(
    pbi.factories.hpmFactory,
    pbi.factories.wpmpFactory,
    pbi.factories.routerFactory
  );

  isSpinnerVisible = true;
  companyDetailsModel: CompanyDetails;
  isShowWarningCompanyDetails: boolean = false;

  constructor(
    private reportFacade: ReportsFacade,
    private estimatesApi: EstimatesApi,
    private translocoService: TranslocoService,
    private route: ActivatedRoute
  ) {
    this.applicationSettingsApi.loadCompanyDetails(this.applicationSettingsApi.applicationSettings().tenant);

    this.language = this.translocoService.getActiveLang();
    this.reportFacade.getQuotationEmbedConfig();

    this.reportFacade.reportConfiguration$
      .pipe(
        withLatestFrom(this.estimatesApi.selectedEstimate$, this.reportFacade.closeoutFinalPrice$),
        filter(([response, selectedEstimate]) => !!response && !!selectedEstimate),
        take(1)
      )
      .subscribe(([response, selectedEstimate, closeoutFinalPrice]) => {
        this.isSpinnerVisible = false;
        const currencySymbol = Intl.NumberFormat(this.language, {
          style: 'currency',
          currency: selectedEstimate.currency.toString(),
          currencyDisplay: 'narrowSymbol',
        })
          .formatToParts()
          .find((part) => part.type === 'currency').value;

        const accessToken = this.mepAuthenticateApi.accessToken();
        const customerId = this.applicationSettingsApi.applicationSettings().tenant;

        let wbsCategory = null;
        this.route.queryParams.pipe(take(1)).subscribe((params) => {
          const categoryName = params['type'];
          if (Object.values(BreakdownType).includes(categoryName)) {
            wbsCategory = categoryName;
          }
        });

        this.reportConfiguration = {
          ...this.reportConfiguration,
          accessToken: response.embedToken.token,
          id: response.id,
          embedUrl: response.embedUrl,
          parameterValues: [
            { name: 'Language', value: this.language },
            { name: 'EstimateId', value: selectedEstimate.id },
            { name: 'AccessToken', value: accessToken },
            { name: 'Currency', value: currencySymbol },
            { name: 'UserEstimateId', value: selectedEstimate.estimateid },
            { name: 'TotalPrice', value: closeoutFinalPrice.toString() },
            { name: 'EstimateName', value: selectedEstimate.name },
            { name: 'WbsCategory', value: wbsCategory },
            { name: 'CustomerId', value: customerId },
          ],
        };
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
  }
}
