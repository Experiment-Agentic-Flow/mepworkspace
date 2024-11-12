import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HcuiSharedReportsDataAccessModule, ReportsFacade } from '@hcworkspace/hcui/shared/reports/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoService } from '@ngneat/transloco';
import * as pbi from 'powerbi-client';
import { PowerBIEmbedModule } from 'powerbi-client-angular';
import { IPaginatedReportLoadConfiguration, IPaginatedReportParameter } from 'powerbi-models';
import { filter, take, withLatestFrom } from 'rxjs';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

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
  private currencySymbol;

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
  ) {
    this.language = this.translocoService.getActiveLang();
    this.estimatesApi.selectedEstimate$
      .pipe(
        withLatestFrom(this.reportFacade.closeoutFinalPrice$),
        filter(([selectedEstimate, _]) => !!selectedEstimate),
        take(1)
      )
      .subscribe(([selectedEstimate, closeoutFinalPrice]) => {
        this.currencySymbol = Intl.NumberFormat(this.language, {
          style: 'currency',
          currency: selectedEstimate.currency.toString(),
          currencyDisplay: 'narrowSymbol',
        })
          .formatToParts()
          .find((part) => part.type === 'currency').value;
        this.reportFacade.createQuotationReport(
          selectedEstimate.id,
          selectedEstimate.estimateid,
          selectedEstimate.name,
          closeoutFinalPrice,
          this.currencySymbol
        );
      });

    this.reportFacade.reportConfiguration$
      .pipe(
        withLatestFrom(this.reportFacade.quotationId$),
        filter(([response, quotationId]) => !!response && !!quotationId),
        take(1)
      )
      .subscribe(([response, quotationId]) => {
        console.log('response token', response.embedToken.token);
        console.log('response expiration', response.embedToken.expiration);
        this.isSpinnerVisible = false;
        this.reportConfiguration = {
          ...this.reportConfiguration,
          accessToken: response.embedToken.token,
          id: response.id,
          embedUrl: response.embedUrl,
          parameterValues: [
            { name: 'QuotationId', value: quotationId },
            { name: 'Language', value: this.language }
          ],
        };
      });

    this.reportFacade.refreshTokenSuccess$.pipe(takeUntilDestroyed()).subscribe((response) => {
      console.log('response after refresh token', response.embedToken.token);
      console.log('response after refresh expiration', response.embedToken.expiration);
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

    this.reportFacade.createQuotationReportFailure$.pipe(takeUntilDestroyed()).subscribe((response) => {
      console.error('Error creating report', response.error);
      this.isSpinnerVisible = false;
    });
  }

  ngOnDestroy(): void {
    this.reportFacade.resetReportConfiguration();
  }
}
