import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { BreakdownType } from '@hcworkspace/hcui/closeout/data-access';
import { HcuiSharedReportsDataAccessModule, ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoService } from '@jsverse/transloco';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import { filter, take, withLatestFrom } from 'rxjs';

@Component({
  selector: 'mep-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss'],
  standalone: true,
  imports: [CommonModule, PowerBIEmbedModule, HcuiSharedReportsDataAccessModule, SharedUserInterfaceMepSpinnerModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ReportsComponent implements OnDestroy {
  reportClass = 'report-container';
  private language: string;
  private mepAuthenticateApi = inject(AuthenticateApi);
  private customerId: string;
  private applicationSettingsApi = inject(ApplicationSettingsApi);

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
  constructor(
    private reportFacade: ReportsFacade,
    private estimatesApi: EstimatesApi,
    private translocoService: TranslocoService,
    private route: ActivatedRoute,
  ) {
    this.language = this.translocoService.getActiveLang();
    this.reportFacade.getQuotationEmbedConfig();
    this.customerId = this.applicationSettingsApi.applicationSettings().tenant;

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
            { name: 'CustomerId', value: this.customerId },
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
