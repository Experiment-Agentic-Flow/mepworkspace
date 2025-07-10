import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { HcuiSharedReportsDataAccessModule, ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoService } from '@ngneat/transloco';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import { filter, take, withLatestFrom } from 'rxjs';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CLOSEOUT_CONFIG_BASE_URI } from '@hcworkspace/hcui/closeout/tokens';
import { REPORTS_MANAGER_SERVICE_BASE_URI } from '@hcworkspace/hcui/shared/reports/tokens';
import { BreakdownType } from '@hcworkspace/hcui/closeout/data-access';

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
  private language;
  private estimateLineItemBaseURI = inject(ESTIMATE_LINE_ITEM_BASE_URI);
  private mepAuthenticateApi = inject(AuthenticateApi);
  private closeoutBaseURI = inject(CLOSEOUT_CONFIG_BASE_URI);
  private reportsBaseURI = inject(REPORTS_MANAGER_SERVICE_BASE_URI);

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
    private route: ActivatedRoute
  ) {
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

        let wbsCategoryName = null;
        this.route.queryParams.pipe(take(1)).subscribe((params) => {
          const categoryName = params['type'];
          if (Object.values(BreakdownType).includes(categoryName)) {
            wbsCategoryName = categoryName;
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
            { name: 'EliURL', value: this.estimateLineItemBaseURI },
            { name: 'CloseoutURL', value: this.closeoutBaseURI },
            { name: 'ReportsURL', value: this.reportsBaseURI },
            { name: 'Currency', value: currencySymbol },
            { name: 'UserEstimateId', value: selectedEstimate.estimateid },
            { name: 'TotalPrice', value: closeoutFinalPrice.toString() },
            { name: 'EstimateName', value: selectedEstimate.name },
            { name: 'WbsCategoryName', value: wbsCategoryName },
          ],
        };
      });

    this.reportFacade.refreshTokenSuccess$.pipe(takeUntilDestroyed()).subscribe((response) => {
      this.reportConfiguration = {
        ...this.reportConfiguration,
        accessToken: response.embedToken.token,
      };

      const reportContainer = document.getElementById('embedPaginatedReport');
      if (reportContainer) {
        this.powerBi.reset(reportContainer);
        this.powerBi.embed(reportContainer, this.reportConfiguration);
      }
    });
  }

  ngOnDestroy(): void {
    this.reportFacade.resetReportConfiguration();
  }
}
